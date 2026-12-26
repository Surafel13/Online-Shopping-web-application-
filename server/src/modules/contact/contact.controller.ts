import type { Request, Response, NextFunction } from "express";
import { ContactMessage, type ContactCategory, type ContactStatus } from "./contact.model.js";
import { AppError } from "../../utils/appError.utils.js";
import {
  sendContactAdminNotificationEmail,
  sendContactReplyEmail,
} from "../../utils/mail.utils.js";

const VALID_CATEGORIES: ContactCategory[] = [
  "general",
  "order_inquiry",
  "returns_refunds",
  "product_question",
  "partnership",
  "feedback",
  "other",
];

const VALID_STATUSES: ContactStatus[] = [
  "new",
  "in_progress",
  "resolved",
  "archived",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitContactMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, subject, category, message, website } = req.body ?? {};

    // Honeypot spam check: silently succeed if bot fills hidden field
    if (typeof website === "string" && website.trim().length > 0) {
      return res.status(201).json({
        success: true,
        message: "Thank you for reaching out! We have received your message.",
      });
    }

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanSubject = typeof subject === "string" ? subject.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    const cleanCategory: ContactCategory = VALID_CATEGORIES.includes(category)
      ? category
      : "general";

    if (!cleanName || cleanName.length < 2) {
      return next(new AppError("Please provide your name (at least 2 characters).", 400));
    }
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return next(new AppError("Please provide a valid email address.", 400));
    }
    if (!cleanSubject || cleanSubject.length < 3) {
      return next(new AppError("Please provide a subject (at least 3 characters).", 400));
    }
    if (!cleanMessage || cleanMessage.length < 10) {
      return next(new AppError("Please enter a message (at least 10 characters).", 400));
    }

    const userId = (req as Request & { user?: { _id?: string; id?: string } }).user?._id
      || (req as Request & { user?: { _id?: string; id?: string } }).user?.id;

    if (!userId) {
      return next(new AppError("Authentication required to submit a message.", 401));
    }

    const created = await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      category: cleanCategory,
      message: cleanMessage,
      userId,
      ...(req.ip ? { ipAddress: req.ip } : {}),
    });

    // Notify admins via email (non-blocking for user response)
    sendContactAdminNotificationEmail({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      category: cleanCategory,
      message: cleanMessage,
    }).catch((err) => {
      console.warn("Failed to send contact admin notification email:", err?.message || err);
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for reaching out! Our team will get back to you shortly.",
      data: {
        id: created._id,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminContactMessages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status : "";
    const category = typeof req.query.category === "string" ? req.query.category : "";

    const filter: Record<string, unknown> = {};

    if (status && VALID_STATUSES.includes(status as ContactStatus)) {
      filter.status = status;
    }

    if (category && VALID_CATEGORIES.includes(category as ContactCategory)) {
      filter.category = category;
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { subject: regex },
        { message: regex },
      ];
    }

    const [messages, total, counts] = await Promise.all([
      ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ContactMessage.countDocuments(filter),
      ContactMessage.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const statusCounts: Record<string, number> = {
      new: 0,
      in_progress: 0,
      resolved: 0,
      archived: 0,
    };
    for (const c of counts) {
      if (c._id) statusCounts[c._id] = c.count;
    }

    return res.json({
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
      statusCounts,
    });
  } catch (error) {
    next(error);
  }
};

export const updateContactMessageStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!VALID_STATUSES.includes(status)) {
      return next(new AppError("Invalid status value.", 400));
    }

    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).lean();

    if (!updated) {
      return next(new AppError("Contact message not found.", 404));
    }

    return res.json({
      success: true,
      message: "Status updated successfully.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const replyToContactMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { reply } = req.body ?? {};
    const cleanReply = typeof reply === "string" ? reply.trim() : "";

    if (!cleanReply || cleanReply.length < 3) {
      return next(new AppError("Please enter a valid reply message.", 400));
    }

    const messageDoc = await ContactMessage.findById(id);
    if (!messageDoc) {
      return next(new AppError("Contact message not found.", 404));
    }

    const adminId = (req as Request & { user?: { _id?: string; id?: string } }).user?._id
      || (req as Request & { user?: { _id?: string; id?: string } }).user?.id;

    await sendContactReplyEmail({
      to: messageDoc.email,
      name: messageDoc.name,
      originalSubject: messageDoc.subject,
      replyMessage: cleanReply,
    });

    messageDoc.adminReply = cleanReply;
    messageDoc.repliedAt = new Date();
    if (adminId) {
      messageDoc.repliedBy = adminId as never;
    }
    if (messageDoc.status === "new" || messageDoc.status === "in_progress") {
      messageDoc.status = "resolved";
    }

    await messageDoc.save();

    return res.json({
      success: true,
      message: "Reply emailed to customer and saved.",
      data: messageDoc,
    });
  } catch (error) {
    next(error);
  }
};
