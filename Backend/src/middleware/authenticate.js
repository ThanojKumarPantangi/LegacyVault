import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

/**
 * Middleware to authenticate requests via JWT.
 */
export const authenticate = async (req, res, next) => {
  try {
    let token = "";

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      const err = new Error("Not authenticated. Token is missing.");
      err.statusCode = 401;
      err.errorCode = "NOT_AUTHENTICATED";
      return next(err);
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (tokenErr) {
      const err = new Error("Not authenticated. Token is invalid or expired.");
      err.statusCode = 401;
      err.errorCode = "INVALID_TOKEN";
      return next(err);
    }

    // Fetch minimal user fields without Mongoose document hydration
    const user = await User.findById(decoded.userId)
      .select("_id role email lastActiveAt")
      .lean();
    if (!user) {
      const err = new Error("User associated with this token no longer exists.");
      err.statusCode = 401;
      err.errorCode = "USER_NOT_FOUND";
      return next(err);
    }

    // Update lastActiveAt at most once every 12 hours (non-blocking)
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    if (!user.lastActiveAt || new Date(user.lastActiveAt) < twelveHoursAgo) {
      const now = new Date();
      user.lastActiveAt = now;
      User.updateOne({ _id: user._id }, { $set: { lastActiveAt: now } }).catch((err) => {
        console.error("[AUTH LAST_ACTIVE UPDATE ERROR]:", err.message);
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
