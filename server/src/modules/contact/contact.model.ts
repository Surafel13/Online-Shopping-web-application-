import mongoose, { Document, Schema } from "mongoose";

export type ContactCategory =
  | "general"
  | "order_inquiry"
  | "returns_refunds"
  | "product_question"
  | "partnership"
  | "feedback"
  | "other";

export type ContactStatus = "new" | "in_progress" | "resolved" | "archived";

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  category: ContactCategory;
  message: string;
  status: ContactStatus;
  userId?: mongoose.Types.ObjectId;
  adminReply?: string;
  repliedAt?: Date;
  repliedBy?: mongoose.Types.ObjectId;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: [150, "Email cannot exceed 150 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [200, "Subject cannot exceed 200 characters"],
    },
    category: {
      type: String,
      enum: [
        "general",
        "order_inquiry",
        "returns_refunds",
        "product_question",
        "partnership",
        "feedback",
        "other",
      ],
      default: "general",
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [5000, "Message cannot exceed 5000 characters"],
    },
    status: {
      type: String,
      enum: ["new", "in_progress", "resolved", "archived"],
      default: "new",
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    adminReply: {
      type: String,
      trim: true,
      maxlength: [5000, "Reply cannot exceed 5000 characters"],
    },
    repliedAt: {
      type: Date,
    },
    repliedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ category: 1, createdAt: -1 });
contactMessageSchema.index({ email: 1 });

export const ContactMessage = mongoose.model<IContactMessage>(
  "ContactMessage",
  contactMessageSchema,
);
