import express from "express";

import {
  create,
  getAll,
  getOne,
  update,
  remove,
} from "../controllers/service.controller.js";

import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

import { validateService } from "../validations/service.validation.js";

const router = express.Router();

/**
 * Public Routes
 */

router.get("/", getAll);

router.get("/:id", getOne);

/**
 * Admin Routes
 */

router.post(
  "/",
  authenticate,
  isAdmin,
  validateService,
  create
);

router.put(
  "/:id",
  authenticate,
  isAdmin,
  validateService,
  update
);

router.delete(
  "/:id",
  authenticate,
  isAdmin,
  remove
);

export default router;