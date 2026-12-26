import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { SuperAdminService } from "./superadmin.service.js";
import { logActivity } from "./activityLog.helper.js";

const superAdminService = new SuperAdminService();

export const getOverview = asyncHandler(
  async (_req: Request, res: Response) => {
    const data = await superAdminService.getOverview();

    res.status(200).json({
      success: true,
      data,
    });
  },
);

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const data = await superAdminService.listUsers({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search as string | undefined,
    role: req.query.role as string | undefined,
    status: req.query.status as string | undefined,
    sortBy: req.query.sortBy as string | undefined,
    sortOrder: req.query.sortOrder as string | undefined,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const data = await superAdminService.getUserById(String(req.params.id));

  res.status(200).json({
    success: true,
    data,
  });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const actorId = String((req.user as { _id?: unknown })?._id ?? "");
  const updated = await superAdminService.updateUser(
    String(req.params.id),
    req.body,
    actorId,
  );

  await logActivity({
    req,
    action: "USER_UPDATED",
    module: "users",
    targetId: String(req.params.id),
    targetType: "User",
    description: `Updated user ${updated.email}`,
    metadata: { fields: Object.keys(req.body) },
  });

  res.status(200).json({
    success: true,
    data: updated,
  });
});

export const updateUserStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const actorId = String((req.user as { _id?: unknown })?._id ?? "");
    const updated = await superAdminService.updateUserStatus(
      String(req.params.id),
      req.body,
      actorId,
    );

    await logActivity({
      req,
      action: "USER_STATUS_UPDATED",
      module: "users",
      targetId: String(req.params.id),
      targetType: "User",
      description: `Changed status of ${updated.email} to ${updated.status} (active: ${updated.isActive})`,
      metadata: { status: updated.status, isActive: updated.isActive },
    });

    res.status(200).json({
      success: true,
      data: updated,
    });
  },
);

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const actorId = String((req.user as { _id?: unknown })?._id ?? "");
  const result = await superAdminService.deleteUser(
    String(req.params.id),
    actorId,
  );

  await logActivity({
    req,
    action: "USER_DELETED",
    module: "users",
    targetId: result.deletedId,
    targetType: "User",
    description: `Deleted user ${result.email} (${result.role})`,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getReports = asyncHandler(async (req: Request, res: Response) => {
  const data = await superAdminService.getReports({
    period: req.query.period as string | undefined,
    startDate: req.query.startDate as string | undefined,
    endDate: req.query.endDate as string | undefined,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const listActivityLogs = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await superAdminService.listActivityLogs({
      page: req.query.page ? Number(req.query.page) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      search: req.query.search as string | undefined,
      module: req.query.module as string | undefined,
      action: req.query.action as string | undefined,
      status: req.query.status as string | undefined,
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
    });

    res.status(200).json({
      success: true,
      data,
    });
  },
);

export const exportActivityLogs = asyncHandler(
  async (req: Request, res: Response) => {
    const logs = await superAdminService.exportActivityLogs({
      search: req.query.search as string | undefined,
      module: req.query.module as string | undefined,
      action: req.query.action as string | undefined,
      status: req.query.status as string | undefined,
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
    });

    res.status(200).json({
      success: true,
      data: logs,
    });
  },
);
