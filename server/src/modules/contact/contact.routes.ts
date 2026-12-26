import { Router } from "express";
import {
  submitContactMessage,
  getAdminContactMessages,
  updateContactMessageStatus,
  replyToContactMessage,
} from "./contact.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { restrictTo } from "../../middleware/role.middleware.js";
import { contactRateLimiter } from "../../utils/rateLimiter.middlware.js";

const router = Router();

// Protected route (only authenticated users can submit contact messages)
router.post("/", authMiddleware, contactRateLimiter, submitContactMessage);

// Admin routes
router.get(
  "/admin",
  authMiddleware,
  restrictTo("admin", "super_admin"),
  getAdminContactMessages,
);

router.patch(
  "/admin/:id/status",
  authMiddleware,
  restrictTo("admin", "super_admin"),
  updateContactMessageStatus,
);

router.post(
  "/admin/:id/reply",
  authMiddleware,
  restrictTo("admin", "super_admin"),
  replyToContactMessage,
);

export default router;
