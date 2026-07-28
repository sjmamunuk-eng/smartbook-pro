import prisma from "../config/prisma.js";

const getMonthKey = (date) =>
  `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;

const getMonthLabel = (date) =>
  date.toLocaleString("en-GB", {
    month: "short",
    year: "numeric",
  });

export const getDashboardReport = async () => {
  const [
    totalBookings,
    totalCustomers,
    totalServices,
    completedBookings,
    bookingStatusGroups,
    serviceBookingGroups,
    services,
    allBookings,
    completedBookingRecords,
  ] = await Promise.all([
    prisma.booking.count(),

    prisma.user.count({
      where: {
        role: "CUSTOMER",
      },
    }),

    prisma.service.count(),

    prisma.booking.count({
      where: {
        status: "COMPLETED",
      },
    }),

    prisma.booking.groupBy({
      by: ["status"],
      _count: {
        status: true,
      },
    }),

    prisma.booking.groupBy({
      by: ["serviceId"],
      _count: {
        serviceId: true,
      },
      orderBy: {
        _count: {
          serviceId: "desc",
        },
      },
    }),

    prisma.service.findMany({
      select: {
        id: true,
        title: true,
      },
    }),

    prisma.booking.findMany({
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    }),

    prisma.booking.findMany({
      where: {
        status: "COMPLETED",
      },
      select: {
        createdAt: true,
        service: {
          select: {
            price: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    }),
  ]);

  /*
  |--------------------------------------------------------------------------
  | Total revenue
  |--------------------------------------------------------------------------
  */

  const totalRevenue =
    completedBookingRecords.reduce(
      (total, booking) =>
        total +
        Number(booking.service?.price || 0),
      0
    );

  /*
  |--------------------------------------------------------------------------
  | Booking status breakdown
  |--------------------------------------------------------------------------
  */

  const bookingStatus =
    bookingStatusGroups.map((item) => ({
      status: item.status,
      count: item._count.status,
    }));

  /*
  |--------------------------------------------------------------------------
  | Popular services
  |--------------------------------------------------------------------------
  */

  const serviceNameMap = new Map(
    services.map((service) => [
      service.id,
      service.title,
    ])
  );

  const popularServices =
    serviceBookingGroups.map((item) => ({
      service:
        serviceNameMap.get(item.serviceId) ||
        "Unknown Service",
      bookings: item._count.serviceId,
    }));

  /*
  |--------------------------------------------------------------------------
  | Monthly booking trend
  |--------------------------------------------------------------------------
  */

  const bookingTrendMap = new Map();

  allBookings.forEach((booking) => {
    const key = getMonthKey(
      booking.createdAt
    );

    const current =
      bookingTrendMap.get(key);

    if (current) {
      current.bookings += 1;
    } else {
      bookingTrendMap.set(key, {
        key,
        month: getMonthLabel(
          booking.createdAt
        ),
        bookings: 1,
      });
    }
  });

  const bookingTrend = Array.from(
    bookingTrendMap.values()
  )
    .sort((a, b) =>
      a.key.localeCompare(b.key)
    )
    .map(({ key, ...item }) => item);

  /*
  |--------------------------------------------------------------------------
  | Monthly revenue trend
  |--------------------------------------------------------------------------
  */

  const revenueTrendMap = new Map();

  completedBookingRecords.forEach(
    (booking) => {
      const key = getMonthKey(
        booking.createdAt
      );

      const amount = Number(
        booking.service?.price || 0
      );

      const current =
        revenueTrendMap.get(key);

      if (current) {
        current.revenue += amount;
      } else {
        revenueTrendMap.set(key, {
          key,
          month: getMonthLabel(
            booking.createdAt
          ),
          revenue: amount,
        });
      }
    }
  );

  const revenueTrend = Array.from(
    revenueTrendMap.values()
  )
    .sort((a, b) =>
      a.key.localeCompare(b.key)
    )
    .map(({ key, ...item }) => ({
      ...item,
      revenue: Number(
        item.revenue.toFixed(2)
      ),
    }));

  return {
    summary: {
      totalBookings,
      totalCustomers,
      totalServices,
      totalRevenue: Number(
        totalRevenue.toFixed(2)
      ),
      completedBookings,
    },

    bookingTrend,
    bookingStatus,
    popularServices,
    revenueTrend,
  };
};