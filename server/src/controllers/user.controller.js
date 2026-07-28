import asyncHandler from "../utils/asyncHandler.js";

import {
  createNewUser,
  getAllUsers,
  getUserById,
  updateUserStatus,
} from "../services/user.service.js";

export const getAll = asyncHandler(
  async (req, res) => {
    const result = await getAllUsers(
      req.query
    );

    res.status(200).json({
      success: true,
      users: result.users,
      pagination: result.pagination,
      count: result.pagination.total,
    });
  }
);

export const getOne = asyncHandler(
  async (req, res) => {
    const user = await getUserById(
      req.params.id
    );

    if (!user) {
      res.status(404);
      throw new Error("User not found.");
    }

    res.status(200).json({
      success: true,
      user,
    });
  }
);

export const createUser = asyncHandler(
  async (req, res) => {
    const {
      fullName,
      email,
      phone,
      password,
      role = "CUSTOMER",
    } = req.body;

    if (!fullName?.trim()) {
      res.status(400);
      throw new Error(
        "Full name is required."
      );
    }

    if (!email?.trim()) {
      res.status(400);
      throw new Error(
        "Email is required."
      );
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(
        email.trim()
      )
    ) {
      res.status(400);
      throw new Error(
        "Enter a valid email address."
      );
    }

    if (!password) {
      res.status(400);
      throw new Error(
        "Password is required."
      );
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error(
        "Password must be at least 6 characters."
      );
    }

    const validRoles = [
      "ADMIN",
      "CUSTOMER",
    ];

    if (!validRoles.includes(role)) {
      res.status(400);
      throw new Error(
        "Role must be ADMIN or CUSTOMER."
      );
    }

    const user = await createNewUser({
      fullName: fullName.trim(),
      email: email
        .trim()
        .toLowerCase(),
      phone: phone?.trim() || null,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message:
        "User created successfully.",
      user,
    });
  }
);

export const updateStatus = asyncHandler(
  async (req, res) => {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      res.status(400);
      throw new Error(
        "isActive must be a boolean value."
      );
    }

    if (req.user.id === req.params.id) {
      res.status(400);
      throw new Error(
        "You cannot change the status of your own account."
      );
    }

    const existingUser =
      await getUserById(req.params.id);

    if (!existingUser) {
      res.status(404);
      throw new Error(
        "User not found."
      );
    }

    const user = await updateUserStatus(
      req.params.id,
      isActive
    );

    res.status(200).json({
      success: true,
      message: `User ${
        isActive
          ? "activated"
          : "deactivated"
      } successfully.`,
      user,
    });
  }
);