import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Generates a short-lived JSON Web Token for the user.
 * @param {object} user - User object containing _id and role
 * @returns {string} JWT access token
 */
export const generateToken = (user) => {
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environmental variables");
  }
  return jwt.sign(
    { userId: user._id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

/**
 * Generates an opaque refresh token, its SHA-256 hash, and 7-day expiry.
 */
export const generateRefreshToken = () => {
  const rawToken = crypto.randomBytes(40).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return { rawToken, tokenHash, expiresAt };
};
