import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";
import menu from "./menu.json" with { type: "json" };

export const seedBundledMenu = async () => {
  const markers = mongoose.connection.collection("app_metadata");
  const marker = { _id: "bundled-menu-v1" };
  if (await markers.findOne(marker)) return;

  await foodModel.bulkWrite(menu.map(item => ({
    updateOne: {
      filter: { image: item.image },
      update: { $setOnInsert: item },
      upsert: true,
    },
  })));
  await markers.updateOne(marker, { $setOnInsert: { seededAt: new Date() } }, { upsert: true });
  console.log(`Seeded ${menu.length} bundled menu items`);
};
