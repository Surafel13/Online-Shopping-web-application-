import apiClient, { requireApiList, requireApiValue } from "./api";
import type {
  AdminStatus,
  ApiActivityLog,
  ApiAdmin,
  ApiPermission,
  ApiResponse,
  ApiRole,
  ApiUser,
  SuperAdminActivityLogsResponse,
  SuperAdminOverview,
  SuperAdminReportsResponse,
  SuperAdminUserDetailResponse,
  SuperAdminUsersResponse,
} from "../types/api";

const list = async <T>(url: string) =>
  requireApiList((await apiClient.get<ApiResponse<T[]>>(url)).data.data, "list");

export const superAdminService = {
  async getOverview() {
    const { data } = await apiClient.get<ApiResponse<SuperAdminOverview>>(
      "/super-admin/overview",
    );
    return requireApiValue(data.data, "overview");
  },

  // Admins
  listAdmins: () => list<ApiAdmin>("/super-admin/admins"),
  async createAdmin(payload: {
    username: string;
    email: string;
    password: string;
    status: AdminStatus;
    roleId: string | null;
    permissionIds: string[];
  }) {
    const { data } = await apiClient.post<ApiResponse<ApiAdmin>>(
      "/super-admin/admins",
      payload,
    );
    return requireApiValue(data.data, "admin");
  },
  async updateAdmin(
    id: string,
    payload: { username?: string; email?: string; password?: string },
  ) {
    const { data } = await apiClient.patch<ApiResponse<ApiAdmin>>(
      `/super-admin/admins/${id}`,
      payload,
    );
    return requireApiValue(data.data, "admin");
  },
  async updateAdminStatus(id: string, status: AdminStatus) {
    const { data } = await apiClient.patch<ApiResponse<ApiAdmin>>(
      `/super-admin/admins/${id}/status`,
      { status },
    );
    return requireApiValue(data.data, "admin");
  },
  async updateAdminAccess(
    id: string,
    payload: { roleId: string | null; permissionIds: string[] },
  ) {
    const { data } = await apiClient.put<ApiResponse<ApiAdmin>>(
      `/super-admin/admins/${id}/access`,
      payload,
    );
    return requireApiValue(data.data, "admin");
  },

  // Permissions
  listPermissions: () => list<ApiPermission>("/super-admin/permissions"),
  async createPermission(payload: {
    name: string;
    module: string;
    action: string;
    description: string;
  }) {
    const { data } = await apiClient.post<ApiResponse<ApiPermission>>(
      "/super-admin/permissions",
      payload,
    );
    return requireApiValue(data.data, "permission");
  },
  async updatePermission(
    id: string,
    payload: Partial<{
      name: string;
      module: string;
      action: string;
      description: string;
    }>,
  ) {
    const { data } = await apiClient.patch<ApiResponse<ApiPermission>>(
      `/super-admin/permissions/${id}`,
      payload,
    );
    return requireApiValue(data.data, "permission");
  },
  async deletePermission(id: string) {
    await apiClient.delete(`/super-admin/permissions/${id}`);
  },

  // Roles
  listRoles: () => list<ApiRole>("/super-admin/roles"),
  async createRole(payload: {
    name: string;
    description: string;
    permissionIds: string[];
  }) {
    const { data } = await apiClient.post<ApiResponse<ApiRole>>(
      "/super-admin/roles",
      payload,
    );
    return requireApiValue(data.data, "role");
  },
  async updateRole(
    id: string,
    payload: Partial<{
      name: string;
      description: string;
      permissionIds: string[];
    }>,
  ) {
    const { data } = await apiClient.patch<ApiResponse<ApiRole>>(
      `/super-admin/roles/${id}`,
      payload,
    );
    return requireApiValue(data.data, "role");
  },
  async deleteRole(id: string) {
    await apiClient.delete(`/super-admin/roles/${id}`);
  },

  // User Management
  async listUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const { data } = await apiClient.get<ApiResponse<SuperAdminUsersResponse>>(
      "/super-admin/users",
      { params },
    );
    return requireApiValue(data.data, "users");
  },
  async getUserById(id: string) {
    const { data } = await apiClient.get<
      ApiResponse<SuperAdminUserDetailResponse>
    >(`/super-admin/users/${id}`);
    return requireApiValue(data.data, "user detail");
  },
  async updateUser(
    id: string,
    payload: {
      username?: string;
      email?: string;
      phone?: string;
      isActive?: boolean;
      status?: "active" | "inactive" | "suspended";
    },
  ) {
    const { data } = await apiClient.patch<ApiResponse<ApiUser>>(
      `/super-admin/users/${id}`,
      payload,
    );
    return requireApiValue(data.data, "user");
  },
  async updateUserStatus(
    id: string,
    payload: {
      isActive?: boolean;
      status?: "active" | "inactive" | "suspended";
    },
  ) {
    const { data } = await apiClient.patch<ApiResponse<ApiUser>>(
      `/super-admin/users/${id}/status`,
      payload,
    );
    return requireApiValue(data.data, "user");
  },
  async deleteUser(id: string) {
    await apiClient.delete(`/super-admin/users/${id}`);
  },

  // Reports & Analytics
  async getReports(params?: {
    period?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const { data } = await apiClient.get<
      ApiResponse<SuperAdminReportsResponse>
    >("/super-admin/reports", { params });
    return requireApiValue(data.data, "reports");
  },

  // Activity Logs
  async listActivityLogs(params?: {
    page?: number;
    limit?: number;
    search?: string;
    module?: string;
    action?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const { data } = await apiClient.get<
      ApiResponse<SuperAdminActivityLogsResponse>
    >("/super-admin/activity-logs", { params });
    return requireApiValue(data.data, "activity logs");
  },
  async exportActivityLogs(params?: {
    search?: string;
    module?: string;
    action?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const { data } = await apiClient.get<ApiResponse<ApiActivityLog[]>>(
      "/super-admin/activity-logs/export",
      { params },
    );
    return requireApiList(data.data, "activity logs export");
  },
};
