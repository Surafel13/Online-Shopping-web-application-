import { useCallback, useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Users,
  CheckCircle2,
  XCircle,
  Download,
  RefreshCw,
  AlertCircle,
  Package,
} from "lucide-react";
import { PageTransition } from "../../components/layout/PageTransition";
import { AdminLoadingState } from "../../components/shared/AdminLoadingState";
import { FeedbackToast } from "../../components/shared/FeedbackToast";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { superAdminService } from "../../services";
import { getApiErrorMessage } from "../../lib/errors";
import { downloadCsv } from "../../lib/csv";
import type { SuperAdminReportsResponse } from "../../types/api";

const PERIODS = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "12m", label: "Last 12 Months" },
  { value: "all", label: "All Time" },
];

const PIE_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"];

const money = (v: number) =>
  `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function SuperAdminReports() {
  const [period, setPeriod] = useState("30d");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState<SuperAdminReportsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await superAdminService.getReports({
        period,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load analytics reports."));
    } finally {
      setIsLoading(false);
    }
  }, [period, startDate, endDate]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void loadReports();
    });
    return () => cancelAnimationFrame(id);
  }, [loadReports]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows: (string | number)[][] = [
      ["Metric", "Value"],
      ["Period", data.period],
      ["Total Revenue", data.kpis.totalRevenue],
      ["Total Orders", data.kpis.totalOrders],
      ["Average Order Value", data.kpis.averageOrderValue.toFixed(2)],
      ["New Users", data.kpis.newUsers],
      ["Fulfilment Rate (%)", data.kpis.fulfilmentRate.toFixed(1)],
      ["Cancelled Orders", data.kpis.cancelledOrders],
      [],
      ["Date", "Revenue", "Orders"],
      ...data.revenueTrend.map((r) => [r.date, r.revenue, r.orders]),
      [],
      ["Top Product", "Units Sold", "Revenue"],
      ...data.topProducts.map((p) => [p.name, p.totalQuantity, p.totalRevenue]),
    ];
    downloadCsv(`superadmin-report-${data.period}.csv`, rows);
    setToast({ type: "success", message: "Report exported to CSV." });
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
              Reports & Analytics
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time platform revenue, order fulfilment, user growth, and
              product performance.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={!data}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadReports()}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Period & Date Filters */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PERIODS.map((p) => (
              <Button
                key={p.value}
                size="sm"
                variant={period === p.value && !startDate ? "default" : "outline"}
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setPeriod(p.value);
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto flex-wrap">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-40 h-9"
              aria-label="Start date"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-40 h-9"
              aria-label="End date"
            />
            {(startDate || endDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between text-red-700 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadReports()}
            >
              Retry
            </Button>
          </div>
        )}

        {isLoading ? (
          <AdminLoadingState message="Generating analytics..." />
        ) : data ? (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                {
                  label: "Total Revenue",
                  value: money(data.kpis.totalRevenue),
                  icon: DollarSign,
                  color: "text-emerald-600 bg-emerald-50",
                },
                {
                  label: "Total Orders",
                  value: data.kpis.totalOrders.toLocaleString(),
                  icon: ShoppingCart,
                  color: "text-blue-600 bg-blue-50",
                },
                {
                  label: "Avg. Order Value",
                  value: money(data.kpis.averageOrderValue),
                  icon: TrendingUp,
                  color: "text-indigo-600 bg-indigo-50",
                },
                {
                  label: "New Users",
                  value: data.kpis.newUsers.toLocaleString(),
                  icon: Users,
                  color: "text-purple-600 bg-purple-50",
                },
                {
                  label: "Fulfilment Rate",
                  value: `${data.kpis.fulfilmentRate.toFixed(1)}%`,
                  icon: CheckCircle2,
                  color: "text-teal-600 bg-teal-50",
                },
                {
                  label: "Cancelled Orders",
                  value: data.kpis.cancelledOrders.toLocaleString(),
                  icon: XCircle,
                  color: "text-red-600 bg-red-50",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      {kpi.label}
                    </span>
                    <div className={`p-1.5 rounded-md ${kpi.color}`}>
                      <kpi.icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-lg font-bold truncate">{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold mb-4">Revenue Trend</h2>
                {data.revenueTrend.length === 0 ? (
                  <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                    No revenue data for this period.
                  </div>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.revenueTrend}>
                        <defs>
                          <linearGradient
                            id="repRevGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#2563eb"
                              stopOpacity={0.25}
                            />
                            <stop
                              offset="95%"
                              stopColor="#2563eb"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#2563eb"
                          strokeWidth={2}
                          fill="url(#repRevGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold mb-4">Orders by Status</h2>
                {data.ordersByStatus.length === 0 ? (
                  <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                    No orders in this period.
                  </div>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.ordersByStatus}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {data.ordersByStatus.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={PIE_COLORS[idx % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold mb-4">User Growth</h2>
                {data.userGrowth.length === 0 ? (
                  <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
                    No user registrations in this period.
                  </div>
                ) : (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="users"
                          fill="#8b5cf6"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold mb-4">Payment Methods</h2>
                {data.paymentMethods.length === 0 ? (
                  <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
                    No payment data available.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.paymentMethods.map((pm) => (
                      <div
                        key={pm.method}
                        className="flex items-center justify-between rounded-lg border p-3 text-sm"
                      >
                        <div>
                          <p className="font-medium capitalize">{pm.method}</p>
                          <p className="text-xs text-muted-foreground">
                            {pm.count} orders
                          </p>
                        </div>
                        <p className="font-semibold">{money(pm.amount)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Top Products */}
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <div className="p-4 border-b flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <h2 className="font-semibold">Top Performing Products</h2>
              </div>
              {data.topProducts.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No product sales recorded in this period.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground border-b">
                      <tr>
                        <th className="px-4 py-3 font-medium">Product</th>
                        <th className="px-4 py-3 font-medium text-right">
                          Units Sold
                        </th>
                        <th className="px-4 py-3 font-medium text-right">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.topProducts.map((p) => (
                        <tr key={p.productId} className="hover:bg-muted/20">
                          <td className="px-4 py-3 font-medium">{p.name}</td>
                          <td className="px-4 py-3 text-right">
                            {p.totalQuantity.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold">
                            {money(p.totalRevenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </PageTransition>
  );
}
