import asyncHandler from "../utils/asyncHandler.js";

import {
  createBooking,
  getAllBookings,
  getMyBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
} from "../services/booking.service.js";

/**
 * Authenticated user creates a booking.
 */
export const create = asyncHandler(async (req, res) => {
  const booking = await createBooking(
    req.user.id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Booking created successfully.",
    booking,
  });
});

/**
 * Admin gets all bookings.
 */
export const getAll = asyncHandler(async (req, res) => {
  const result = await getAllBookings(req.query);

  res.status(200).json({
    success: true,
    count: result.bookings.length,
    bookings: result.bookings,
    pagination: result.pagination,
  });
});

/**
 * Authenticated user gets their own bookings.
 */
export const getMine = asyncHandler(async (req, res) => {
  const result = await getMyBookings(
    req.user.id,
    req.query
  );

  res.status(200).json({
    success: true,
    count: result.bookings.length,
    bookings: result.bookings,
    pagination: result.pagination,
  });
});

/**
 * Admin gets one booking.
 */
export const getOne = asyncHandler(async (req, res) => {
  const booking = await getBookingById(req.params.id);

  res.status(200).json({
    success: true,
    booking,
  });
});

/**
 * Admin updates a booking.
 */
export const update = asyncHandler(async (req, res) => {
  const booking = await updateBooking(
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Booking updated successfully.",
    booking,
  });
});

/**
 * Customer cancels their own booking.
 * Admin can cancel any booking.
 */
export const cancel = asyncHandler(async (req, res) => {
  const booking = await cancelBooking(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully.",
    booking,
  });
});