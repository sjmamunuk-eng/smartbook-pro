import asyncHandler from "../utils/asyncHandler.js";

import {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
} from "../services/service.service.js";

/**
 * Create Service
 * POST /api/services
 * Admin Only
 */
export const create = asyncHandler(async (req, res) => {
  const service = await createService(req.body);

  res.status(201).json({
    success: true,
    message: "Service created successfully.",
    service,
  });
});

/**
 * Get All Services
 * GET /api/services
 * Public
 */
export const getAll = asyncHandler(async (req, res) => {
  const result = await getAllServices(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});
/**
 * Get Service By ID
 * GET /api/services/:id
 * Public
 */
export const getOne = asyncHandler(async (req, res) => {
  const service = await getServiceById(req.params.id);

  if (!service) {
    const error = new Error("Service not found.");
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    success: true,
    service,
  });
});

/**
 * Update Service
 * PUT /api/services/:id
 * Admin Only
 */
export const update = asyncHandler(async (req, res) => {
  const existingService = await getServiceById(req.params.id);

  if (!existingService) {
    const error = new Error("Service not found.");
    error.statusCode = 404;
    throw error;
  }

  const updatedService = await updateService(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Service updated successfully.",
    service: updatedService,
  });
});

/**
 * Delete Service (Soft Delete)
 * DELETE /api/services/:id
 * Admin Only
 */
export const remove = asyncHandler(async (req, res) => {
  const existingService = await getServiceById(req.params.id);

  if (!existingService) {
    const error = new Error("Service not found.");
    error.statusCode = 404;
    throw error;
  }

  await deleteService(req.params.id);

  res.status(200).json({
    success: true,
    message: "Service deleted successfully.",
  });
});