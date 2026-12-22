
import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  createIndustry,
  getIndustries,
  getIndustryById,
  updateIndustry,
  deleteIndustry,
} from "../controllers/industryController";

// Import your existing admin authentication middleware.
// Example: import { protect, adminOnly } from "../middleware/authMiddleware";

const router = Router();

// Public read endpoint
router.get("/", getIndustries);

// Protect all write operations with your actual admin middleware.
router.post("/", requireAuth, requireAdmin, createIndustry);
router.get("/:id", getIndustryById);
router.put("/:id", requireAuth, requireAdmin, updateIndustry);
router.delete("/:id", requireAuth, requireAdmin, deleteIndustry);

export default router;
