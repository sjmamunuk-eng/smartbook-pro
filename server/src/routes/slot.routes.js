import express from "express";

import {
  create,
  getAll,
  getByService,
  update,
  remove,
} from "../controllers/slot.controller.js";

import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

import {
  validateCreateSlot,
  validateUpdateSlot,
} from "../validations/slot.validation.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

// Get all appointment slots
router.get("/", getAll);

// Get slots for a specific service
router.get("/service/:serviceId", getByService);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

// Create appointment slot
router.post(
  "/",
  authenticate,
  isAdmin,
  validateCreateSlot,
  create
);

// Update appointment slot
router.put(
  "/:id",
  authenticate,
  isAdmin,
  validateUpdateSlot,
  update
);

// Delete appointment slot
router.delete(
  "/:id",
  authenticate,
  isAdmin,
  remove
);

export default router;