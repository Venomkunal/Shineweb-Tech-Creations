
import { Router } from "express";
import {
  getEnquiries,
  getEnquiryStats,
  createEnquiry,
  updateEnquiry,
  deleteEnquiry,
} from "../../controllers/admin/adminEnquiry.controller";

const router = Router();

// Mount this router behind requireAuth and requireAdmin.
router.get("/stats", getEnquiryStats);
router.get("/", getEnquiries);
router.post("/", createEnquiry);
router.patch("/:id", updateEnquiry);
router.delete("/:id", deleteEnquiry);

export default router;
