
import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  getProducts,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";

const router = Router();

// Specific routes must come before /:id.
router.get("/featured", getFeaturedProducts);
router.get("/slug/:slug", getProductBySlug);

router.get("/", getProducts);
router.post("/", requireAuth, requireAdmin, createProduct);

router.get("/:id", getProductById);
router.put("/:id", requireAuth, requireAdmin, updateProduct);
router.delete("/:id", requireAuth, requireAdmin, deleteProduct);

export default router;
