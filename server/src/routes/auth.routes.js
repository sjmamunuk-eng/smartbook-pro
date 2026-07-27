import express from "express";
import { register } from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication route is working 🚀",
  });
});

router.post("/register", register);

export default router;