import express from "express";

import {
  register,
  login,
  getProfile,
} from "../controllers/auth.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

const router = express.Router();

/**
 * Authentication test route
 * GET /api/auth/test
 */
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication route is working 🚀",
  });
});

/**
 * Register a new user
 * POST /api/auth/register
 */
router.post("/register", register);

/**
 * Login user
 * POST /api/auth/login
 */
router.post("/login", login);

/**
 * Get logged-in user's profile
 * GET /api/auth/profile
 */
router.get("/profile", authenticate, getProfile);

export default router;