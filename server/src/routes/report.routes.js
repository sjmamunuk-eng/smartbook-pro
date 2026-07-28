import express from "express";

import {
  dashboard,
} from "../controllers/report.controller.js";

import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/dashboard",
  authenticate,
  isAdmin,
  dashboard
);

export default router;