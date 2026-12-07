import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import mongoose from "mongoose";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
const deliveryCents = 200;

const placeOrder = async (req, res) => {
  const { items, address, userId } = req.body;
  if (!Array.isArray(items) || !items.length || items.length > 99 || !address ||
      items.some(item => !mongoose.isObjectIdOrHexString(item?._id) ||
        !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
    return res.json({ success: false, message: "Your cart contains unavailable items." });
  }

  try {
    const foods = await foodModel.find({ _id: { $in: items.map(item => item._id) } });
    const foodById = new Map(foods.map(food => [String(food._id), food]));
    const orderItems = items.map(({ _id, quantity }) => {
      const food = foodById.get(_id);
      return food && {
        _id: String(food._id),
        name: food.name,
        price: food.price,
        image: food.image,
        quantity,
      };
    });
    if (orderItems.includes(undefined)) {
      return res.json({ success: false, message: "Your cart contains unavailable items." });
    }
    const amountCents = orderItems.reduce(
      (total, item) => total + Math.round(item.price * 100) * item.quantity,
      deliveryCents,
    );

    const newOrder = new orderModel({
      userId,
      items: orderItems,
      amount: amountCents / 100,
      address,
      status: "Awaiting payment",
    });

    const line_items = orderItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    line_items.push({
      price_data: {
        currency: "usd",
        product_data: {
          name: "Delivery Charges",
        },
        unit_amount: deliveryCents,
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      line_items: line_items,
      mode: "payment",
      client_reference_id: String(newOrder._id),
      success_url: `${frontendUrl}/verify?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/cart`,
    });
    newOrder.checkoutSessionId = session.id;
    await newOrder.save();
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Unable to start checkout. Please try again." });
  }
};

const confirmCheckout = async (session) => {
  if (session.payment_status !== "paid" || !mongoose.isObjectIdOrHexString(session.client_reference_id)) {
    return false;
  }
  const order = await orderModel.findOne({
    _id: session.client_reference_id,
    checkoutSessionId: session.id,
  });
  if (!order || session.currency !== "usd" || session.amount_total !== Math.round(order.amount * 100)) {
    return false;
  }
  await orderModel.updateOne(
    { _id: order._id, payment: false },
    { payment: true, status: "Food Processing" },
  );
  return true;
};

const verifyOrder = async (req, res) => {
  const { sessionId } = req.body;
  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
    return res.json({ success: false, message: "Checkout session is missing." });
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid = await confirmCheckout(session);
    res.json({ success: paid, message: paid ? "Payment verified" : "Payment is pending." });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Unable to verify payment." });
  }
};

export const handleStripeWebhook = async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return res.sendStatus(503);

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get("Stripe-Signature"), secret);
  } catch {
    return res.sendStatus(400);
  }

  if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) {
    try {
      await confirmCheckout(event.data.object);
    } catch (error) {
      console.error("Stripe webhook could not update order:", error.name);
      return res.sendStatus(500);
    }
  }
  res.sendStatus(200);
};

// user orders for frontend
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.body.userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// Listing orders for admin pannel
const listOrders = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      const orders = await orderModel.find({});
      res.json({ success: true, data: orders });
    } else {
      res.json({ success: false, message: "You are not admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// api for updating status
const updateStatus = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      await orderModel.findByIdAndUpdate(req.body.orderId, {
        status: req.body.status,
      });
      res.json({ success: true, message: "Status Updated Successfully" });
    }else{
      res.json({ success: false, message: "You are not an admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { placeOrder, verifyOrder, userOrders, listOrders, updateStatus };
