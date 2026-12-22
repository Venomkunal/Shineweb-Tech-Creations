import { Router } from "express";

import { getAdminOverview } from "../../controllers/admin/adminOverview.controller";

import { requireAuth, requireAdmin } from "../../middleware/auth";

const router = Router();

router.get("/", requireAuth, requireAdmin, getAdminOverview);

export default router;
