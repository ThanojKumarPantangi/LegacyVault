import express from "express";
import {
  handleOwnerResponse,
  handleNomineeResponse,
  getReleasedInheritance,
  downloadReleasedAssetFile,
} from "../controllers/verificationController.js";

const router = express.Router();

// Public response & token-gated release endpoints for email links
router.post("/respond/owner", handleOwnerResponse);
router.post("/respond/nominee", handleNomineeResponse);
router.get("/released", getReleasedInheritance);
router.get("/released/:assetId/file", downloadReleasedAssetFile);

export default router;
