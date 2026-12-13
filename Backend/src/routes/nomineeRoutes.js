import express from "express";
import {
  addNominee,
  getNominees,
  updateNominee,
  deleteNominee,
  verifyNomineeEmailController,
  resendNomineeVerificationController,
} from "../controllers/nomineeController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

// Public nominee verification endpoint (must be BEFORE auth middlewares)
router.post("/verify-email", verifyNomineeEmailController);

// Protected routes (Asset Owner only)
router.use(authenticate);
router.use(authorize("USER"));

router.post("/", addNominee);
router.get("/", getNominees);
router.put("/:id", updateNominee);
router.delete("/:id", deleteNominee);
router.post("/:id/resend-verification", resendNomineeVerificationController);

export default router;
