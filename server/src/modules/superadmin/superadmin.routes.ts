import { Router } from "express";
import {
  deleteUser,
  exportActivityLogs,
  getOverview,
  getReports,
  getUserById,
  listActivityLogs,
  listUsers,
  updateUser,
  updateUserStatus,
} from "./superadmin.controller.js";
import adminRouter from "../admins/admin.routes.js";
import {
  permissionRouter,
  roleRouter,
} from "../permissions/permission.routes.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  updateUserSchema,
  updateUserStatusSchema,
} from "./superadmin.validation.js";

const superAdminRouter = Router();

superAdminRouter.get("/overview", getOverview);

// User Management
superAdminRouter.get("/users", listUsers);
superAdminRouter.get("/users/:id", getUserById);
superAdminRouter.patch("/users/:id", validate(updateUserSchema), updateUser);
superAdminRouter.patch(
  "/users/:id/status",
  validate(updateUserStatusSchema),
  updateUserStatus,
);
superAdminRouter.delete("/users/:id", deleteUser);

// Reports & Analytics
superAdminRouter.get("/reports", getReports);

// Activity Logs
superAdminRouter.get("/activity-logs", listActivityLogs);
superAdminRouter.get("/activity-logs/export", exportActivityLogs);

superAdminRouter.use("/admins", adminRouter);
superAdminRouter.use("/permissions", permissionRouter);
superAdminRouter.use("/roles", roleRouter);

export default superAdminRouter;
