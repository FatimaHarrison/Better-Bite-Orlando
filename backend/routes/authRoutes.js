import express from "express";
import { rateLimit } from "express-rate-limit";
import requireAuth from "../middleware/authMiddleware.js";

import {
  registerUser,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  updateProfile,
  changePassword,
  saveNotificationPreferences,
} from "../controllers/authController.js";

const router = express.Router();

// Limit password change attempts per authenticated user
const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `password-change:${req.userId}`,
  message: {
    error: "Too many password change attempts",
    message: "Please try again in 15 minutes.",
  },
});

// Public authentication endpoints
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/forgot-password", forgotPassword);
router.post("/password-reset", resetPassword);

// Retrieve the authenticated user's profile
router.get("/profile", getCurrentUser);

// Protected account management endpoints
router.patch("/profile", requireAuth, updateProfile);

router.patch("/notifications", requireAuth, saveNotificationPreferences);

router.patch("/password", requireAuth, passwordChangeLimiter, changePassword);

export default router;
