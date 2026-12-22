import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";
import Solution from "../models/Solution";
import {
  getActiveSolutions,
  getActiveSolutionBySlug,
  getRelatedSolutions,
} from "../services/solutionService";

/* =====================================================
   GET ALL ACTIVE SOLUTIONS
   GET /api/solutions
===================================================== */

export async function getSolutions(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await getActiveSolutions();

    res.status(200).json({
      success: true,
      message: "Solutions fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/* =====================================================
   GET SINGLE SOLUTION
   GET /api/solutions/:id
===================================================== */

export async function getSolutionById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid solution ID",
      });
      return;
    }

    const solution = await Solution.findOne({
      _id: id,
      active: true,
    }).lean();

    if (!solution) {
      res.status(404).json({
        success: false,
        message: "Solution not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Solution fetched successfully",
      data: solution,
    });
  } catch (error) {
    next(error);
  }
}

/* =====================================================
   CREATE SOLUTION
   POST /api/solutions
===================================================== */

export async function createSolution(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const {
      number,
      title,
      description,
      href,
      icon,
      tags,
      type,
      order,
      active,
    } = req.body;

    // Required fields
    if (
      !title ||
      !description ||
      !href ||
      !icon ||
      !type
    ) {
      res.status(400).json({
        success: false,
        message:
          "title, description, href, icon, and type are required",
      });
      return;
    }

    // Validate category
    if (!["industry", "capability"].includes(type)) {
      res.status(400).json({
        success: false,
        message:
          "type must be either industry or capability",
      });
      return;
    }

    // Validate text fields
    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof href !== "string" ||
      typeof icon !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid solution field types",
      });
      return;
    }

    // Validate optional fields
    if (
      number !== undefined &&
      (typeof number !== "string" ||
        number.trim().length === 0)
    ) {
      res.status(400).json({
        success: false,
        message: "number must be a non-empty string",
      });
      return;
    }

    if (
      order !== undefined &&
      (!Number.isInteger(order) || order < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "order must be a non-negative integer",
      });
      return;
    }

    if (
      active !== undefined &&
      typeof active !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "active must be a boolean",
      });
      return;
    }

    if (
      tags !== undefined &&
      (!Array.isArray(tags) ||
        !tags.every((tag: unknown) => typeof tag === "string"))
    ) {
      res.status(400).json({
        success: false,
        message: "tags must be an array of strings",
      });
      return;
    }

    const solution = await Solution.create({
      number: number?.trim(),
      title: title.trim(),
      description: description.trim(),
      href: href.trim(),
      icon,
      tags: tags ?? [],
      type,
      order: order ?? 0,
      active: active ?? true,
    });

    res.status(201).json({
      success: true,
      message: "Solution created successfully",
      data: solution,
    });
  } catch (error) {
    next(error);
  }
}

/* =====================================================
   UPDATE SOLUTION
   PUT /api/solutions/:id
===================================================== */

export async function updateSolution(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid solution ID",
      });
      return;
    }

    const {
      number,
      title,
      description,
      href,
      icon,
      tags,
      type,
      order,
      active,
    } = req.body;

    // Build an allowlisted update object.
    // Do not pass req.body directly to MongoDB.
    const updateData: Record<string, unknown> = {};

    if (number !== undefined) {
      if (
        typeof number !== "string" ||
        number.trim().length === 0
      ) {
        res.status(400).json({
          success: false,
          message: "number must be a non-empty string",
        });
        return;
      }

      updateData.number = number.trim();
    }

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length === 0
      ) {
        res.status(400).json({
          success: false,
          message: "title must be a non-empty string",
        });
        return;
      }

      updateData.title = title.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length === 0
      ) {
        res.status(400).json({
          success: false,
          message: "description must be a non-empty string",
        });
        return;
      }

      updateData.description = description.trim();
    }

    if (href !== undefined) {
      if (
        typeof href !== "string" ||
        href.trim().length === 0
      ) {
        res.status(400).json({
          success: false,
          message: "href must be a non-empty string",
        });
        return;
      }

      updateData.href = href.trim();
    }

    if (icon !== undefined) {
      if (typeof icon !== "string") {
        res.status(400).json({
          success: false,
          message: "icon must be a string",
        });
        return;
      }

      updateData.icon = icon;
    }

    if (type !== undefined) {
      if (!["industry", "capability"].includes(type)) {
        res.status(400).json({
          success: false,
          message:
            "type must be either industry or capability",
        });
        return;
      }

      updateData.type = type;
    }

    if (order !== undefined) {
      if (
        !Number.isInteger(order) ||
        order < 0
      ) {
        res.status(400).json({
          success: false,
          message: "order must be a non-negative integer",
        });
        return;
      }

      updateData.order = order;
    }

    if (active !== undefined) {
      if (typeof active !== "boolean") {
        res.status(400).json({
          success: false,
          message: "active must be a boolean",
        });
        return;
      }

      updateData.active = active;
    }

    if (tags !== undefined) {
      if (
        !Array.isArray(tags) ||
        !tags.every((tag: unknown) => typeof tag === "string")
      ) {
        res.status(400).json({
          success: false,
          message: "tags must be an array of strings",
        });
        return;
      }

      updateData.tags = tags;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update",
      });
      return;
    }

    const solution = await Solution.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!solution) {
      res.status(404).json({
        success: false,
        message: "Solution not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Solution updated successfully",
      data: solution,
    });
  } catch (error) {
    next(error);
  }
}

/* =====================================================
   DELETE SOLUTION
   DELETE /api/solutions/:id
===================================================== */

export async function deleteSolution(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid solution ID",
      });
      return;
    }

    const solution = await Solution.findByIdAndDelete(id);

    if (!solution) {
      res.status(404).json({
        success: false,
        message: "Solution not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Solution deleted successfully",
      data: {
        _id: solution._id,
      },
    });
  } catch (error) {
    next(error);
  }
}
export async function getSolutionBySlug(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      res.status(400).json({
        success: false,
        message: "Invalid solution slug.",
      });
      return;
    }

    const solution = await getActiveSolutionBySlug(slug);

    if (!solution || Array.isArray(solution)) {
      res.status(404).json({
        success: false,
        message: "Solution not found.",
      });
      return;
    }

    const relatedSolutions = await getRelatedSolutions(
      solution.slug,
      solution.relatedSlugs || []
    );

    res.status(200).json({
      success: true,
      data: {
        ...solution,
        relatedSolutions,
      },
    });
  } catch (error) {
    next(error);
  }
}