
import { Router, type Request, type Response } from "express";
import mongoose, { type Model } from "mongoose";

import { requireAuth, requireAdmin } from "../middleware/auth";

import Product from "../models/Product";
import Service from "../models/Service";
import Project from "../models/Project";
import Solution from "../models/Solution";
import Blog from "../models/Blog";
import Industry from "../models/Industry";
import Offer from "../models/Offer";
import Partner from "../models/Partner";
import Testimonial from "../models/Testimonial";
import Enquiry from "../models/Enquiry";

const router = Router();

/* =====================================================
   CONTENT MODELS
===================================================== */

const contentModels: Record<string, Model<any>> = {
  products: Product,
  services: Service,
  projects: Project,
  solutions: Solution,
  blogs: Blog,
  industries: Industry,
  offers: Offer,
  partners: Partner,
  testimonials: Testimonial,
};

/* =====================================================
   CONSTANTS
===================================================== */

const reserved = new Set([
  "_id",
  "__v",
  "id",
  "createdAt",
  "updatedAt",
]);

const enquiryStatuses = [
  "new",
  "contacted",
  "qualified",
  "won",
  "lost",
] as const;

const safeError = (error: unknown): string => {
  return error instanceof Error ? error.message : "Request failed";
};

/* =====================================================
   RESOURCE RESOLVER
===================================================== */

function getContentModel(
  resource: string | string[] | undefined
): Model<any> | undefined {
  const key = Array.isArray(resource) ? resource[0] : resource;

  if (!key || typeof key !== "string") {
    return undefined;
  }

  return contentModels[key];
}

/* =====================================================
   HELPERS
===================================================== */

function isValidId(id: string | string[] | undefined): boolean {
  return typeof id === "string" && mongoose.isValidObjectId(id);
}

function getPagination(req: Request, defaultLimit: number) {
  const pageValue = Number(req.query.page);
  const limitValue = Number(req.query.limit);

  const page = Number.isFinite(pageValue)
    ? Math.max(1, Math.floor(pageValue))
    : 1;

  const limit = Number.isFinite(limitValue)
    ? Math.min(100, Math.max(1, Math.floor(limitValue)))
    : defaultLimit;

  return { page, limit };
}

function sanitizePayload(
  body: unknown,
  allowedFields: string[]
): Record<string, unknown> {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(body).filter(
      ([key]) =>
        allowedFields.includes(key) &&
        !reserved.has(key) &&
        !key.startsWith("$") &&
        !key.includes(".")
    )
  );
}

function getAllowedFields(Model: Model<any>): string[] {
  return Object.keys(Model.schema.paths).filter(
    (key) =>
      !reserved.has(key) &&
      !key.startsWith("_") &&
      !key.includes(".")
  );
}

/* =====================================================
   AUTHENTICATION
   All routes require administrator access
===================================================== */

router.use(requireAuth, requireAdmin);

/* =====================================================
   DASHBOARD OVERVIEW
   GET /api/admin/overview
===================================================== */

router.get(
  "/overview",
  async (_req: Request, res: Response) => {
    try {
      const [
        enquiries,
        newEnquiries,
        products,
        services,
        projects,
        solutions,
        blogs,
        industries,
        offers,
        partners,
        testimonials,
      ] = await Promise.all([
        Enquiry.countDocuments(),
        Enquiry.countDocuments({ status: "new" }),
        Product.countDocuments(),
        Service.countDocuments(),
        Project.countDocuments(),
        Solution.countDocuments(),
        Blog.countDocuments(),
        Industry.countDocuments(),
        Offer.countDocuments(),
        Partner.countDocuments(),
        Testimonial.countDocuments(),
      ]);

      const recentEnquiries = await Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .lean();

      return res.json({
        success: true,
        data: {
          counts: {
            enquiries,
            newEnquiries,
            products,
            services,
            projects,
            solutions,
            blogs,
            industries,
            offers,
            partners,
            testimonials,
          },
          recentEnquiries,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   ENQUIRIES - READ ALL
   GET /api/admin/enquiries
===================================================== */

router.get(
  "/enquiries",
  async (req: Request, res: Response) => {
    try {
      const { page, limit } = getPagination(req, 50);

      const status =
        typeof req.query.status === "string"
          ? req.query.status
          : "";

      const filter: Record<string, unknown> = {};

      if (
        enquiryStatuses.includes(
          status as (typeof enquiryStatuses)[number]
        )
      ) {
        filter.status = status;
      }

      const [items, total] = await Promise.all([
        Enquiry.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Enquiry.countDocuments(filter),
      ]);

      return res.json({
        success: true,
        data: items,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   ENQUIRIES - CREATE
   POST /api/admin/enquiries
===================================================== */

router.post(
  "/enquiries",
  async (req: Request, res: Response) => {
    try {
      const {
        name,
        email,
        phone,
        company,
        service,
        subject,
        message,
        budget,
        timeline,
        source,
        status,
        adminNotes,
      } = req.body || {};

      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        typeof email !== "string" ||
        !/^\S+@\S+\.\S+$/.test(email.trim()) ||
        typeof message !== "string" ||
        message.trim().length < 10
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Name, valid email and a message of at least 10 characters are required.",
        });
      }

      if (
        status !== undefined &&
        !enquiryStatuses.includes(
          status as (typeof enquiryStatuses)[number]
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry status.",
        });
      }

      const item = await Enquiry.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone,
        company,
        service,
        subject,
        message: message.trim(),
        budget,
        timeline,
        source,
        status: status || "new",
        adminNotes,
      });

      return res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   ENQUIRIES - UPDATE
   PATCH /api/admin/enquiries/:id
===================================================== */

router.patch(
  "/enquiries/:id",
  async (req: Request, res: Response) => {
    try {
      const id = req.params.id;

      if (!isValidId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry ID",
        });
      }

      const allowed = [
        "name",
        "email",
        "phone",
        "company",
        "service",
        "subject",
        "message",
        "budget",
        "timeline",
        "source",
        "status",
        "adminNotes",
      ];

      const payload = sanitizePayload(req.body, allowed);

      if (!Object.keys(payload).length) {
        return res.status(400).json({
          success: false,
          message: "No editable fields provided",
        });
      }

      if (
        payload.status !== undefined &&
        !enquiryStatuses.includes(
          payload.status as (typeof enquiryStatuses)[number]
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry status",
        });
      }

      // Corrected TS2345: validate using a local string.
      if (typeof payload.email === "string") {
        const email = payload.email.trim().toLowerCase();

        if (!/^\S+@\S+\.\S+$/.test(email)) {
          return res.status(400).json({
            success: false,
            message: "Invalid email address",
          });
        }

        payload.email = email;
      }

      if (
        typeof payload.name === "string" &&
        payload.name.trim().length < 2
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must contain at least 2 characters",
        });
      }

      if (
        typeof payload.message === "string" &&
        payload.message.trim().length < 10
      ) {
        return res.status(400).json({
          success: false,
          message: "Message must contain at least 10 characters",
        });
      }

      const item = await Enquiry.findByIdAndUpdate(
        id,
        { $set: payload },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Enquiry not found",
        });
      }

      return res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   ENQUIRIES - DELETE
   DELETE /api/admin/enquiries/:id
===================================================== */

router.delete(
  "/enquiries/:id",
  async (req: Request, res: Response) => {
    try {
      const id = req.params.id;

      if (!isValidId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry ID",
        });
      }

      const item = await Enquiry.findByIdAndDelete(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Enquiry not found",
        });
      }

      return res.json({
        success: true,
        message: "Enquiry deleted successfully",
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   CONTENT - READ ALL
   GET /api/admin/content/:resource
===================================================== */

router.get(
  "/content/:resource",
  async (req: Request, res: Response) => {
    try {
      const Model = getContentModel(req.params.resource);

      if (!Model) {
        return res.status(404).json({
          success: false,
          message: "Unknown content module",
        });
      }

      const { page, limit } = getPagination(req, 25);

      const search =
        typeof req.query.search === "string"
          ? req.query.search.trim().slice(0, 100)
          : "";

      const filter: Record<string, unknown> = {};

      if (search) {
        const fields = Object.entries(Model.schema.paths)
          .filter(
            ([key, path]) =>
              !key.includes(".") &&
              (path as any).instance === "String"
          )
          .map(([key]) => key);

        if (fields.length) {
          const escapedSearch = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
          );

          filter.$or = fields.map((field) => ({
            [field]: {
              $regex: escapedSearch,
              $options: "i",
            },
          }));
        }
      }

      const [items, total] = await Promise.all([
        Model.find(filter)
          .sort({ updatedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Model.countDocuments(filter),
      ]);

      return res.json({
        success: true,
        data: items,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   CONTENT - CREATE
   POST /api/admin/content/:resource
===================================================== */

router.post(
  "/content/:resource",
  async (req: Request, res: Response) => {
    try {
      const Model = getContentModel(req.params.resource);

      if (!Model) {
        return res.status(404).json({
          success: false,
          message: "Unknown content module",
        });
      }

      const allowed = getAllowedFields(Model);
      const payload = sanitizePayload(req.body, allowed);

      if (!Object.keys(payload).length) {
        return res.status(400).json({
          success: false,
          message: "No valid content fields provided",
        });
      }

      const item = await Model.create(payload);

      return res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   CONTENT - READ SINGLE
   GET /api/admin/content/:resource/:id
===================================================== */

router.get(
  "/content/:resource/:id",
  async (req: Request, res: Response) => {
    try {
      const Model = getContentModel(req.params.resource);

      if (!Model) {
        return res.status(404).json({
          success: false,
          message: "Unknown content module",
        });
      }

      const id = req.params.id;

      if (!isValidId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const item = await Model.findById(id).lean();

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      return res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   CONTENT - UPDATE
   PATCH /api/admin/content/:resource/:id
===================================================== */

router.patch(
  "/content/:resource/:id",
  async (req: Request, res: Response) => {
    try {
      const Model = getContentModel(req.params.resource);

      if (!Model) {
        return res.status(404).json({
          success: false,
          message: "Unknown content module",
        });
      }

      const id = req.params.id;

      if (!isValidId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const allowed = getAllowedFields(Model);
      const payload = sanitizePayload(req.body, allowed);

      if (!Object.keys(payload).length) {
        return res.status(400).json({
          success: false,
          message: "No editable fields provided",
        });
      }

      const item = await Model.findByIdAndUpdate(
        id,
        { $set: payload },
        {
          new: true,
          runValidators: true,
          context: "query",
        }
      );

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      return res.json({
        success: true,
        data: item,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   CONTENT - DELETE
   DELETE /api/admin/content/:resource/:id
===================================================== */

router.delete(
  "/content/:resource/:id",
  async (req: Request, res: Response) => {
    try {
      const Model = getContentModel(req.params.resource);

      if (!Model) {
        return res.status(404).json({
          success: false,
          message: "Unknown content module",
        });
      }

      const id = req.params.id;

      if (!isValidId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const item = await Model.findByIdAndDelete(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      return res.json({
        success: true,
        message: "Record deleted successfully",
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: safeError(error),
      });
    }
  }
);

/* =====================================================
   EXPORT
===================================================== */

export default router;
