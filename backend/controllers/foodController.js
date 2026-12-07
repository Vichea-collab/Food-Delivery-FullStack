import foodModel from "../models/foodModel.js";
import { randomUUID } from "node:crypto";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

const addFood = async (req, res) => {
  if (!req.file?.size || !imageTypes.has(req.file.mimetype)) {
    return res.json({ success: false, message: "Choose a JPEG, PNG, WebP, GIF, or AVIF image." });
  }
  try {
    await foodModel.create({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      image: randomUUID(),
      imageData: req.file.buffer,
      imageType: req.file.mimetype,
    });
    res.json({ success: true, message: "Food Added" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export const getFoodImage = async (req, res, next) => {
  try {
    const food = await foodModel.findOne({ image: req.params.name }).select("+imageData +imageType");
    if (!food?.imageData) {
      return res.sendStatus(404);
    }
    res.set("X-Content-Type-Options", "nosniff");
    res.type(food.imageType).send(food.imageData);
  } catch (error) {
    next(error);
  }
};

const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});
    res.json({ success: true, data: foods });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const removeFood = async (req, res) => {
  try {
    const food = await foodModel.findByIdAndDelete(req.body.id);
    res.json(food
      ? { success: true, message: "Food Removed" }
      : { success: false, message: "Food not found" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { addFood, listFood, removeFood };
