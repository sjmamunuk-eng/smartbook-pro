import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

/**
 * Register a new user
 */
export const registerUser = async ({
  fullName,
  email,
  password,
  phone,
}) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
  });

  if (existingUser) {
    throw new Error("Email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      phone: phone || null,
    },
  });

  return user;
};

/**
 * Login user
 */
export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
  });

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const passwordMatch = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatch) {
    throw new Error("Invalid email or password.");
  }

  return user;
};