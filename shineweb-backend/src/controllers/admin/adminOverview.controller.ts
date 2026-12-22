
import type { Request, Response } from "express";

import Product from "../../models/Product";
import Service from "../../models/Service";
import Project from "../../models/Project";
import Solution from "../../models/Solution";
import Blog from "../../models/Blog";
import Industry from "../../models/Industry";
import Offer from "../../models/Offer";
import Partner from "../../models/Partner";
import Testimonial from "../../models/Testimonial";
import Enquiry from "../../models/Enquiry";

interface TrendItem {
  _id: string;
  total: number;
}

interface StatusItem {
  _id: string;
  total: number;
}

export async function getAdminOverview(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const now = new Date();

    // Seven-day window, including today (UTC).
    const today = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      )
    );

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    // Six-month window, including current month (UTC).
    const currentMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );

    const sixMonthsAgo = new Date(currentMonth);
    sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5);

    const [
      enquiries,
      newEnquiries,
      contactedEnquiries,
      qualifiedEnquiries,
      wonEnquiries,
      lostEnquiries,

      products,
      services,
      projects,
      solutions,
      blogs,
      industries,
      offers,
      partners,
      testimonials,

      recentEnquiries,
      statusAggregation,
      dailyAggregation,
      monthlyAggregation,
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "new" }),
      Enquiry.countDocuments({ status: "contacted" }),
      Enquiry.countDocuments({ status: "qualified" }),
      Enquiry.countDocuments({ status: "won" }),
      Enquiry.countDocuments({ status: "lost" }),

      Product.countDocuments(),
      Service.countDocuments(),
      Project.countDocuments(),
      Solution.countDocuments(),
      Blog.countDocuments(),
      Industry.countDocuments(),
      Offer.countDocuments(),
      Partner.countDocuments(),
      Testimonial.countDocuments(),

      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "name email phone company service subject message status createdAt"
        )
        .lean(),

      Enquiry.aggregate<StatusItem>([
        {
          $group: {
            _id: { $ifNull: ["$status", "new"] },
            total: { $sum: 1 },
          },
        },
      ]),

      Enquiry.aggregate<TrendItem>([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Enquiry.aggregate<TrendItem>([
        {
          $match: {
            createdAt: { $gte: sixMonthsAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
              },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Build daily trend with zero-value dates included.
    const dailyMap = new Map(
      dailyAggregation.map((item) => [item._id, item.total])
    );

    const dailyTrend = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(sevenDaysAgo);
      date.setUTCDate(date.getUTCDate() + index);

      const key = date.toISOString().slice(0, 10);

      return {
        date: key,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "UTC",
        }),
        total: dailyMap.get(key) ?? 0,
      };
    });

    // Build monthly trend with zero-value months included.
    const monthlyMap = new Map(
      monthlyAggregation.map((item) => [item._id, item.total])
    );

    const monthlyTrend = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(sixMonthsAgo);
      date.setUTCMonth(date.getUTCMonth() + index);

      const key = `${date.getUTCFullYear()}-${String(
        date.getUTCMonth() + 1
      ).padStart(2, "0")}`;

      return {
        month: key,
        label: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        }),
        total: monthlyMap.get(key) ?? 0,
      };
    });

    const enquiryStatuses: Record<string, number> = {
      new: 0,
      contacted: 0,
      qualified: 0,
      won: 0,
      lost: 0,
    };

    for (const item of statusAggregation) {
      enquiryStatuses[String(item._id)] = item.total;
    }

    const totalContent =
      products +
      services +
      projects +
      solutions +
      blogs +
      industries +
      offers +
      partners +
      testimonials;

    const conversionRate =
      enquiries > 0
        ? Number(((wonEnquiries / enquiries) * 100).toFixed(1))
        : 0;

    const totalLast7Days = dailyTrend.reduce(
      (sum, item) => sum + item.total,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        generatedAt: now.toISOString(),

        counts: {
          enquiries,
          newEnquiries,
          contactedEnquiries,
          qualifiedEnquiries,
          wonEnquiries,
          lostEnquiries,

          products,
          services,
          projects,
          solutions,
          blogs,
          industries,
          offers,
          partners,
          testimonials,

          totalContent,
        },

        enquiryStatuses,

        analytics: {
          conversionRate,
          totalLast7Days,
          dailyTrend,
          monthlyTrend,
        },

        recentEnquiries,
      },
    });
  } catch (error) {
    console.error("[ADMIN OVERVIEW]", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard overview.",
    });
  }
}
