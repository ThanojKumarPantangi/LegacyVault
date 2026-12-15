import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  try {
    if (!env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in the environment variables.");
    }
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(`[DATABASE] Connected to MongoDB: ${conn.connection.host}`);

    // Drop legacy index username_1 if it exists to avoid duplicate null keys
    try {
      const collections = await mongoose.connection.db.listCollections({ name: "users" }).toArray();
      if (collections.length > 0) {
        await mongoose.connection.db.collection("users").dropIndex("username_1");
        console.log("[DATABASE] Dropped legacy username_1 index from users collection.");
      }
    } catch (indexError) {
      // Index did not exist, safe to ignore
    }

    // Startup migrations for legacy users and nominees
    try {

      // Migration for legacy users
      const { User } = await import("../models/User.js");
      const unmigratedUsersCount = await User.countDocuments({ emailVerified: { $exists: false } });
      if (unmigratedUsersCount > 0) {
        console.log(`[DATABASE MIGRATION] Migrating ${unmigratedUsersCount} legacy users to have emailVerified: true...`);
        await User.updateMany(
          { emailVerified: { $exists: false } },
          { $set: { emailVerified: true, emailVerifiedAt: new Date() } }
        );
      }

      // Migration for legacy nominees
      const { Nominee } = await import("../models/Nominee.js");
      const unmigratedActiveNomineesCount = await Nominee.countDocuments({
        $or: [ { nomineeUserId: { $exists: true, $ne: null } }, { status: "ACTIVE" } ],
        emailVerified: { $exists: false }
      });
      if (unmigratedActiveNomineesCount > 0) {
        console.log(`[DATABASE MIGRATION] Migrating ${unmigratedActiveNomineesCount} active/linked legacy nominees to emailVerified: true...`);
        await Nominee.updateMany(
          {
            $or: [ { nomineeUserId: { $exists: true, $ne: null } }, { status: "ACTIVE" } ],
            emailVerified: { $exists: false }
          },
          { $set: { emailVerified: true, status: "ACTIVE" } }
        );
      }

      const unmigratedPendingNomineesCount = await Nominee.countDocuments({ emailVerified: { $exists: false } });
      if (unmigratedPendingNomineesCount > 0) {
        console.log(`[DATABASE MIGRATION] Migrating ${unmigratedPendingNomineesCount} pending legacy nominees to emailVerified: false...`);
        await Nominee.updateMany(
          { emailVerified: { $exists: false } },
          { $set: { emailVerified: false, status: "PENDING" } }
        );
      }

      console.log("[DATABASE] Completed startup migration for users and nominees.");
    } catch (migError) {
      console.error("[DATABASE MIGRATION ERROR] Failed legacy migration:", migError.message);
    }
  } catch (error) {
    console.error(`[DATABASE] Connection error: ${error.message}`);
    process.exit(1);
  }
};
