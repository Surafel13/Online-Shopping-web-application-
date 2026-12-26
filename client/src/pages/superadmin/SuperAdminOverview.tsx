import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  DollarSign,
  ShoppingCart,
  Users,
  ShieldCheck,
  Package,
  Clock,
  AlertTriangle,
  PackageX,
  RefreshCw,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Truck,
  XCircle,
  PackageCheck,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { PageTransition } from "../../components/layout/PageTransition";
import { AdminLoadingState } from "../../components/shared/AdminLoadingState";
import { Button } from "../../components/ui/button";
import { superAdminService } from "../../services";
import { getApiErrorMessage } from "../../lib/errors";
import { formatOrderDate } from "../../lib/mappers";
import {
  SUPER_ADMIN_NAV,
  superAdminPath,
} from "../../features/superadmin/navigation";
import type {
  ApiOrder,
  ApiUser,
  SuperAdminOverview as OverviewData,
} from "../../types/api";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ORDER_STATUS_STYLES: Record<
  ApiOrder["orderStatus"],
  { cls: string; dotCls: string; label: string; icon: typeof Clock }
> = {
  pending: {
    cls: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
    dotCls: "bg-amber-500",
    label: "Pending",
    icon: Clock,
  },
  processing: {
    cls: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20",
    dotCls: "bg-blue-600",
    label: "Processing",
    icon: PackageCheck,
  },
  shipped: {
    cls: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20",
    dotCls: "bg-indigo-500",
    label: "Shipped",
    icon: Truck,
  },
  delivered: {
    cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
    dotCls: "bg-emerald-500",
    label: "Delivered",
    icon: CheckCircle2,
  },
  cancelled: {
    cls: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
    dotCls: "bg-red-500",
    label: "Cancelled",
    icon: XCircle,
  },
};

const ROLE_STYLES: Record<ApiUser["role"], string> = {
  customer:
    "bg-slate-100 text-slate-700 ring-slate-600/15 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-400/20",
  admin:
    "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/25",
  super_admin:
    "bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/15 dark:text-purple-300 dark:ring-purple-400/25",
};

const money = (value: number) =>
  `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

interface RevenueTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}

function RevenueTooltip({ active, payload, label }: RevenueTooltipProps) {
  if (!active || !payload?.length) return null;
  const amount = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-xl border border-border/80 bg-popover px-3.5 py-2.5 text-popover-foreground shadow-xl shadow-black/10 dark:shadow-black/40">
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm font-bold tabular-nums">
        <span className="h-2 w-2 rounded-full bg-blue-600" />
        ${amount.toLocaleString()}
      </p>
    </div>
  );
}

export function SuperAdminOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const overview = await superAdminService.getOverview();
        if (cancelled) return;
        setData(overview);
        setError(null);
      } catch (err) {
        if (!cancelled)
          setError(getApiErrorMessage(err, "Failed to load overview."));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRefresh = () => {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  const statCards = useMemo(() => {
    if (!data) return [];
    const { stats } = data;
    return [
      {
        label: "Total Revenue",
        value: money(stats.totalRevenue),
        icon: DollarSign,
        color:
          "text-blue-600 bg-blue-50 ring-blue-600/15 dark:text-blue-400 dark:bg-blue-500/15 dark:ring-blue-400/20",
        featured: true,
        attention: null as { label: string; cls: string } | null,
      },
      {
        label: "Total Orders",
        value: stats.totalOrders.toLocaleString(),
        icon: ShoppingCart,
        color:
          "text-indigo-600 bg-indigo-50 ring-indigo-600/15 dark:text-indigo-400 dark:bg-indigo-500/15 dark:ring-indigo-400/20",
        featured: false,
        attention: null,
      },
      {
        label: "Total Users",
        value: stats.totalUsers.toLocaleString(),
        icon: Users,
        color:
          "text-violet-600 bg-violet-50 ring-violet-600/15 dark:text-violet-400 dark:bg-violet-500/15 dark:ring-violet-400/20",
        featured: false,
        attention: null,
      },
      {
        label: "Administrators",
        value: stats.totalAdmins.toLocaleString(),
        icon: ShieldCheck,
        color:
          "text-purple-600 bg-purple-50 ring-purple-600/15 dark:text-purple-400 dark:bg-purple-500/15 dark:ring-purple-400/20",
        featured: false,
        attention: null,
      },
      {
        label: "Products",
        value: stats.totalProducts.toLocaleString(),
        icon: Package,
        color:
          "text-emerald-600 bg-emerald-50 ring-emerald-600/15 dark:text-emerald-400 dark:bg-emerald-500/15 dark:ring-emerald-400/20",
        featured: false,
        attention: null,
      },
      {
        label: "Pending Orders",
        value: stats.pendingOrders.toLocaleString(),
        icon: Clock,
        color:
          "text-amber-600 bg-amber-50 ring-amber-600/15 dark:text-amber-400 dark:bg-amber-500/15 dark:ring-amber-400/20",
        featured: false,
        attention:
          stats.pendingOrders > 0
            ? {
                label: "Awaiting action",
                cls: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
              }
            : null,
      },
      {
        label: "Low Stock",
        value: stats.lowStockProducts.toLocaleString(),
        icon: AlertTriangle,
        color:
          "text-orange-600 bg-orange-50 ring-orange-600/15 dark:text-orange-400 dark:bg-orange-500/15 dark:ring-orange-400/20",
        featured: false,
        attention:
          stats.lowStockProducts > 0
            ? {
                label: "Monitor",
                cls: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/20",
              }
            : null,
      },
      {
        label: "Out of Stock",
        value: stats.outOfStockProducts.toLocaleString(),
        icon: PackageX,
        color:
          "text-rose-600 bg-rose-50 ring-rose-600/15 dark:text-rose-400 dark:bg-rose-500/15 dark:ring-rose-400/20",
        featured: false,
        attention:
          stats.outOfStockProducts > 0
            ? {
                label: "Restock",
                cls: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
              }
            : null,
      },
    ];
  }, [data]);

  const currentYear = new Date().getFullYear();

  const annualSummary = useMemo(() => {
    if (!data?.monthlyRevenue?.length) return null;
    const total = data.monthlyRevenue.reduce(
      (sum, point) => sum + Number(point.revenue ?? 0),
      0,
    );
    const peak = data.monthlyRevenue.reduce((best, point) =>
      Number(point.revenue ?? 0) > Number(best.revenue ?? 0) ? point : best,
    );
    return {
      total,
      peakName: peak.name,
      peakRevenue: Number(peak.revenue ?? 0),
    };
  }, [data]);

  if (isLoading && !data) {
    return (
      <PageTransition>
        <AdminLoadingState message="Loading super admin dashboard..." />
      </PageTransition>
    );
  }

  if (error && !data) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-md py-20 px-4">
          <div className="rounded-2xl border border-border/70 bg-card p-8 text-center shadow-lg shadow-black/[0.03] dark:shadow-black/30">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-600/15 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-400/20">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-foreground">
              Unable to load dashboard
            </h3>
            <p className="mt-1.5 mb-6 text-sm leading-relaxed text-muted-foreground">
              {error}
            </p>
            <Button
              onClick={handleRefresh}
              className="h-10 rounded-xl bg-blue-600 px-5 font-medium text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-[0.99]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!data) return null;

  const quickLinks = SUPER_ADMIN_NAV.filter((item) => item.slug !== "overview");

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl space-y-6 pb-12 sm:space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/15"
          />
          <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-600 opacity-60 dark:bg-blue-400" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                </span>
                Platform Control Center
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Super Admin Overview
              </h1>
              <p className="text-sm text-muted-foreground">
                Platform-wide view of users, sales, catalog and inventory health.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isLoading}
              className="h-10 shrink-0 gap-2 rounded-xl border-border/80 bg-background/80 px-4 font-medium shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 active:scale-[0.98] dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin text-blue-600 dark:text-blue-400" : ""}`}
              />
              {isLoading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </motion.div>

        {/* Non-blocking refresh error banner */}
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">{error}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="h-8 shrink-0 rounded-lg px-3 text-xs font-semibold text-red-700 hover:bg-red-100 hover:text-red-800 dark:text-red-300 dark:hover:bg-red-900/40"
            >
              Retry
            </Button>
          </motion.div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.045, ease: EASE_OUT }}
              className={`group relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                stat.featured
                  ? "border-blue-200/90 bg-gradient-to-br from-blue-50/70 via-card to-card dark:border-blue-900/60 dark:from-blue-950/35 dark:via-card dark:to-card"
                  : "border-border/70 bg-card hover:border-border"
              }`}
            >
              {stat.featured && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500"
                />
              )}

              <div className="mb-4 flex items-start justify-between gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${stat.color}`}
                >
                  <stat.icon className="h-5 w-5" />
                </div>

                {stat.attention && (
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${stat.attention.cls}`}
                  >
                    {stat.attention.label}
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-[1.75rem]">
                {stat.value}
              </h3>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Chart + quick access */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
            className="flex h-[360px] flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:h-[410px] sm:p-6 xl:col-span-2"
          >
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  Revenue Over Time
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Monthly gross revenue for {currentYear} (excluding cancelled
                  orders).
                </p>
              </div>

              {annualSummary && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-blue-700 tabular-nums dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {currentYear}: {money(annualSummary.total)}
                  </div>
                  {annualSummary.peakRevenue > 0 && (
                    <div className="inline-flex items-center rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground tabular-nums">
                      Peak: {annualSummary.peakName} (
                      {money(annualSummary.peakRevenue)})
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="min-h-[200px] w-full flex-1">
              {data.monthlyRevenue.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 text-center">
                  <TrendingUp className="mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No revenue data available for {currentYear}.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.monthlyRevenue}
                    margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="saRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                        <stop
                          offset="65%"
                          stopColor="#2563eb"
                          stopOpacity={0.05}
                        />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#94a3b8"
                      strokeOpacity={0.22}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      tickFormatter={(v: number) =>
                        v >= 1000 ? `$${v / 1000}k` : `$${v}`
                      }
                    />
                    <Tooltip
                      content={<RevenueTooltip />}
                      cursor={{
                        stroke: "#2563eb",
                        strokeWidth: 1,
                        strokeDasharray: "4 4",
                        strokeOpacity: 0.45,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#saRevenue)"
                      activeDot={{
                        r: 5,
                        fill: "#2563eb",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                      animationDuration={1100}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
            className="flex h-[360px] flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:h-[410px] sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  Quick Access
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Navigate directly to management modules.
                </p>
              </div>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-2 text-xs font-semibold tabular-nums text-muted-foreground">
                {quickLinks.length}
              </span>
            </div>

            <div className="-mx-2 flex-1 space-y-1 overflow-y-auto px-2 pr-1">
              {quickLinks.map((item) => (
                <Link
                  key={item.slug}
                  to={superAdminPath(item.slug)}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-2.5 py-2.5 transition-all duration-200 hover:border-blue-200/70 hover:bg-blue-50/50 dark:hover:border-blue-900/50 dark:hover:bg-blue-950/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-600/10 transition-colors duration-200 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-400/20 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <span className="flex-1 truncate text-sm font-medium text-foreground">
                    {item.name}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                </Link>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent orders + recent users */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: EASE_OUT }}
            className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm xl:col-span-2"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/20 p-5 sm:p-6">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  Recent Orders
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Latest activity across the platform.
                </p>
              </div>
              <Link to={superAdminPath("orders")} className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="group h-9 gap-1 rounded-xl border-border/80 bg-background/80 px-3.5 text-xs font-semibold hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                >
                  View All
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5 sm:px-6">Order</th>
                    <th className="px-5 py-3.5 sm:px-6">Customer</th>
                    <th className="px-5 py-3.5 sm:px-6">Date</th>
                    <th className="px-5 py-3.5 sm:px-6">Status</th>
                    <th className="px-5 py-3.5 text-right sm:px-6">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {data.recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-14 text-center">
                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground/60">
                          <ShoppingCart className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">
                          No orders yet.
                        </p>
                      </td>
                    </tr>
                  )}
                  {data.recentOrders.map((order) => {
                    const customer =
                      typeof order.userId === "object" ? order.userId : null;
                    const customerName = customer?.username || "Customer";
                    const status = ORDER_STATUS_STYLES[order.orderStatus];
                    const StatusIcon = status.icon;
                    return (
                      <tr
                        key={order._id}
                        className="transition-colors duration-150 hover:bg-muted/40"
                      >
                        <td className="px-5 py-4 sm:px-6">
                          <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/40 px-2 py-1 font-mono text-xs font-semibold text-foreground">
                            ORD-{order._id.slice(-4).toUpperCase()}
                          </span>
                        </td>
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-700 ring-1 ring-blue-600/15 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/20">
                              {customerName.charAt(0).toUpperCase()}
                            </span>
                            <span className="font-medium text-foreground">
                              {customerName}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground sm:px-6">
                          {formatOrderDate(order.createdAt)}
                        </td>
                        <td className="px-5 py-4 sm:px-6">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${status.cls}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {status.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold tabular-nums text-foreground sm:px-6">
                          ${order.totalAmount.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34, ease: EASE_OUT }}
            className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/20 p-5 sm:p-6">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  New Users
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Most recent sign-ups.
                </p>
              </div>
              <Link to={superAdminPath("users")} className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="group h-9 gap-1 rounded-xl border-border/80 bg-background/80 px-3.5 text-xs font-semibold hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                >
                  View All
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </Link>
            </div>

            <div className="flex-1 divide-y divide-border/60">
              {data.recentUsers.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center px-6 py-14 text-center">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground/60">
                    <Users className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">
                    No users yet.
                  </p>
                </div>
              )}
              {data.recentUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-muted/40 sm:px-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm ring-2 ring-background">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.username}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${ROLE_STYLES[user.role]}`}
                  >
                    {user.role.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}
