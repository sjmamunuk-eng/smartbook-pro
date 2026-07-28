import express from "express";

import {
  create,
  getAll,
  getMine,
  getOne,
  update,
  cancel,
} from "../controllers/booking.controller.js";

import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

import {
  validateBookingId,
  validateCreateBooking,
  validateUpdateBooking,
  validateBookingQuery,
  validateMyBookingQuery,
} from "../validations/booking.validation.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer and authenticated-user routes
|--------------------------------------------------------------------------
*/

// Create a booking
router.post(
  "/",
  authenticate,
  validateCreateBooking,
  create
);

// Get logged-in user's bookings
router.get(
  "/my-bookings",
  authenticate,
  validateMyBookingQuery,
  getMine
);

// Cancel own booking; admin can cancel any booking
router.put(
  "/cancel/:id",
  authenticate,
  validateBookingId,
  cancel
);

/*
|--------------------------------------------------------------------------
| Admin routes
|--------------------------------------------------------------------------
*/

// Get all bookings
router.get(
  "/",
  authenticate,
  isAdmin,
  validateBookingQuery,
  getAll
);

// Get one booking
router.get(
  "/:id",
  authenticate,
  isAdmin,
  validateBookingId,
  getOne
);

// Update booking status or notes
router.put(
  "/:id",
  authenticate,
  isAdmin,
  validateBookingId,
  validateUpdateBooking,
  update
);

export default router;