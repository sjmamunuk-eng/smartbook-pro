import express from "express";

import { dashboardStats } from "../controllers/dashboard.controller.js";
import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/stats",
  authenticate,
  isAdmin,
  dashboardStats
);

export default router;