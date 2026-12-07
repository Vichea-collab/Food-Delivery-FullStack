import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import userModel from "./models/userModel.js";

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
}

try {
  await connectDB();
  if (await userModel.exists({ email: ADMIN_EMAIL })) {
    throw new Error("A user with ADMIN_EMAIL already exists.");
  }
  await userModel.create({
    name: "Admin",
    email: ADMIN_EMAIL,
    password: await bcrypt.hash(ADMIN_PASSWORD, Number(process.env.SALT || 10)),
    role: "admin",
  });
  console.log("Admin user created.");
} finally {
  await mongoose.disconnect();
}
