import { useCallback, useEffect, useState } from "react";
import {
  ScrollText,
  Search,
  RefreshCw,
  Download,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
} from "lucide-react";
import { PageTransition } from "../../components/layout/PageTransition";
import { AdminLoadingState } from "../../components/shared/AdminLoadingState";
import { Pagination } from "../../components/shared/Pagination";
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
import { downloadCsv } from "../../lib/csv";
import type { ApiActivityLog, PaginationMeta } from "../../types/api";

export function SuperAdminActivityLogs() {
  const [logs, setLogs] = useState<ApiActivityLog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    pageCount: 1,
  });
  const [modules, setModules] = useState<string[]>([]);
  const [actions, setActions] = useState<string[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [selectedLog, setSelectedLog] = useState<ApiActivityLog | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listActivityLogs({
        page,
        limit: 20,
        search: debouncedSearch || undefined,
        module: moduleFilter,
        action: actionFilter,
        status: statusFilter,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setLogs(res.logs);
      setPagination(res.pagination);
      setModules(res.modules);
      setActions(res.actions);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load activity logs."));
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    debouncedSearch,
    moduleFilter,
    actionFilter,
    statusFilter,
    startDate,
    endDate,
  ]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void loadLogs();
    });
    return () => cancelAnimationFrame(id);
  }, [loadLogs]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const exported = await superAdminService.exportActivityLogs({
        search: debouncedSearch || undefined,
        module: moduleFilter,
        action: actionFilter,
        status: statusFilter,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const rows: (string | number)[][] = [
        [
          "Timestamp",
          "Actor Email",
          "Actor Role",
          "Module",
          "Action",
          "Status",
          "Description",
          "Target ID",
          "IP Address",
        ],
        ...exported.map((l) => [
          new Date(l.createdAt).toISOString(),
          l.actorEmail,
          l.actorRole,
          l.module,
          l.action,
          l.status,
          l.description,
          l.targetId || "",
          l.ipAddress || "",
        ]),
      ];
      downloadCsv("activity-logs.csv", rows);
      setToast({
        type: "success",
        message: `Exported ${exported.length} activity log(s) to CSV.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message: getApiErrorMessage(err, "Failed to export activity logs."),
      });
    } finally {
      setIsExporting(false);
    }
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
            <h1 className="text-2xl font-bold tracking-tight">Activity Logs</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Audit trail of administrative actions and system events.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleExport()}
              disabled={isExporting || logs.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadLogs()}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by actor, action, description, or target ID..."
              className="pl-9"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Modules</option>
            {modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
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
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>

          <Input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="w-36 h-9"
            aria-label="Start date"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="w-36 h-9"
            aria-label="End date"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between text-red-700 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => void loadLogs()}>
              Retry
            </Button>
          </div>
        )}

        {/* Table */}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          {isLoading ? (
            <AdminLoadingState message="Loading activity logs..." />
          ) : logs.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <ScrollText className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No activity logs found</p>
              <p className="text-xs mt-1">
                Administrative actions will appear here as they occur.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/40 text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium">Timestamp</th>
                    <th className="px-4 py-3 font-medium">Actor</th>
                    <th className="px-4 py-3 font-medium">Module</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-xs">{log.actorEmail}</p>
                        <p className="text-[11px] text-muted-foreground capitalize">
                          {log.actorRole.replace("_", " ")}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                          {log.module}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate">
                        {log.description}
                      </td>
                      <td className="px-4 py-3">
                        {log.status === "success" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="h-3 w-3" />
                            Success
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                            <XCircle className="h-3 w-3" />
                            Failure
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedLog(log)}
                          title="Inspect log"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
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

        {/* Log Detail Dialog */}
        <Dialog
          open={Boolean(selectedLog)}
          onOpenChange={(open) => !open && setSelectedLog(null)}
        >
          <DialogContent className="sm:max-w-[520px]" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Activity Log Details</DialogTitle>
            </DialogHeader>
            {selectedLog && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Actor</span>
                    <span className="font-medium">{selectedLog.actorEmail}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Role</span>
                    <span className="font-medium capitalize">
                      {selectedLog.actorRole.replace("_", " ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Action</span>
                    <span className="font-mono">{selectedLog.action}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">
                      IP Address
                    </span>
                    <span>{selectedLog.ipAddress || "—"}</span>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">
                    Description
                  </span>
                  <p className="mt-0.5">{selectedLog.description}</p>
                </div>
                {selectedLog.metadata && (
                  <div>
                    <span className="text-xs text-muted-foreground block mb-1">
                      Metadata
                    </span>
                    <pre className="rounded-lg bg-muted p-3 text-xs overflow-x-auto">
                      {JSON.stringify(selectedLog.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
