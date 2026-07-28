import { Prisma } from "@prisma/client";
import prisma from "../config/prisma.js";

/**
 * Create a new service
 */
export const createService = async (data) => {
  return await prisma.service.create({
    data: {
      title: data.title,
      description: data.description,
      duration: Number(data.duration),
      price: new Prisma.Decimal(data.price),
      category: data.category,
      isActive: true,
    },
  });
};

/**
 * Get all active services
 * Supports pagination, search, category filter and sorting
 */
export const getAllServices = async ({
  page = 1,
  limit = 10,
  search = "",
  category = "",
  sort = "createdAt",
  order = "desc",
}) => {
  page = Number(page);
  limit = Number(limit);

  const skip = (page - 1) * limit;

  const where = {
    isActive: true,
  };

  if (search) {
    where.title = {
      contains: search,
      mode: "insensitive",
    };
  }

  if (category) {
    where.category = {
      equals: category,
      mode: "insensitive",
    };
  }

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sort]: order,
      },
    }),

    prisma.service.count({
      where,
    }),
  ]);

  return {
    services,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
/**
 * Get service by ID
 */
export const getServiceById = async (id) => {
  return await prisma.service.findUnique({
    where: {
      id,
    },
  });
};

/**
 * Update service
 */
export const updateService = async (id, data) => {
  return await prisma.service.update({
    where: {
      id,
    },
    data: {
      title: data.title,
      description: data.description,
      duration: Number(data.duration),
      price: new Prisma.Decimal(data.price),
      category: data.category,
      isActive:
        data.isActive !== undefined
          ? data.isActive
          : true,
    },
  });
};

/**
 * Soft delete service
 */
export const deleteService = async (id) => {
  return await prisma.service.update({
    where: {
      id,
    },
    data: {
      isActive: false,
    },
  });
};