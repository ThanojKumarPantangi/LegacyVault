import express from "express";
import {
  createPolicy,
  getPolicies,
  updatePolicy,
  deletePolicy,
} from "../controllers/policyController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("USER"));

router.post("/", createPolicy);
router.get("/", getPolicies);
router.put("/:id", updatePolicy);
router.delete("/:id", deletePolicy);

export default router;
