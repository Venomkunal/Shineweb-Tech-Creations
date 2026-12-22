
import { Router } from "express";

import {
  getContent,
  createContent,
  getContentById,
  updateContent,
  deleteContent,
} from "../../controllers/admin/adminContent.controller";

import { requireAuth, requireAdmin } from "../../middleware/auth";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/:resource", getContent);
router.post("/:resource", createContent);

router.get("/:resource/:id", getContentById);
router.patch("/:resource/:id", updateContent);
router.delete("/:resource/:id", deleteContent);

export default router;
