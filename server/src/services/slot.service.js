import prisma from "../config/prisma.js";
import AppError from "../utils/AppError.js";

const slotInclude = {
  service: true,
  bookings: {
    orderBy: {
      createdAt: "desc",
    },
  },
};

/**
 * Create a new appointment slot.
 *
 * @param {{
 *   serviceId: string,
 *   startTime: string,
 *   endTime: string,
 *   status?: string
 * }} slotData
 * @returns {Promise<object>}
 */
export const createSlot = async (slotData) => {
  const {
    serviceId,
    startTime,
    endTime,
    status = "AVAILABLE",
  } = slotData;

  if (!serviceId || !startTime || !endTime) {
    throw new AppError(
      "Service ID, start time and end time are required.",
      400,
    );
  }

  const allowedStatuses = [
    "AVAILABLE",
    "BOOKED",
    "UNAVAILABLE",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new AppError("Invalid slot status.", 400);
  }

  const parsedStartTime = new Date(startTime);
  const parsedEndTime = new Date(endTime);

  if (
    Number.isNaN(parsedStartTime.getTime()) ||
    Number.isNaN(parsedEndTime.getTime())
  ) {
    throw new AppError("Invalid start time or end time.", 400);
  }

  if (parsedStartTime >= parsedEndTime) {
    throw new AppError(
      "End time must be later than start time.",
      400,
    );
  }

  if (parsedStartTime <= new Date()) {
    throw new AppError(
      "Appointment slots must be created for a future time.",
      400,
    );
  }

  const service = await prisma.service.findUnique({
    where: {
      id: serviceId,
    },
  });

  if (!service) {
    throw new AppError("Service not found.", 404);
  }

  if (!service.isActive) {
    throw new AppError(
      "Slots cannot be created for an inactive service.",
      400,
    );
  }

  const existingSlot = await prisma.appointmentSlot.findFirst({
    where: {
      serviceId,
      startTime: parsedStartTime,
    },
  });

  if (existingSlot) {
    throw new AppError(
      "A slot already exists for this service at the selected time.",
      409,
    );
  }

  /*
   * Prevent overlapping slots for the same service.
   *
   * An overlap exists when:
   * existing start time is before the new end time, and
   * existing end time is after the new start time.
   */
  const overlappingSlot = await prisma.appointmentSlot.findFirst({
    where: {
      serviceId,
      startTime: {
        lt: parsedEndTime,
      },
      endTime: {
        gt: parsedStartTime,
      },
    },
  });

  if (overlappingSlot) {
    throw new AppError(
      "This appointment slot overlaps with an existing slot.",
      409,
    );
  }

  return prisma.appointmentSlot.create({
    data: {
      serviceId,
      startTime: parsedStartTime,
      endTime: parsedEndTime,
      status,
    },
    include: slotInclude,
  });
};

/**
 * Get all appointment slots.
 *
 * Supported filters:
 * - serviceId
 * - status
 * - startDate
 * - endDate
 *
 * @param {{
 *   serviceId?: string,
 *   status?: string,
 *   startDate?: string,
 *   endDate?: string
 * }} filters
 * @returns {Promise<object[]>}
 */
export const getAllSlots = async (filters = {}) => {
  const {
    serviceId,
    status,
    startDate,
    endDate,
  } = filters;

  const where = {};

  if (serviceId) {
    where.serviceId = serviceId;
  }

  if (status) {
    const allowedStatuses = [
      "AVAILABLE",
      "BOOKED",
      "UNAVAILABLE",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new AppError("Invalid slot status.", 400);
    }

    where.status = status;
  }

  if (startDate || endDate) {
    where.startTime = {};

    if (startDate) {
      const parsedStartDate = new Date(startDate);

      if (Number.isNaN(parsedStartDate.getTime())) {
        throw new AppError("Invalid start date.", 400);
      }

      where.startTime.gte = parsedStartDate;
    }

    if (endDate) {
      const parsedEndDate = new Date(endDate);

      if (Number.isNaN(parsedEndDate.getTime())) {
        throw new AppError("Invalid end date.", 400);
      }

      where.startTime.lte = parsedEndDate;
    }
  }

  return prisma.appointmentSlot.findMany({
    where,
    include: slotInclude,
    orderBy: {
      startTime: "asc",
    },
  });
};

/**
 * Get only future available slots.
 *
 * @param {{ serviceId?: string }} filters
 * @returns {Promise<object[]>}
 */
export const getAvailableSlots = async (filters = {}) => {
  const where = {
    status: "AVAILABLE",
    startTime: {
      gt: new Date(),
    },
  };

  if (filters.serviceId) {
    where.serviceId = filters.serviceId;
  }

  return prisma.appointmentSlot.findMany({
    where,
    include: {
      service: true,
      bookings: {
        where: {
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      startTime: "asc",
    },
  });
};
/**
 * Get all future slots for a specific service.
 *
 * @param {string} serviceId
 * @returns {Promise<object[]>}
 */
export const getSlotsByService = async (serviceId) => {
  if (!serviceId) {
    throw new AppError("Service ID is required.", 400);
  }

  const service = await prisma.service.findUnique({
    where: {
      id: serviceId,
    },
  });

  if (!service) {
    throw new AppError("Service not found.", 404);
  }

  return prisma.appointmentSlot.findMany({
    where: {
      serviceId,
    },
    include: {
      service: true,
      bookings: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      startTime: "asc",
    },
  });
};
/**
 * Get one appointment slot by ID.
 *
 * @param {string} slotId
 * @returns {Promise<object>}
 */
export const getSlotById = async (slotId) => {
  if (!slotId) {
    throw new AppError("Slot ID is required.", 400);
  }

  const slot = await prisma.appointmentSlot.findUnique({
    where: {
      id: slotId,
    },
    include: slotInclude,
  });

  if (!slot) {
    throw new AppError("Appointment slot not found.", 404);
  }

  return slot;
};

/**
 * Update an appointment slot.
 *
 * A booked slot cannot have its service or time changed.
 *
 * @param {string} slotId
 * @param {{
 *   serviceId?: string,
 *   startTime?: string,
 *   endTime?: string,
 *   status?: string
 * }} updateData
 * @returns {Promise<object>}
 */
export const updateSlot = async (slotId, updateData) => {
  if (!slotId) {
    throw new AppError("Slot ID is required.", 400);
  }

  const existingSlot = await prisma.appointmentSlot.findUnique({
    where: {
      id: slotId,
    },
    include: {
      bookings: {
        where: {
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
        },
      },
    },
  });

  if (!existingSlot) {
    throw new AppError("Appointment slot not found.", 404);
  }

  const {
    serviceId,
    startTime,
    endTime,
    status,
  } = updateData;

  const allowedStatuses = [
    "AVAILABLE",
    "BOOKED",
    "UNAVAILABLE",
  ];

  if (status && !allowedStatuses.includes(status)) {
    throw new AppError("Invalid slot status.", 400);
  }

  const hasActiveBooking = existingSlot.bookings.length > 0;

  if (
    hasActiveBooking &&
    (
      serviceId !== undefined ||
      startTime !== undefined ||
      endTime !== undefined
    )
  ) {
    throw new AppError(
      "The service or time of a booked slot cannot be changed.",
      400,
    );
  }

  if (
    hasActiveBooking &&
    status &&
    status !== "BOOKED"
  ) {
    throw new AppError(
      "A slot with an active booking must remain BOOKED.",
      400,
    );
  }

  const finalServiceId = serviceId ?? existingSlot.serviceId;

  const finalStartTime = startTime
    ? new Date(startTime)
    : existingSlot.startTime;

  const finalEndTime = endTime
    ? new Date(endTime)
    : existingSlot.endTime;

  if (
    Number.isNaN(finalStartTime.getTime()) ||
    Number.isNaN(finalEndTime.getTime())
  ) {
    throw new AppError("Invalid start time or end time.", 400);
  }

  if (finalStartTime >= finalEndTime) {
    throw new AppError(
      "End time must be later than start time.",
      400,
    );
  }

  if (
    (startTime !== undefined || endTime !== undefined) &&
    finalStartTime <= new Date()
  ) {
    throw new AppError(
      "Appointment slots must be scheduled for a future time.",
      400,
    );
  }

  if (serviceId) {
    const service = await prisma.service.findUnique({
      where: {
        id: serviceId,
      },
    });

    if (!service) {
      throw new AppError("Service not found.", 404);
    }

    if (!service.isActive) {
      throw new AppError(
        "The selected service is inactive.",
        400,
      );
    }
  }

  if (
    serviceId !== undefined ||
    startTime !== undefined ||
    endTime !== undefined
  ) {
    const overlappingSlot =
      await prisma.appointmentSlot.findFirst({
        where: {
          id: {
            not: slotId,
          },
          serviceId: finalServiceId,
          startTime: {
            lt: finalEndTime,
          },
          endTime: {
            gt: finalStartTime,
          },
        },
      });

    if (overlappingSlot) {
      throw new AppError(
        "This appointment slot overlaps with an existing slot.",
        409,
      );
    }
  }

  const data = {};

  if (serviceId !== undefined) {
    data.serviceId = serviceId;
  }

  if (startTime !== undefined) {
    data.startTime = finalStartTime;
  }

  if (endTime !== undefined) {
    data.endTime = finalEndTime;
  }

  if (status !== undefined) {
    data.status = status;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(
      "No valid slot fields were provided.",
      400,
    );
  }

  return prisma.appointmentSlot.update({
    where: {
      id: slotId,
    },
    data,
    include: slotInclude,
  });
};

/**
 * Delete an appointment slot.
 *
 * A slot cannot be deleted if it has booking history.
 *
 * @param {string} slotId
 * @returns {Promise<object>}
 */

export const deleteSlot = async (slotId) => {
  if (!slotId) {
    throw new AppError("Slot ID is required.", 400);
  }

  const slot = await prisma.appointmentSlot.findUnique({
    where: {
      id: slotId,
    },
    include: {
      bookings: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });

  if (!slot) {
    throw new AppError("Appointment slot not found.", 404);
  }

  if (slot.bookings.length > 0) {
    throw new AppError(
      "This slot cannot be deleted because it has booking history. Mark it as UNAVAILABLE instead.",
      409,
    );
  }

  return prisma.appointmentSlot.delete({
    where: {
      id: slotId,
    },
  });
};