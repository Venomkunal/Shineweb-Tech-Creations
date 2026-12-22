
import { Router } from "express";
import { createQuoteRequest } from "../controllers/quote.controller";

const router = Router();

router.post("/", createQuoteRequest);

export default router;
