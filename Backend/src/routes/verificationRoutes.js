import express from "express";
import rateLimit from "express-rate-limit";
import {
  handleOwnerResponse,
  handleNomineeResponse,
  getReleasedInheritance,
  downloadReleasedAssetFile,
  resendReleaseLink,
} from "../controllers/verificationController.js";

const releaseResendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    message: "Too many recovery requests from this IP. Please try again later.",
    errorCode: "TOO_MANY_REQUESTS",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = express.Router();

// Public response & token-gated release endpoints for email links
router.post("/respond/owner", handleOwnerResponse);
router.post("/respond/nominee", handleNomineeResponse);
router.get("/released", getReleasedInheritance);
router.get("/released/:assetId/file", downloadReleasedAssetFile);
router.post("/released/resend", releaseResendLimiter, resendReleaseLink);

export default router;
