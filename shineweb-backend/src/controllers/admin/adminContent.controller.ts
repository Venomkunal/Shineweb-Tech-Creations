
import type { Request, Response } from "express";
import type { Model } from "mongoose";

import Product from "../../models/Product";
import Service from "../../models/Service";
import Project from "../../models/Project";
import Solution from "../../models/Solution";
import Blog from "../../models/Blog";
import Industry from "../../models/Industry";
import Offer from "../../models/Offer";
import Partner from "../../models/Partner";
import Testimonial from "../../models/Testimonial";

import {
  getAllowedFields,
  getPagination,
  isValidId,
  sanitizePayload,
} from "../../utils/admin.helpers";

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

function getContentModel(resource: unknown): Model<any> | undefined {
  if (typeof resource !== "string") {
    return undefined;
  }

  return contentModels[resource];
}

// GET /api/admin/content/:resource
export async function getContent(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const Model = getContentModel(req.params.resource);

    if (!Model) {
      res.status(404).json({
        success: false,
        message: "Unknown content module.",
      });
      return;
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
            (path as { instance?: string }).instance === "String"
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

    res.status(200).json({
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
    console.error("[ADMIN GET CONTENT]", error);
    res.status(500).json({
      success: false,
      message: "Unable to load content.",
    });
  }
}

// POST /api/admin/content/:resource
export async function createContent(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const Model = getContentModel(req.params.resource);

    if (!Model) {
      res.status(404).json({
        success: false,
        message: "Unknown content module.",
      });
      return;
    }

    const payload = sanitizePayload(
      req.body,
      getAllowedFields(Model)
    );

    if (!Object.keys(payload).length) {
      res.status(400).json({
        success: false,
        message: "No valid content fields provided.",
      });
      return;
    }

    const item = await Model.create(payload);

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("[ADMIN CREATE CONTENT]", error);
    res.status(400).json({
      success: false,
      message: "Unable to create content.",
    });
  }
}

// GET /api/admin/content/:resource/:id
export async function getContentById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const Model = getContentModel(req.params.resource);

    if (!Model) {
      res.status(404).json({
        success: false,
        message: "Unknown content module.",
      });
      return;
    }

    const id: unknown = req.params.id;

    if (!isValidId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid record ID.",
      });
      return;
    }

    const item = await Model.findById(id).lean();

    if (!item) {
      res.status(404).json({
        success: false,
        message: "Record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("[ADMIN GET CONTENT BY ID]", error);
    res.status(500).json({
      success: false,
      message: "Unable to load content record.",
    });
  }
}

// PATCH /api/admin/content/:resource/:id
export async function updateContent(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const Model = getContentModel(req.params.resource);

    if (!Model) {
      res.status(404).json({
        success: false,
        message: "Unknown content module.",
      });
      return;
    }

    const id: unknown = req.params.id;

    if (!isValidId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid record ID.",
      });
      return;
    }

    const payload = sanitizePayload(
      req.body,
      getAllowedFields(Model)
    );

    if (!Object.keys(payload).length) {
      res.status(400).json({
        success: false,
        message: "No editable fields provided.",
      });
      return;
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
      res.status(404).json({
        success: false,
        message: "Record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("[ADMIN UPDATE CONTENT]", error);
    res.status(400).json({
      success: false,
      message: "Unable to update content.",
    });
  }
}

// DELETE /api/admin/content/:resource/:id
export async function deleteContent(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const Model = getContentModel(req.params.resource);

    if (!Model) {
      res.status(404).json({
        success: false,
        message: "Unknown content module.",
      });
      return;
    }

    const id: unknown = req.params.id;

    if (!isValidId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid record ID.",
      });
      return;
    }

    const item = await Model.findByIdAndDelete(id);

    if (!item) {
      res.status(404).json({
        success: false,
        message: "Record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Record deleted successfully.",
    });
  } catch (error) {
    console.error("[ADMIN DELETE CONTENT]", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete content.",
    });
  }
}
