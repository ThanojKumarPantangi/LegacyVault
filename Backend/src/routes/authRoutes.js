import express from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  refresh,
  logout,
  getMe,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  sendPulse,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";

// Specific rate limiter for authentication/security endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 25, // limit each IP to 25 requests per 15 minutes
  message: {
    success: false,
    message: "Too many security or auth requests from this IP, please try again later.",
    errorCode: "TOO_MANY_REQUESTS",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for manual pulse signal: 5 requests per 12 hours per user
const pulseLimiter = rateLimit({
  windowMs: 12 * 60 * 60 * 1000, // 12 hours
  max: 5,
  keyGenerator: (req) => req.user._id.toString(),
  validate: { keyGeneratorIpFallback: false },
  message: {
    success: false,
    message: "Too many pulse signals sent. You can send up to 5 pulse signals every 12 hours.",
    errorCode: "PULSE_RATE_LIMIT_EXCEEDED",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = express.Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", authLimiter, refresh);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);
router.post("/pulse", authenticate, pulseLimiter, sendPulse);
router.put("/profile", authenticate, updateProfile);
router.put("/change-password", authenticate, authLimiter, changePassword);

// Public verification and reset endpoints
router.get("/verify-email", verifyEmail);
router.post("/resend-verification", authLimiter, resendVerificationEmail);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

export default router;
