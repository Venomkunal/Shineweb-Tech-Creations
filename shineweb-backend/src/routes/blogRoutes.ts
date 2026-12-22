
import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  getPublishedBlogs,
  getPublishedBlogBySlug,
  getFeaturedBlog,
  getBlogCategories,
  getAllBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController";

// import { authenticate } from "../middleware/authenticate";
// import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

// Public routes — keep specific paths before /:slug.
router.get("/featured", getFeaturedBlog);
router.get("/categories", getBlogCategories);
router.get("/", getPublishedBlogs);
router.get("/:slug", getPublishedBlogBySlug);

// Admin routes.
router.get(
  "/admin/all",
  requireAuth, requireAdmin,
  getAllBlogs
);

router.post(
  "/",
  requireAuth, requireAdmin,
  createBlog
);

router.patch(
  "/:id",
  requireAuth, requireAdmin,
  updateBlog
);

router.delete(
  "/:id",
  requireAuth, requireAdmin,
  deleteBlog
);

export default router;
