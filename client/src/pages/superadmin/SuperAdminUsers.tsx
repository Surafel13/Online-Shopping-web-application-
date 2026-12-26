import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  RefreshCw,
  Download,
  Eye,
  Pencil,
  Trash2,
  Ban,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";
import { PageTransition } from "../../components/layout/PageTransition";
import { AdminLoadingState } from "../../components/shared/AdminLoadingState";
import { Pagination } from "../../components/shared/Pagination";
import { ConfirmDialog } from "../../components/shared/ConfirmDialog";
import { FeedbackToast } from "../../components/shared/FeedbackToast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { superAdminService } from "../../services";
import { getApiErrorMessage } from "../../lib/errors";
import { formatOrderDate } from "../../lib/mappers";
import { downloadCsv } from "../../lib/csv";
import { useAppSelector } from "../../hooks/useRedux";
import type {
  ApiUser,
  PaginationMeta,
  SuperAdminUserDetailResponse,
} from "../../types/api";

const ROLE_BADGE: Record<ApiUser["role"], string> = {
  customer: "bg-slate-100 text-slate-700",
  admin: "bg-indigo-100 text-indigo-700",
  super_admin: "bg-purple-100 text-purple-700",
};

const STATUS_BADGE = (user: ApiUser) => {
  if (user.status === "suspended") {
    return { cls: "bg-red-100 text-red-700", label: "Suspended" };
  }
  if (!user.isActive || user.status === "inactive") {
    return { cls: "bg-amber-100 text-amber-700", label: "Inactive" };
  }
  return { cls: "bg-emerald-100 text-emerald-700", label: "Active" };
};

export function SuperAdminUsers() {
  const currentUser = useAppSelector((s) => s.auth.user);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    pageCount: 1,
  });
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    customers: 0,
    admins: 0,
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Detail modal
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] =
    useState<SuperAdminUserDetailResponse | null>(null);

  // Edit modal
  const [editUser, setEditUser] = useState<ApiUser | null>(null);
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    phone: "",
    status: "active" as "active" | "inactive" | "suspended",
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Delete / Status confirm
  const [deleteTarget, setDeleteTarget] = useState<ApiUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listUsers({
        page,
        limit: 15,
        search: debouncedSearch || undefined,
        role: roleFilter,
        status: statusFilter,
        sortBy,
        sortOrder,
      });
      setUsers(res.users);
      setPagination(res.pagination);
      setSummary(res.summary);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load users."));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, roleFilter, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void loadUsers();
    });
    return () => cancelAnimationFrame(id);
  }, [loadUsers]);

  const handleOpenDetail = async (user: ApiUser) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await superAdminService.getUserById(user._id);
      setDetailData(res);
    } catch (err) {
      setToast({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load user details."),
      });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleOpenEdit = (user: ApiUser) => {
    setEditUser(user);
    setEditForm({
      username: user.username || "",
      email: user.email || "",
      phone: user.phone || "",
      status:
        user.status === "suspended"
          ? "suspended"
          : user.isActive
            ? "active"
            : "inactive",
    });
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    if (editForm.username.trim().length < 2) {
      setEditError("Username must be at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())) {
      setEditError("Please enter a valid email address.");
      return;
    }

    setIsSaving(true);
    setEditError(null);
    try {
      await superAdminService.updateUser(editUser._id, {
        username: editForm.username.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        status: editForm.status,
      });
      setToast({ type: "success", message: "User updated successfully." });
      setEditUser(null);
      void loadUsers();
    } catch (err) {
      setEditError(getApiErrorMessage(err, "Failed to update user."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (user: ApiUser) => {
    const nextStatus =
      user.isActive && user.status !== "suspended" ? "inactive" : "active";
    try {
      await superAdminService.updateUserStatus(user._id, {
        status: nextStatus,
        isActive: nextStatus === "active",
      });
      setToast({
        type: "success",
        message: `User ${user.email} is now ${nextStatus}.`,
      });
      void loadUsers();
    } catch (err) {
      setToast({
        type: "error",
        message: getApiErrorMessage(err, "Failed to update user status."),
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await superAdminService.deleteUser(deleteTarget._id);
      setToast({
        type: "success",
        message: `Deleted user ${deleteTarget.email}.`,
      });
      setDeleteTarget(null);
      void loadUsers();
    } catch (err) {
      setToast({
        type: "error",
        message: getApiErrorMessage(err, "Failed to delete user."),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      ["ID", "Username", "Email", "Phone", "Role", "Status", "Joined"],
      ...users.map((u) => [
        u._id,
        u.username,
        u.email,
        u.phone || "",
        u.role,
        STATUS_BADGE(u).label,
        u.createdAt ? new Date(u.createdAt).toISOString() : "",
      ]),
    ];
    downloadCsv(`users-page-${pagination.page}.csv`, rows);
    setToast({ type: "success", message: "Exported current page to CSV." });
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <FeedbackToast />
        {toast && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-sm flex items-center justify-between ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              User Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Search, filter, inspect, and manage all platform user accounts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={users.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadUsers()}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              label: "Total Users",
              value: summary.total,
              icon: Users,
              color: "text-blue-600 bg-blue-50",
            },
            {
              label: "Active",
              value: summary.active,
              icon: UserCheck,
              color: "text-emerald-600 bg-emerald-50",
            },
            {
              label: "Inactive / Suspended",
              value: summary.inactive,
              icon: UserX,
              color: "text-amber-600 bg-amber-50",
            },
            {
              label: "Customers",
              value: summary.customers,
              icon: ShoppingBag,
              color: "text-slate-600 bg-slate-100",
            },
            {
              label: "Admins",
              value: summary.admins,
              icon: ShieldCheck,
              color: "text-purple-600 bg-purple-50",
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border bg-card p-4 flex items-center gap-3 shadow-sm"
            >
              <div className={`p-2.5 rounded-lg ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-xl font-bold">
                  {card.value.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="pl-9"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [by, ord] = e.target.value.split(":");
              setSortBy(by);
              setSortOrder(ord as "asc" | "desc");
              setPage(1);
            }}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="username:asc">Name (A-Z)</option>
            <option value="email:asc">Email (A-Z)</option>
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between text-red-700 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => void loadUsers()}>
              Retry
            </Button>
          </div>
        )}

        {/* Table */}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          {isLoading ? (
            <AdminLoadingState message="Loading users..." />
          ) : users.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No users found</p>
              <p className="text-xs mt-1">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/40 text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((u) => {
                    const status = STATUS_BADGE(u);
                    const isSelf = currentUser?.id === u._id;
                    return (
                      <tr key={u._id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center shrink-0">
                              {(u.username?.[0] || u.email[0] || "U").toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">
                                {u.username}{" "}
                                {isSelf && (
                                  <span className="text-xs text-blue-600 font-normal">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {u.phone || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                              ROLE_BADGE[u.role]
                            }`}
                          >
                            {u.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${status.cls}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {u.createdAt ? formatOrderDate(u.createdAt) : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleOpenDetail(u)}
                              title="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEdit(u)}
                              title="Edit user"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isSelf}
                              onClick={() => void handleToggleStatus(u)}
                              title={
                                u.isActive ? "Deactivate user" : "Activate user"
                              }
                            >
                              {u.isActive ? (
                                <Ban className="h-4 w-4 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isSelf || u.role === "super_admin"}
                              onClick={() => setDeleteTarget(u)}
                              title="Delete user"
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            total={pagination.total}
            pageSize={pagination.limit}
            onPageChange={setPage}
          />
        </div>

        {/* User Detail Dialog */}
        <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
          <DialogContent className="sm:max-w-[540px]" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
            </DialogHeader>
            {detailLoading ? (
              <AdminLoadingState message="Loading user details..." />
            ) : detailData ? (
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <p className="font-semibold text-base">
                      {detailData.user.username}
                    </p>
                    <p className="text-muted-foreground">
                      {detailData.user.email}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                      ROLE_BADGE[detailData.user.role]
                    }`}
                  >
                    {detailData.user.role.replace("_", " ")}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Total Orders</p>
                    <p className="text-lg font-bold">
                      {detailData.stats.totalOrders}
                    </p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Total Spent</p>
                    <p className="text-lg font-bold">
                      ${detailData.stats.totalSpent.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-medium mb-2">Recent Orders</p>
                  {detailData.recentOrders.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No orders placed yet.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {detailData.recentOrders.map((ord) => (
                        <div
                          key={ord._id}
                          className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-medium">
                              #{ord._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-muted-foreground">
                              {formatOrderDate(ord.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              ${ord.totalAmount.toLocaleString()}
                            </p>
                            <p className="capitalize text-muted-foreground">
                              {ord.orderStatus}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </DialogContent>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog
          open={Boolean(editUser)}
          onOpenChange={(open) => !isSaving && !open && setEditUser(null)}
        >
          <DialogContent className="sm:max-w-[440px]" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
              {editError && (
                <div className="rounded-md bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
                  {editError}
                </div>
              )}
              <div>
                <label className="text-xs font-medium">Username</label>
                <Input
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, username: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium">Email</label>
                <Input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, email: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium">Phone</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      status: e.target.value as
                        | "active"
                        | "inactive"
                        | "suspended",
                    }))
                  }
                  className="w-full h-9 rounded-md border bg-background px-3 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setEditUser(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title="Delete User"
          description={`Are you sure you want to permanently delete ${deleteTarget?.email}? This action cannot be undone.`}
          confirmLabel="Delete"
          tone="danger"
          isLoading={isDeleting}
          onConfirm={() => void handleDelete()}
        />
      </div>
    </PageTransition>
  );
}
