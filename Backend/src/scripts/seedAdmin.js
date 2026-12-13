import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

const seedAdmin = async () => {
  const name = (process.env.ADMIN_NAME || "Admin").trim();
  const email = (process.env.ADMIN_EMAIL || "admin@gmail.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "admin@123";

  if (!process.env.ADMIN_PASSWORD) {
    console.warn("[SEED] ADMIN_PASSWORD not set in .env; using default development password.");
  }

  try {
    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.role === "ADMIN") {
        console.log(`[SEED] Admin account already exists for ${email}.`);
        return;
      }

      existingUser.role = "ADMIN";
      existingUser.emailVerified = true;
      existingUser.emailVerifiedAt = existingUser.emailVerifiedAt || new Date();
      await existingUser.save();
      console.log(`[SEED] Existing user ${email} promoted to ADMIN.`);
      return;
    }

    await User.create({
      name,
      email,
      password,
      role: "ADMIN",
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });

    console.log(`[SEED] Admin account created successfully for ${email}.`);
  } catch (error) {
    console.error("[SEED] Failed to seed admin account:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
