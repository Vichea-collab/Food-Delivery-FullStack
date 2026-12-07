import bcrypt from "bcrypt";
import mongoose from "mongoose";
import validator from "validator";
import userModel from "../models/userModel.js";

export const seedInitialAdmin = async () => {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) return;

  const markers = mongoose.connection.collection("app_metadata");
  const marker = { _id: "initial-admin" };
  if (await markers.findOne(marker)) return;

  if (!validator.isEmail(email) || password.length < 12 || Buffer.byteLength(password) > 72) {
    console.warn("Admin setup needs a valid email and a password between 12 characters and 72 bytes.");
    return;
  }

  const existing = await userModel.findOne({ email });
  if (!existing) {
    await userModel.create({
      name: "Admin",
      email,
      password: await bcrypt.hash(password, Number(process.env.SALT || 10)),
      role: "admin",
    });
  } else if (existing.role !== "admin") {
    if (!await bcrypt.compare(password, existing.password)) {
      console.warn("Admin setup needs the current password for the existing account.");
      return;
    }
    const updated = await userModel.updateOne(
      { _id: existing._id, password: existing.password },
      { $set: { role: "admin" } },
    );
    if (!updated.matchedCount) return;
  }

  await markers.updateOne(marker, { $setOnInsert: { seededAt: new Date() } }, { upsert: true });
  console.log("Initial admin account is ready.");
};
