
import { Router } from "express";
import { createPublicEnquiry } from "../controllers/enquiry.controller";

const router = Router();

router.post("/", createPublicEnquiry);

export default router;
