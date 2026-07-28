import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
/**
 * Create pagination metadata.
 */
const createPagination = ({
  page,
  limit,
  total,
}) => {
  const totalPages =
    total === 0
      ? 0
      : Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};

/**
 * Get all users with search, filters and pagination.
 */
export const getAllUsers = async (
  filters = {}
) => {
  const page = Math.max(
    Number.parseInt(filters.page, 10) || 1,
    1
  );

  const limit = Math.min(
    Math.max(
      Number.parseInt(filters.limit, 10) || 10,
      1
    ),
    100
  );

  const skip = (page - 1) * limit;

  const where = {};

  /*
  |--------------------------------------------------------------------------
  | Search filter
  |--------------------------------------------------------------------------
  */

  if (filters.search?.trim()) {
    const search = filters.search.trim();

    where.OR = [
      {
        fullName: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        email: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        phone: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  /*
  |--------------------------------------------------------------------------
  | Role filter
  |--------------------------------------------------------------------------
  */

  if (filters.role) {
    where.role = filters.role;
  }

  /*
  |--------------------------------------------------------------------------
  | Account status filter
  |--------------------------------------------------------------------------
  */

  if (
    filters.isActive === true ||
    filters.isActive === "true"
  ) {
    where.isActive = true;
  }

  if (
    filters.isActive === false ||
    filters.isActive === "false"
  ) {
    where.isActive = false;
  }

  /*
  |--------------------------------------------------------------------------
  | Query users and total count
  |--------------------------------------------------------------------------
  */

  const [users, total] =
    await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              bookings: true,
            },
          },
        },
      }),

      prisma.user.count({
        where,
      }),
    ]);

  return {
    users,
    count: total,
    pagination: createPagination({
      page,
      limit,
      total,
    }),
  };
};

/**
 * Get one user by ID.
 */
export const getUserById = async (
  userId
) => {
  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          bookings: true,
        },
      },
    },
  });
};

/**
 * Activate or deactivate a user account.
 */
export const updateUserStatus = async (
  userId,
  isActive
) => {
  if (typeof isActive !== "boolean") {
    throw new Error(
      "isActive must be a boolean value."
    );
  }

  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      isActive,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          bookings: true,
        },
      },
    },
  });
};
export const createNewUser = async ({
  fullName,
  email,
  phone,
  password,
  role,
}) => {
  const existingUser =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });

  if (existingUser) {
    throw new Error(
      "A user with this email already exists."
    );
  }

  const passwordHash =
    await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      phone,
      passwordHash,
      role,
      isActive: true,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
};