import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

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