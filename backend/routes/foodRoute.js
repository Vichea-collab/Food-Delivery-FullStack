import express from "express";
import { addFood, listFood, removeFood } from "../controllers/foodController.js";
import multer from "multer";
import { verifyAdmin } from "../middleware/auth.js";

const foodRouter = express.Router();

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4 },
}).single("image");

foodRouter.post("/add", verifyAdmin, (req, res, next) => {
  uploadImage(req, res, (error) => {
    if (error) {
      return res.json({ success: false, message: "Upload one image up to 5 MB." });
    }
    next();
  });
}, addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", verifyAdmin, removeFood);

export default foodRouter;
