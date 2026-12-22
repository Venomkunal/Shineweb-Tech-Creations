import { Router } from "express";
import {
  getActiveOffers,
  getAllOffers,
  createOffer,
  updateOffer,
  deleteOffer,
} from "../controllers/offerController";
import { requireAuth, requireAdmin } from "../middleware/auth";

const router = Router();

// Public homepage API.
router.get("/", getActiveOffers);

// Administrator CRUD API.
router.get("/admin", requireAuth, requireAdmin, getAllOffers);
router.post("/", requireAuth, requireAdmin, createOffer);
router.put("/:id", requireAuth, requireAdmin, updateOffer);
router.delete("/:id", requireAuth, requireAdmin, deleteOffer);

export default router;