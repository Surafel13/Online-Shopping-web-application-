import mongoose, { Schema, type Document } from "mongoose";

export interface IActivityLog extends Document {
  actorId?: mongoose.Types.ObjectId | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  targetId?: string;
  targetType?: string;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  status: "success" | "failure";
  createdAt: Date;
  updatedAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actorEmail: {
      type: String,
      required: true,
      default: "system",
    },
    actorRole: {
      type: String,
      required: true,
      default: "system",
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    module: {
      type: String,
      required: true,
      index: true,
    },
    targetId: {
      type: String,
    },
    targetType: {
      type: String,
    },
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
    },
    status: {
      type: String,
      enum: ["success", "failure"],
      default: "success",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

activityLogSchema.index({ createdAt: -1 });

const ActivityLog = mongoose.model<IActivityLog>("ActivityLog", activityLogSchema);
export default ActivityLog;
