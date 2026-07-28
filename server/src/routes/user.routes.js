import express from "express";

import {
  createUser,
  getAll,
  getOne,
  updateStatus,
} from "../controllers/user.controller.js";

import {
  authenticate,
  isAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(isAdmin);

router.get("/", getAll);
router.post("/", createUser);
router.get("/:id", getOne);
router.put("/:id/status", updateStatus);

export default router;