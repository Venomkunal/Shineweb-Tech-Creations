
import type { Request, Response } from "express";
import Enquiry from "../models/Enquiry";

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function createQuoteRequest(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const name = cleanString(req.body?.name);
    const email = cleanString(req.body?.email).toLowerCase();
    const phone = cleanString(req.body?.phone);
    const company = cleanString(req.body?.company);
    const service = cleanString(req.body?.service);
    const budget = cleanString(req.body?.budget);
    const timeline = cleanString(req.body?.timeline);

    // Accept both the modal's "details" and the database's "message".
    const message =
      cleanString(req.body?.details) ||
      cleanString(req.body?.message);

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({
        success: false,
        message: "Please enter your full name.",
      });
      return;
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (
      phone.length > 30 ||
      !/^[+0-9().\s-]{7,30}$/.test(phone)
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
      return;
    }

    if (!service || service.length > 120) {
      res.status(400).json({
        success: false,
        message: "Please select a service.",
      });
      return;
    }

    if (message.length < 10 || message.length > 5000) {
      res.status(400).json({
        success: false,
        message: "Project requirements must contain 10 to 5000 characters.",
      });
      return;
    }

    if (
      company.length > 150 ||
      budget.length > 80 ||
      timeline.length > 80
    ) {
      res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
      return;
    }

    const quote = await Enquiry.create({
      name,
      email,
      phone,
      company,
      service,
      budget,
      timeline,
      message,
      source: "quotation",
      status: "new",
    });

    res.status(201).json({
      success: true,
      message: "Your quotation request has been submitted successfully.",
      data: {
        id: quote._id,
        reference: `QUO-${String(quote._id).slice(-8).toUpperCase()}`,
      },
    });
  } catch (error) {
    console.error("[PUBLIC CREATE QUOTE]", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit your quotation request. Please try again.",
    });
  }
}
