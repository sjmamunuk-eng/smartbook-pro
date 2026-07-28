import asyncHandler from "../utils/asyncHandler.js";

import {
  createSlot,
  getAllSlots,
  getSlotsByService,
  updateSlot,
  deleteSlot,
} from "../services/slot.service.js";

/**
 * Create Appointment Slot
 */
export const create = asyncHandler(async (req, res) => {
  const slot = await createSlot(req.body);

  res.status(201).json({
    success: true,
    message: "Appointment slot created successfully.",
    slot,
  });
});

/**
 * Get All Appointment Slots
 */
export const getAll = asyncHandler(async (req, res) => {
  const slots = await getAllSlots(req.query);

  res.json({
    success: true,
    count: slots.length,
    slots,
  });
});
/**
 * Get Slots By Service
 */
export const getByService = asyncHandler(async (req, res) => {
  const slots = await getSlotsByService(
    req.params.serviceId,
    req.query
  );

  res.json({
    success: true,
    count: slots.length,
    slots,
  });
});
/**
 * Update Appointment Slot
 */
export const update = asyncHandler(async (req, res) => {
  const slot = await updateSlot(req.params.id, req.body);

  res.json({
    success: true,
    message: "Appointment slot updated successfully.",
    slot,
  });
});

/**
 * Delete Appointment Slot
 */
export const remove = asyncHandler(async (req, res) => {
  const result = await deleteSlot(req.params.id);

  res.json({
    success: true,
    message: result.message,
  });
});