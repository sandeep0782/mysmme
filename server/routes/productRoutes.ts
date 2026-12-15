import express from "express";
import multer from "multer";
import * as productController from "../controllers/productController";
import { authenticateUser } from "../middleware/authMiddleware";
import { multerMiddleware } from "../config/cloudnaryConfig";
import { getNewArrivals } from "../controllers/productController";
import { getFeaturedProducts } from "../controllers/productController";
const router = express.Router();

// Public Routes
router.get("/", productController.getAllProducts);

router.get("/new-arrivals", getNewArrivals);

router.get("/featured", getFeaturedProducts);

router.get("/slug/:slug", productController.getProductBySlug);

// Private Routes

router.get("/:id", authenticateUser, productController.getProductById);
router.put(
  "/:id",
  authenticateUser,
  multerMiddleware,
  productController.updateProduct,
);
router.post(
  "/",
  authenticateUser,
  multerMiddleware,
  productController.createProduct,
);
router.delete(
  "/seller/:productId",
  authenticateUser,
  productController.deleteProduct,
);
router.get(
  "/seller/:sellerId",
  authenticateUser,
  productController.getProductsBySeller,
);

export default router;
