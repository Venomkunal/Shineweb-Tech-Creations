
import type { Request, Response } from "express";
import Enquiry from "../models/Enquiry";

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function createPublicEnquiry(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const name = cleanString(req.body?.name);
    const email = cleanString(req.body?.email).toLowerCase();
    const phone = cleanString(req.body?.phone);
    const company = cleanString(req.body?.company);
    const service = cleanString(req.body?.service);
    const subject = cleanString(req.body?.subject);
    const message = cleanString(req.body?.message);
    const budget = cleanString(req.body?.budget);

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 100 characters.",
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

    if (phone.length > 30 || (phone && !/^[+0-9().\s-]{7,30}$/.test(phone))) {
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
        message: "Message must contain between 10 and 5000 characters.",
      });
      return;
    }

    if (company.length > 150 || subject.length > 200 || budget.length > 80) {
      res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
      return;
    }

    const enquiry = await Enquiry.create({
      name,
      email,
      phone,
      company,
      service,
      subject,
      message,
      budget,
      source: "contact",
      status: "new",
    });

    res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      data: {
        id: enquiry._id,
        reference: `ENQ-${String(enquiry._id).slice(-8).toUpperCase()}`,
      },
    });
  } catch (error) {
    console.error("[PUBLIC CREATE ENQUIRY]", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry. Please try again.",
    });
  }
}
