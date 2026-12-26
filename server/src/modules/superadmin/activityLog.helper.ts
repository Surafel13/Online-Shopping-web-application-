import type { Request } from "express";
import ActivityLog from "../../database/activityLog.model.js";

interface LogActivityInput {
  req?: Request;
  actorId?: string | null;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  module: string;
  targetId?: string;
  targetType?: string;
  description: string;
  metadata?: Record<string, unknown>;
  status?: "success" | "failure";
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  try {
    const reqUser = input.req?.user as
      | { _id?: unknown; email?: string; role?: string }
      | undefined;

    const actorId =
      input.actorId ?? (reqUser?._id ? String(reqUser._id) : null);
    const actorEmail = input.actorEmail ?? reqUser?.email ?? "system";
    const actorRole = input.actorRole ?? reqUser?.role ?? "system";
    const ipAddress =
      input.req?.ip ||
      (input.req?.headers["x-forwarded-for"] as string | undefined) ||
      undefined;

    await ActivityLog.create({
      actorId,
      actorEmail,
      actorRole,
      action: input.action,
      module: input.module,
      ...(input.targetId !== undefined ? { targetId: input.targetId } : {}),
      ...(input.targetType !== undefined ? { targetType: input.targetType } : {}),
      description: input.description,
      ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      ...(ipAddress !== undefined ? { ipAddress } : {}),
      status: input.status ?? "success",
    });
  } catch (err) {
    // Never let audit logging break the primary operation
    console.error("Failed to write activity log:", err);
  }
}
