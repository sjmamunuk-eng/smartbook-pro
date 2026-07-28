import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";

/*
|--------------------------------------------------------------------------
| Shared booking relations
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| Pagination helper
|--------------------------------------------------------------------------
*/

const getPaginationValues = (pageValue, limitValue) => {
  const parsedPage = Number.parseInt(pageValue, 10);
  const parsedLimit = Number.parseInt(limitValue, 10);

  const page =
    Number.isInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  const requestedLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? parsedLimit
      : 10;

  // Prevent excessively large database queries.
  const limit = Math.min(requestedLimit, 100);

  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
  };
};

/*
|--------------------------------------------------------------------------
| Create booking
|--------------------------------------------------------------------------
*/

/**
 * Create a new booking.
 *
 * @param {string} userId
 * @param {{
 *   serviceId: string,
 *   slotId: string,
 *   notes?: string
 * }} bookingData
 * @returns {Promise<object>}
 */
export const createBooking = async (
  userId,
  bookingData
) => {
  const {
    serviceId,
    slotId,
    notes,
  } = bookingData;

  if (!userId) {
    throw new AppError(
      "User ID is required.",
      400
    );
  }

  if (!serviceId || !slotId) {
    throw new AppError(
      "Service ID and slot ID are required.",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    const service = await tx.service.findUnique({
      where: {
        id: serviceId,
      },
    });

    if (!service) {
      throw new AppError(
        "Service not found.",
        404
      );
    }

    if (!service.isActive) {
      throw new AppError(
        "This service is currently unavailable.",
        400
      );
    }

    const slot =
      await tx.appointmentSlot.findUnique({
        where: {
          id: slotId,
        },
      });

    if (!slot) {
      throw new AppError(
        "Appointment slot not found.",
        404
      );
    }

    if (slot.serviceId !== serviceId) {
      throw new AppError(
        "The selected slot does not belong to this service.",
        400
      );
    }

    if (slot.status !== "AVAILABLE") {
      throw new AppError(
        "Selected appointment slot is not available.",
        409
      );
    }

    if (
      new Date(slot.startTime) <= new Date()
    ) {
      throw new AppError(
        "Past appointment slots cannot be booked.",
        400
      );
    }

    /*
     * Atomically reserve the slot.
     *
     * updateMany is used with an AVAILABLE condition,
     * which prevents two users from booking the same
     * slot at the same time.
     */
    const reservedSlot =
      await tx.appointmentSlot.updateMany({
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
        409
      );
    }

    return tx.booking.create({
      data: {
        userId,
        serviceId,
        slotId,
        status: "PENDING",
        notes: notes?.trim() || null,
      },

      include: bookingInclude,
    });
  });
};

/*
|--------------------------------------------------------------------------
| Get all bookings — Admin
|--------------------------------------------------------------------------
*/

/**
 * Get all bookings with filters and pagination.
 *
 * @param {{
 *   status?: string,
 *   serviceId?: string,
 *   userId?: string,
 *   page?: string|number,
 *   limit?: string|number
 * }} filters
 *
 * @returns {Promise<{
 *   bookings: object[],
 *   pagination: object
 * }>}
 */
export const getAllBookings = async (
  filters = {}
) => {
  const {
    status,
    serviceId,
    userId,
    page: pageValue,
    limit: limitValue,
  } = filters;

  const {
    page,
    limit,
    skip,
  } = getPaginationValues(
    pageValue,
    limitValue
  );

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

  const [totalItems, bookings] =
    await prisma.$transaction([
      prisma.booking.count({
        where,
      }),

      prisma.booking.findMany({
        where,

        include: bookingInclude,

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),
    ]);

  const totalPages =
    totalItems === 0
      ? 0
      : Math.ceil(totalItems / limit);

  return {
    bookings,

    pagination: {
      currentPage: page,
      pageSize: limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get logged-in customer's bookings
|--------------------------------------------------------------------------
*/

/**
 * Get bookings belonging to the logged-in customer.
 *
 * @param {string} userId
 * @param {{
 *   status?: string,
 *   page?: string|number,
 *   limit?: string|number
 * }} filters
 *
 * @returns {Promise<{
 *   bookings: object[],
 *   pagination: object
 * }>}
 */
export const getMyBookings = async (
  userId,
  filters = {}
) => {
  if (!userId) {
    throw new AppError(
      "User ID is required.",
      400
    );
  }

  const {
    status,
    page: pageValue,
    limit: limitValue,
  } = filters;

  const {
    page,
    limit,
    skip,
  } = getPaginationValues(
    pageValue,
    limitValue
  );

  const where = {
    userId,
  };

  if (status) {
    where.status = status;
  }

  const [totalItems, bookings] =
    await prisma.$transaction([
      prisma.booking.count({
        where,
      }),

      prisma.booking.findMany({
        where,

        include: bookingInclude,

        orderBy: {
          createdAt: "desc",
        },

        skip,
        take: limit,
      }),
    ]);

  const totalPages =
    totalItems === 0
      ? 0
      : Math.ceil(totalItems / limit);

  return {
    bookings,

    pagination: {
      currentPage: page,
      pageSize: limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get one booking
|--------------------------------------------------------------------------
*/

/**
 * Get one booking by ID.
 *
 * userId and userRole are optional because the current
 * get-one route is restricted to administrators.
 *
 * @param {string} bookingId
 * @param {string|null} userId
 * @param {string|null} userRole
 * @returns {Promise<object>}
 */
export const getBookingById = async (
  bookingId,
  userId = null,
  userRole = null
) => {
  if (!bookingId) {
    throw new AppError(
      "Booking ID is required.",
      400
    );
  }

  const booking =
    await prisma.booking.findUnique({
      where: {
        id: bookingId,
      },

      include: bookingInclude,
    });

  if (!booking) {
    throw new AppError(
      "Booking not found.",
      404
    );
  }

  if (
    userId &&
    userRole !== "ADMIN" &&
    booking.userId !== userId
  ) {
    throw new AppError(
      "You are not authorised to access this booking.",
      403
    );
  }

  return booking;
};

/*
|--------------------------------------------------------------------------
| Update booking
|--------------------------------------------------------------------------
*/

/**
 * Update booking status or notes.
 *
 * @param {string} bookingId
 * @param {{
 *   status?: string,
 *   notes?: string
 * }} updateData
 *
 * @returns {Promise<object>}
 */
export const updateBooking = async (
  bookingId,
  updateData
) => {
  const {
    status,
    notes,
  } = updateData;

  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
  ];

  if (!bookingId) {
    throw new AppError(
      "Booking ID is required.",
      400
    );
  }

  if (
    status &&
    !allowedStatuses.includes(status)
  ) {
    throw new AppError(
      "Invalid booking status.",
      400
    );
  }

  const existingBooking =
    await prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

  if (!existingBooking) {
    throw new AppError(
      "Booking not found.",
      404
    );
  }

  if (
    existingBooking.status === "CANCELLED"
  ) {
    throw new AppError(
      "A cancelled booking cannot be updated.",
      400
    );
  }

  if (
    existingBooking.status === "COMPLETED"
  ) {
    throw new AppError(
      "A completed booking cannot be updated.",
      400
    );
  }

  /*
   * Cancellation must use cancelBooking because the
   * corresponding appointment slot must be released.
   */
  if (status === "CANCELLED") {
    throw new AppError(
      "Use the booking cancellation endpoint to cancel this booking.",
      400
    );
  }

  const data = {};

  if (status !== undefined) {
    data.status = status;
  }

  if (notes !== undefined) {
    data.notes =
      notes?.trim() || null;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(
      "No valid booking fields were provided.",
      400
    );
  }

  return prisma.booking.update({
    where: {
      id: bookingId,
    },

    data,

    include: bookingInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Cancel booking
|--------------------------------------------------------------------------
*/

/**
 * Cancel a booking and release its appointment slot.
 *
 * The controller currently passes req.user as the second
 * argument, so this function accepts the complete user object.
 *
 * @param {string} bookingId
 * @param {{
 *   id?: string,
 *   role?: string
 * }|null} currentUser
 *
 * @returns {Promise<object>}
 */
export const cancelBooking = async (
  bookingId,
  currentUser = null
) => {
  if (!bookingId) {
    throw new AppError(
      "Booking ID is required.",
      400
    );
  }

  const userId =
    currentUser?.id || null;

  const userRole =
    currentUser?.role || null;

  return prisma.$transaction(async (tx) => {
    const booking =
      await tx.booking.findUnique({
        where: {
          id: bookingId,
        },
      });

    if (!booking) {
      throw new AppError(
        "Booking not found.",
        404
      );
    }

    if (
      userId &&
      userRole !== "ADMIN" &&
      booking.userId !== userId
    ) {
      throw new AppError(
        "You are not authorised to cancel this booking.",
        403
      );
    }

    if (
      booking.status === "CANCELLED"
    ) {
      throw new AppError(
        "This booking has already been cancelled.",
        400
      );
    }

    if (
      booking.status === "COMPLETED"
    ) {
      throw new AppError(
        "A completed booking cannot be cancelled.",
        400
      );
    }

    const cancelledBooking =
      await tx.booking.update({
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