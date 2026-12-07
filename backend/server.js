import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { connectDB } from "./config/db.js";
import { seedBundledMenu } from "./config/seedBundledMenu.js";
import { seedInitialAdmin } from "./config/seedInitialAdmin.js";
import { getFoodImage } from "./controllers/foodController.js";
import { handleStripeWebhook } from "./controllers/orderController.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";

// app config
const app = express();
const port = process.env.PORT || 4000;
//middlewares
app.post("/api/order/stripe-webhook", express.raw({ type: "application/json" }), handleStripeWebhook);
app.use(express.json());
app.use(cors());

// api endpoints
app.use("/api/food", foodRouter);
app.use("/images", express.static(fileURLToPath(new URL("./uploads", import.meta.url))));
app.get("/images/:name", getFoodImage);
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
  res.send("API Working");
});

app.get("/healthz", async (_req, res) => {
  try {
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 2000 });
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "database unavailable" });
  }
});

try {
  await connectDB();
  if (process.env.SEED_BUNDLED_MENU === "true") await seedBundledMenu();
  await seedInitialAdmin();
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server Started on port: ${port}`);
  });
} catch (error) {
  console.error("Database startup failed:", error.name, error.code ?? "");
  process.exit(1);
}
