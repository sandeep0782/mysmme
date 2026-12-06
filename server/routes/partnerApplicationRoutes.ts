import { Router } from "express";

import {
  createPartnerApplication,
  getAdminPartnerApplications,
} from "../controllers/partnerApplicationController";

import { authenticateUser } from "../middleware/authMiddleware";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

// PUBLIC
router.post("/", createPartnerApplication);

// ADMIN ONLY
router.get(
  "/admin",
  authenticateUser,
  requireAdmin,
  getAdminPartnerApplications,
);

export default router;
