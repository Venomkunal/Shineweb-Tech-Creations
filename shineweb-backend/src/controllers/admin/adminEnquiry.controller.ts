
import type { Request, Response } from "express";
import mongoose from "mongoose";
import Enquiry from "../../models/Enquiry";

const statuses = ["new", "contacted", "qualified", "won", "lost"] as const;
const sources = ["contact", "quotation"] as const;
const priorities = ["low", "normal", "high", "urgent"] as const;

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validStatus(value: unknown): boolean {
  return typeof value === "string" && statuses.includes(value as any);
}

function validSource(value: unknown): boolean {
  return typeof value === "string" && sources.includes(value as any);
}

function validPriority(value: unknown): boolean {
  return typeof value === "string" && priorities.includes(value as any);
}

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildFilter(req: Request): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  const status = str(req.query.status);
  const source = str(req.query.source);
  const priority = str(req.query.priority);
  const search = str(req.query.search);

  if (status && validStatus(status)) filter.status = status;
  if (source && validSource(source)) filter.source = source;
  if (priority && validPriority(priority)) filter.priority = priority;

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
      { company: regex },
      { service: regex },
      { subject: regex },
      { message: regex },
    ];
  }

  return filter;
}

function validId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/admin/enquiries
export async function getEnquiries(req: Request, res: Response) {
  try {
    const filter = buildFilter(req);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Enquiry.countDocuments(filter),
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
    console.error("[ADMIN GET ENQUIRIES]", error);
    res.status(500).json({
      success: false,
      message: "Unable to load enquiries.",
    });
  }
}

// GET /api/admin/enquiries/stats
export async function getEnquiryStats(req: Request, res: Response) {
  try {
    const match = buildFilter(req);

    const [total, grouped, recent] = await Promise.all([
      Enquiry.countDocuments(match),

      Enquiry.aggregate([
        { $match: match },
        {
          $group: {
            _id: { status: "$status", source: "$source" },
            count: { $sum: 1 },
          },
        },
      ]),

      Enquiry.find(match)
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email service source status createdAt")
        .lean(),
    ]);

    const byStatus: Record<string, number> = {};
    const bySource: Record<string, number> = {};

    for (const status of statuses) byStatus[status] = 0;
    for (const source of sources) bySource[source] = 0;

    for (const row of grouped) {
      byStatus[row._id.status] =
        (byStatus[row._id.status] || 0) + row.count;

      bySource[row._id.source] =
        (bySource[row._id.source] || 0) + row.count;
    }

    res.json({
      success: true,
      data: {
        total,
        byStatus,
        bySource,
        recent,
      },
    });
  } catch (error) {
    console.error("[ADMIN ENQUIRY STATS]", error);
    res.status(500).json({
      success: false,
      message: "Unable to load enquiry statistics.",
    });
  }
}

// POST /api/admin/enquiries
export async function createEnquiry(req: Request, res: Response) {
  try {
    const body = req.body || {};

    const name = str(body.name);
    const email = str(body.email).toLowerCase();
    const message = str(body.message);
    const source = str(body.source) || "contact";
    const status = str(body.status) || "new";
    const priority = str(body.priority) || "normal";

    if (name.length < 2 || name.length > 100 || !validEmail(email) ||
        message.length < 10 || message.length > 5000) {
      res.status(400).json({
        success: false,
        message: "Please provide valid customer details and a message.",
      });
      return;
    }

    if (!validSource(source) || !validStatus(status) || !validPriority(priority)) {
      res.status(400).json({
        success: false,
        message: "Invalid source, status or priority.",
      });
      return;
    }

    const item = await Enquiry.create({
      name,
      email,
      phone: str(body.phone),
      company: str(body.company),
      service: str(body.service),
      subject: str(body.subject),
      message,
      budget: str(body.budget),
      timeline: str(body.timeline),
      source,
      status,
      priority,
      adminNotes: str(body.adminNotes),
      followUpAt: body.followUpAt ? new Date(body.followUpAt) : null,
    });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    console.error("[ADMIN CREATE ENQUIRY]", error);
    res.status(500).json({
      success: false,
      message: "Unable to create enquiry.",
    });
  }
}

// PATCH /api/admin/enquiries/:id
export async function updateEnquiry(req: Request, res: Response) {
  try {
    const id = str(req.params.id);

    if (!validId(id)) {
      res.status(400).json({ success: false, message: "Invalid enquiry ID." });
      return;
    }

    const body = req.body || {};
    const allowed = [
      "name", "email", "phone", "company", "service", "subject",
      "message", "budget", "timeline", "adminNotes",
    ];

    const payload: Record<string, unknown> = {};

    for (const key of allowed) {
      if (body[key] !== undefined) payload[key] = body[key];
    }

    if (body.status !== undefined) {
      if (!validStatus(body.status)) {
        res.status(400).json({ success: false, message: "Invalid status." });
        return;
      }
      payload.status = body.status;
    }

    if (body.source !== undefined) {
      if (!validSource(body.source)) {
        res.status(400).json({ success: false, message: "Invalid source." });
        return;
      }
      payload.source = body.source;
    }

    if (body.priority !== undefined) {
      if (!validPriority(body.priority)) {
        res.status(400).json({ success: false, message: "Invalid priority." });
        return;
      }
      payload.priority = body.priority;
    }

    if (payload.email !== undefined) {
      payload.email = str(payload.email).toLowerCase();
      if (!validEmail(payload.email as string)) {
        res.status(400).json({ success: false, message: "Invalid email." });
        return;
      }
    }

    if (payload.name !== undefined) {
      payload.name = str(payload.name);
      if ((payload.name as string).length < 2) {
        res.status(400).json({ success: false, message: "Invalid name." });
        return;
      }
    }

    if (payload.message !== undefined) {
      payload.message = str(payload.message);
      if ((payload.message as string).length < 10) {
        res.status(400).json({ success: false, message: "Message is too short." });
        return;
      }
    }

    if (body.followUpAt !== undefined) {
      const date = body.followUpAt ? new Date(body.followUpAt) : null;
      if (date && Number.isNaN(date.getTime())) {
        res.status(400).json({ success: false, message: "Invalid follow-up date." });
        return;
      }
      payload.followUpAt = date;
    }

    if (!Object.keys(payload).length) {
      res.status(400).json({ success: false, message: "No changes provided." });
      return;
    }

    const item = await Enquiry.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    );

    if (!item) {
      res.status(404).json({ success: false, message: "Enquiry not found." });
      return;
    }

    res.json({ success: true, data: item });
  } catch (error) {
    console.error("[ADMIN UPDATE ENQUIRY]", error);
    res.status(500).json({
      success: false,
      message: "Unable to update enquiry.",
    });
  }
}

// DELETE /api/admin/enquiries/:id
export async function deleteEnquiry(req: Request, res: Response) {
  try {
    const id = str(req.params.id);

    if (!validId(id)) {
      res.status(400).json({ success: false, message: "Invalid enquiry ID." });
      return;
    }

    const item = await Enquiry.findByIdAndDelete(id);

    if (!item) {
      res.status(404).json({ success: false, message: "Enquiry not found." });
      return;
    }

    res.json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    console.error("[ADMIN DELETE ENQUIRY]", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete enquiry.",
    });
  }
}
