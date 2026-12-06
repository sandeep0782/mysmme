import { Request, Response } from "express";
import PartnerApplication from "../models/PartnerApplication";

const allowedTypes = new Set([
  "creator",
  "technology",
  "strategic",
  "seller-growth",
  "marketing",
  "logistics",
  "other",
]);

export const createPartnerApplication = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      fullName,
      company,
      email,
      mobile,
      website,
      partnershipType,
      message,
      agreed,
    } = req.body ?? {};

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof mobile !== "string" ||
      typeof partnershipType !== "string" ||
      typeof message !== "string" ||
      agreed !== true
    ) {
      res.status(400).json({ message: "Invalid or missing required fields." });
      return;
    }

    const name = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const phone = mobile.trim();
    const proposal = message.trim();

    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedEmail.length > 254 ||
      !/^[6-9]\d{9}$/.test(phone) ||
      !allowedTypes.has(partnershipType) ||
      proposal.length < 20 ||
      proposal.length > 3000
    ) {
      res
        .status(400)
        .json({ message: "Please check your application details." });
      return;
    }

    for (const field of [company, website]) {
      if (field !== undefined && typeof field !== "string") {
        res.status(400).json({ message: "Invalid optional field." });
        return;
      }
    }

    if ((company?.length ?? 0) > 150 || (website?.length ?? 0) > 300) {
      res.status(400).json({ message: "Field exceeds allowed length." });
      return;
    }

    if (website?.trim()) {
      try {
        const url = new URL(website.trim());
        if (!["https:", "http:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        res.status(400).json({ message: "Enter a valid website URL." });
        return;
      }
    }

    const application = await PartnerApplication.create({
      fullName: name,
      company: company?.trim(),
      email: normalizedEmail,
      mobile: phone,
      website: website?.trim(),
      partnershipType,
      message: proposal,
    });

    res.status(201).json({
      success: true,
      message: "Your partnership application has been received.",
      applicationId: application._id,
    });
  } catch (error) {
    console.error("Partner application error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to submit application. Please try again.",
    });
  }
};


/* ============================================================
   ADMIN - GET PARTNER APPLICATIONS
   GET /api/partner-applications/admin
============================================================ */

export const getAdminPartnerApplications = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const page = Math.max(
      Number.parseInt(String(req.query.page ?? "1"), 10) || 1,
      1,
    );

    const limit = Math.min(
      Math.max(
        Number.parseInt(String(req.query.limit ?? "20"), 10) || 20,
        1,
      ),
      100,
    );

    const search = String(req.query.search ?? "").trim().slice(0, 100);
    const status = String(req.query.status ?? "");

    const allowedStatuses = [
      "new",
      "reviewing",
      "approved",
      "rejected",
    ];

    const filter: Record<string, unknown> = {};

    if (allowedStatuses.includes(status)) {
      filter.status = status;
    }

    if (search) {
      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );

      filter.$or = [
        { fullName: { $regex: escaped, $options: "i" } },
        { company: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { mobile: { $regex: escaped, $options: "i" } },
      ];
    }

    const [applications, total, counts] = await Promise.all([
      PartnerApplication.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      PartnerApplication.countDocuments(filter),

      PartnerApplication.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const summary = {
      total: 0,
      new: 0,
      reviewing: 0,
      approved: 0,
      rejected: 0,
    };

    for (const item of counts) {
      if (
        item._id === "new" ||
        item._id === "reviewing" ||
        item._id === "approved" ||
        item._id === "rejected"
      ) {
        summary[item._id as keyof typeof summary] = item.count;
      }

      summary.total += item.count;
    }

    res.status(200).json({
      success: true,
      message: "Partner applications fetched successfully.",
      data: {
        applications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        summary,
      },
    });
  } catch (error) {
    console.error("Get partner applications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch partner applications.",
    });
  }
};