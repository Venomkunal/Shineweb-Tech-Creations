import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";

import {
  getSolutions,
  getSolutionById,
  createSolution,
  updateSolution,
  deleteSolution,
  getSolutionBySlug,
} from "../controllers/solutionController";

const router = Router();

// GET all active solutions
router.get("/", getSolutions);

// GET one active solution
router.get("/id/:id", getSolutionById);

// GET solution by slug
router.get("/:slug", getSolutionBySlug);

// CREATE solution
router.post("/", requireAuth, requireAdmin, createSolution);

// UPDATE solution
router.put("/:id", requireAuth, requireAdmin, updateSolution);

// DELETE solution
router.delete("/:id", requireAuth, requireAdmin, deleteSolution);

export default router;