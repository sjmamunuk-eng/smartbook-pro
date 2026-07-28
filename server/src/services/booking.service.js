import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";

const bookingInclude = {
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
    },
  },
  service: true,
  slot: true,
};

/**
 * Create a new booking.
 *
 * @param {string} userId
 * @param {{ serviceId: string, slotId: string, notes?: string }} bookingData
 * @returns {Promise<object>}
 */
export const createBooking = async (userId, bookingData) => {
  const { serviceId, slotId, notes } = bookingData;

  if (!userId) {
    throw new AppError("User ID is required.", 400);
  }

  if (!serviceId || !slotId) {
    throw new AppError("Service ID and slot ID are required.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const service = await tx.service.findUnique({
      where: {
        id: serviceId,
      },
    });

    if (!service) {
      throw new AppError("Service not found.", 404);
    }

    if (!service.isActive) {
      throw new AppError("This service is currently unavailable.", 400);
    }

    const slot = await tx.appointmentSlot.findUnique({
      where: {
        id: slotId,
      },
    });

    if (!slot) {
      throw new AppError("Appointment slot not found.", 404);
    }

    if (slot.serviceId !== serviceId) {
      throw new AppError(
        "The selected slot does not belong to this service.",
        400,
      );
    }

    if (slot.status !== "AVAILABLE") {
      throw new AppError("Selected appointment slot is not available.", 409);
    }

    if (new Date(slot.startTime) <= new Date()) {
      throw new AppError("Past appointment slots cannot be booked.", 400);
    }

    /*
     * Atomically reserve the slot.
     * This prevents two users from booking the same slot simultaneously.
     */
    const reservedSlot = await tx.appointmentSlot.updateMany({
      where: {
        id: slotId,
        serviceId,
        status: "AVAILABLE",
      },
      data: {
        status: "BOOKED",
      },
    });

    if (reservedSlot.count === 0) {
      throw new AppError(
        "This appointment slot has already been booked.",
        409,
      );
    }

    const booking = await tx.booking.create({
      data: {
        userId,
        serviceId,
        slotId,
        status: "PENDING",
        notes: notes?.trim() || null,
      },
      include: bookingInclude,
    });

    return booking;
  });
};

/**
 * Get all bookings.
 * Intended for administrators.
 *
 * @param {{ status?: string, serviceId?: string, userId?: string }} filters
 * @returns {Promise<object[]>}
 */
export const getAllBookings = async (filters = {}) => {
  const { status, serviceId, userId } = filters;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (serviceId) {
    where.serviceId = serviceId;
  }

  if (userId) {
    where.userId = userId;
  }

  return prisma.booking.findMany({
    where,
    include: bookingInclude,
    orderBy: {
      createdAt: "desc",
    },
  });
};

/**
 * Get bookings belonging to the logged-in customer.
 *
 * @param {string} userId
 * @param {{ status?: string }} filters
 * @returns {Promise<object[]>}
 */
export const getMyBookings = async (userId, filters = {}) => {
  if (!userId) {
    throw new AppError("User ID is required.", 400);
  }

  const where = {
    userId,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.booking.findMany({
    where,
    include: bookingInclude,
    orderBy: {
      createdAt: "desc",
    },
  });
};

/**
 * Get one booking by ID.
 *
 * @param {string} bookingId
 * @param {string|null} userId
 * @param {string|null} userRole
 * @returns {Promise<object>}
 */
export const getBookingById = async (
  bookingId,
  userId = null,
  userRole = null,
) => {
  if (!bookingId) {
    throw new AppError("Booking ID is required.", 400);
  }

  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: bookingInclude,
  });

  if (!booking) {
    throw new AppError("Booking not found.", 404);
  }

  if (
    userId &&
    userRole !== "ADMIN" &&
    booking.userId !== userId
  ) {
    throw new AppError(
      "You are not authorised to access this booking.",
      403,
    );
  }

  return booking;
};

/**
 * Update booking notes or status.
 *
 * Admins may update booking status.
 * Customers should normally use cancelBooking for cancellation.
 *
 * @param {string} bookingId
 * @param {{ status?: string, notes?: string }} updateData
 * @returns {Promise<object>}
 */
export const updateBooking = async (bookingId, updateData) => {
  const { status, notes } = updateData;

  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
  ];

  if (!bookingId) {
    throw new AppError("Booking ID is required.", 400);
  }

  if (status && !allowedStatuses.includes(status)) {
    throw new AppError("Invalid booking status.", 400);
  }

  const existingBooking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  if (!existingBooking) {
    throw new AppError("Booking not found.", 404);
  }

  if (existingBooking.status === "CANCELLED") {
    throw new AppError("A cancelled booking cannot be updated.", 400);
  }

  if (existingBooking.status === "COMPLETED") {
    throw new AppError("A completed booking cannot be updated.", 400);
  }

  /*
   * Cancellation is handled separately because the slot must also
   * become available again.
   */
  if (status === "CANCELLED") {
    throw new AppError(
      "Use the booking cancellation endpoint to cancel this booking.",
      400,
    );
  }

  const data = {};

  if (status !== undefined) {
    data.status = status;
  }

  if (notes !== undefined) {
    data.notes = notes?.trim() || null;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError("No valid booking fields were provided.", 400);
  }

  return prisma.booking.update({
    where: {
      id: bookingId,
    },
    data,
    include: bookingInclude,
  });
};

/**
 * Cancel a booking and release its appointment slot.
 *
 * @param {string} bookingId
 * @param {string|null} userId
 * @param {string|null} userRole
 * @returns {Promise<object>}
 */
export const cancelBooking = async (
  bookingId,
  userId = null,
  userRole = null,
) => {
  if (!bookingId) {
    throw new AppError("Booking ID is required.", 400);
  }

  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

    if (!booking) {
      throw new AppError("Booking not found.", 404);
    }

    if (
      userId &&
      userRole !== "ADMIN" &&
      booking.userId !== userId
    ) {
      throw new AppError(
        "You are not authorised to cancel this booking.",
        403,
      );
    }

    if (booking.status === "CANCELLED") {
      throw new AppError("This booking has already been cancelled.", 400);
    }

    if (booking.status === "COMPLETED") {
      throw new AppError("A completed booking cannot be cancelled.", 400);
    }

    const cancelledBooking = await tx.booking.update({
      where: {
        id: bookingId,
      },
      data: {
        status: "CANCELLED",
      },
      include: bookingInclude,
    });

    await tx.appointmentSlot.update({
      where: {
        id: booking.slotId,
      },
      data: {
        status: "AVAILABLE",
      },
    });

    return cancelledBooking;
  });
};