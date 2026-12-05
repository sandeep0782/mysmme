import { Router } from "express";

import { authenticateUser } from "../middleware/authMiddleware";

import { heroBannerUploadMiddleware } from "../config/cloudnaryConfig";

import * as controller from "../controllers/heroBannerController";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

// Public homepage banners
router.get("/", controller.getPublicBanners);

// Admin: list all banners
router.get(
  "/admin",
  authenticateUser,
  requireAdmin,
  controller.getAdminBanners,
);

// Admin: upload banner
router.post(
  "/",
  authenticateUser,
  requireAdmin,
  heroBannerUploadMiddleware,
  controller.createBanner,
);

// Admin: edit banner
router.put(
  "/:id",
  authenticateUser,
  requireAdmin,
  heroBannerUploadMiddleware,
  controller.updateBanner,
);

// Admin: delete banner
router.delete("/:id", authenticateUser, requireAdmin, controller.deleteBanner);

export default router;
