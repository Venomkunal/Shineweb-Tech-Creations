
import { Router } from "express";

import adminOverviewRoutes from "./admin/adminOverview.routes";
import adminEnquiryRoutes from "./admin/adminEnquiry.routes";
import adminContentRoutes from "./admin/adminContent.routes";

const router = Router();

router.use("/overview", adminOverviewRoutes);
router.use("/enquiries", adminEnquiryRoutes);
router.use("/content", adminContentRoutes);

export default router;
