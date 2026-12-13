import express from "express";
import {
  handleOwnerResponse,
  handleNomineeResponse,
} from "../controllers/verificationController.js";

const router = express.Router();

// Public response endpoints for email URL confirm clicks
router.post("/respond/owner", handleOwnerResponse);
router.post("/respond/nominee", handleNomineeResponse);

export default router;
