import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Archive,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Filter,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  Reply,
  Search,
  Send,
  Tag,
  X,
} from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import {
  contactService,
  type ContactMessageItem,
  type ContactStatus,
} from "../../services/contactService";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const STATUS_BADGE: Record<
  ContactStatus,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
    dotCls: string;
    badgeCls: string;
  }
> = {
  new: {
    label: "New",
    variant: "default",
    dotCls: "bg-primary-foreground",
    badgeCls: "border-transparent shadow-sm",
  },
  in_progress: {
    label: "In Progress",
    variant: "secondary",
    dotCls: "bg-amber-500",
    badgeCls:
      "border border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  },
  resolved: {
    label: "Resolved",
    variant: "outline",
    dotCls: "bg-emerald-500",
    badgeCls:
      "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  archived: {
    label: "Archived",
    variant: "outline",
    dotCls: "bg-slate-400",
    badgeCls: "border-border/80 bg-muted/60 text-muted-foreground",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  general: "General Inquiry",
  order_inquiry: "Order & Shipping",
  returns_refunds: "Returns & Refunds",
  product_question: "Product Question",
  partnership: "Partnerships",
  feedback: "Feedback",
  other: "Other",
};

const SUMMARY_CARDS: Array<{
  key: ContactStatus;
  label: string;
  icon: typeof Mail;
  iconCls: string;
  featured?: boolean;
}> = [
  {
    key: "new",
    label: "New",
    icon: Mail,
    iconCls: "bg-primary/10 text-primary ring-primary/15",
    featured: true,
  },
  {
    key: "in_progress",
    label: "In Progress",
    icon: Clock,
    iconCls:
      "bg-amber-50 text-amber-600 ring-amber-600/15 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-400/20",
  },
  {
    key: "resolved",
    label: "Resolved",
    icon: CheckCircle2,
    iconCls:
      "bg-emerald-50 text-emerald-600 ring-emerald-600/15 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-400/20",
  },
  {
    key: "archived",
    label: "Archived",
    icon: Archive,
    iconCls:
      "bg-slate-100 text-slate-600 ring-slate-600/15 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-400/20",
  },
];

function formatShortDate(dateValue: string) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function AdminContactMessages() {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [selected, setSelected] = useState<ContactMessageItem | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({
    new: 0,
    in_progress: 0,
    resolved: 0,
    archived: 0,
  });

  const loadMessages = useCallback(async () => {
    setIsLoading(true);

    try {
      const res = await contactService.getAdminMessages({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        limit: 30,
      });

      setMessages(res.data);
      setStatusCounts(res.statusCounts || {});

      if (selected) {
        const updatedSelected = res.data.find((m) => m._id === selected._id);

        if (updatedSelected) setSelected(updatedSelected);
      }
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, categoryFilter, selected]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMessages();
    }, 250);

    return () => clearTimeout(timer);
  }, [loadMessages]);

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    setFeedback(null);
    await contactService.updateStatus(id, status);
    setMessages((prev) =>
      prev.map((m) => (m._id === id ? { ...m, status } : m)),
    );
    if (selected?._id === id) {
      setSelected((prev) => (prev ? { ...prev, status } : null));
    }
    setFeedback("Status updated.");
  };

  const handleReply = async () => {
    if (!selected || replyText.trim().length < 3) return;
    setIsReplying(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await contactService.replyToMessage(
        selected._id,
        replyText.trim(),
      );
      const updated = res.data as ContactMessageItem;
      setMessages((prev) =>
        prev.map((m) => (m._id === updated._id ? updated : m)),
      );
      setSelected(updated);
      setReplyText("");
      setFeedback(res.message || "Reply emailed to customer and saved.");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        "Failed to send email reply. Please check SMTP configuration.";
      setErrorMsg(msg);
    } finally {
      setIsReplying(false);
    }
  };

  const hasActiveFilters = Boolean(
    search.trim() || statusFilter || categoryFilter,
  );
  const trimmedReplyLength = replyText.trim().length;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setCategoryFilter("");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
              {(statusCounts.new || 0) > 0 && (
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
              )}
              Customer Support Inbox
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Contact Messages
            </h1>
            <p className="text-sm text-muted-foreground">
              Review, manage, and reply to inquiries from the Contact Us page.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={loadMessages}
            disabled={isLoading}
            className="h-10 shrink-0 gap-2 rounded-xl border-border/80 bg-background/80 px-4 font-medium shadow-sm transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary active:scale-[0.98]"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin text-primary" : ""}`}
            />
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </motion.div>

      {/* Interactive Status Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card, i) => {
          const isActive = statusFilter === card.key;
          const count = statusCounts[card.key] || 0;
          const Icon = card.icon;
          return (
            <motion.button
              key={card.key}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05, ease: EASE_OUT }}
              onClick={() =>
                setStatusFilter((prev) => (prev === card.key ? "" : card.key))
              }
              aria-pressed={isActive}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                isActive
                  ? "border-primary bg-primary/[0.04] ring-1 ring-primary/25"
                  : card.featured
                    ? "border-primary/25 bg-gradient-to-br from-primary/[0.06] via-card to-card hover:border-primary/40"
                    : "border-border/70 bg-card hover:border-border"
              }`}
            >
              {card.featured && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60"
                />
              )}

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {card.label}
                    </p>
                    {isActive && (
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
                    {count}
                  </p>
                </div>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${card.iconCls}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT }}
        className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm sm:p-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="group relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
            />
            <Input
              placeholder="Search by name, email, subject, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl border-border/80 bg-background/60 pl-10 pr-9 transition-all duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex md:items-center">
            <div className="group relative">
              <Filter
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
              />
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-10 w-full appearance-none rounded-xl border border-border/80 bg-background/60 pl-9 pr-9 text-sm text-foreground transition-all duration-200 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 md:w-[165px]"
              >
                <option value="" className="bg-background text-foreground">
                  All Statuses
                </option>
                <option value="new" className="bg-background text-foreground">
                  New
                </option>
                <option
                  value="in_progress"
                  className="bg-background text-foreground"
                >
                  In Progress
                </option>
                <option
                  value="resolved"
                  className="bg-background text-foreground"
                >
                  Resolved
                </option>
                <option
                  value="archived"
                  className="bg-background text-foreground"
                >
                  Archived
                </option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
            </div>

            <div className="group relative">
              <Tag
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
              />
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="flex h-10 w-full appearance-none rounded-xl border border-border/80 bg-background/60 pl-9 pr-9 text-sm text-foreground transition-all duration-200 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 md:w-[190px]"
              >
                <option value="" className="bg-background text-foreground">
                  All Categories
                </option>
                {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                  <option
                    key={val}
                    value={val}
                    className="bg-background text-foreground"
                  >
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-10 shrink-0 rounded-xl px-3 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground sm:col-span-2 md:col-span-1"
              >
                <X className="mr-1.5 h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Split View: List + Details */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Message List */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
          className="space-y-3 lg:col-span-5"
        >
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Messages
            </p>
            {!isLoading && (
              <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                {messages.length}
              </span>
            )}
          </div>

          <div className="space-y-2.5 lg:max-h-[680px] lg:overflow-y-auto lg:pr-1">
            {isLoading ? (
              <div
                className="space-y-2.5"
                aria-busy="true"
                aria-label="Loading messages"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <Card
                    key={idx}
                    className="rounded-2xl border-border/70 bg-card shadow-sm"
                  >
                    <CardContent className="space-y-3 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                            <div className="h-2.5 w-24 animate-pulse rounded bg-muted/70" />
                          </div>
                        </div>
                        <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-3 w-full animate-pulse rounded bg-muted/70" />
                        <div className="h-3 w-3/4 animate-pulse rounded bg-muted/50" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <Card className="rounded-2xl border-dashed border-border/80 bg-card/60 shadow-none">
                <CardContent className="flex flex-col items-center justify-center p-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground/60">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    No contact messages found.
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                    {hasActiveFilters
                      ? "Try adjusting your search or filter criteria."
                      : "New customer inquiries will appear here as they arrive."}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="mt-4 h-9 rounded-xl px-4 text-xs font-semibold"
                    >
                      Clear filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              messages.map((item) => {
                const badge = STATUS_BADGE[item.status] || STATUS_BADGE.new;
                const isSelected = selected?._id === item._id;
                const initial = (item.name || "?")
                  .trim()
                  .charAt(0)
                  .toUpperCase();
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setFeedback(null);
                      setErrorMsg(null);
                    }}
                    className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isSelected
                        ? "border-primary/60 bg-primary/[0.05] shadow-md shadow-primary/[0.06]"
                        : "border-border/70 bg-card shadow-sm hover:-translate-y-0.5 hover:border-primary/30 hover:bg-accent/40 hover:shadow-md"
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-primary"
                      />
                    )}

                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-primary/10 text-primary ring-1 ring-primary/15"
                        }`}
                      >
                        {initial}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-1 text-sm font-semibold text-foreground">
                            {item.subject}
                          </p>
                          <Badge
                            variant={badge.variant}
                            className={`shrink-0 gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.badgeCls}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${badge.dotCls}`}
                            />
                            {badge.label}
                          </Badge>
                        </div>

                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/85">
                            {item.name}
                          </span>{" "}
                          • {item.email}
                        </p>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            <Tag className="h-2.5 w-2.5" />
                            {CATEGORY_LABELS[item.category] || item.category}
                          </span>
                          <span className="text-[11px] tabular-nums text-muted-foreground">
                            {formatShortDate(item.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.div>

        {/* Right Column: Message Details & Reply */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.22, ease: EASE_OUT }}
          className="lg:sticky lg:top-24 lg:col-span-7"
        >
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
              >
                <Card className="overflow-hidden rounded-2xl border-border/70 bg-card shadow-lg shadow-black/[0.03] dark:shadow-black/30">
                  <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-primary/50 via-primary to-primary/50"
                  />
                  <CardContent className="space-y-6 p-5 sm:p-7">
                    {/* Message Header */}
                    <div className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-2.5">
                        <h2 className="text-xl font-bold leading-snug tracking-tight text-foreground">
                          {selected.subject}
                        </h2>

                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-1 ring-primary/15">
                            {(selected.name || "?")
                              .trim()
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <p className="min-w-0 truncate text-sm text-muted-foreground">
                            From{" "}
                            <span className="font-semibold text-foreground">
                              {selected.name}
                            </span>{" "}
                            (
                            <a
                              href={`mailto:${selected.email}`}
                              className="text-primary hover:underline underline-offset-2"
                            >
                              {selected.email}
                            </a>
                            )
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 font-medium">
                            <Tag className="h-3 w-3 text-primary" />
                            {CATEGORY_LABELS[selected.category] ||
                              selected.category}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 tabular-nums">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {new Date(selected.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="relative shrink-0 self-start">
                        <select
                          aria-label="Update message status"
                          value={selected.status}
                          onChange={(e) =>
                            handleStatusChange(
                              selected._id,
                              e.target.value as ContactStatus,
                            )
                          }
                          className="h-9 appearance-none rounded-xl border border-border/80 bg-background pl-3.5 pr-9 text-xs font-semibold text-foreground shadow-sm transition-all duration-200 hover:border-primary/40 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                        >
                          <option
                            value="new"
                            className="bg-background text-foreground"
                          >
                            New
                          </option>
                          <option
                            value="in_progress"
                            className="bg-background text-foreground"
                          >
                            In Progress
                          </option>
                          <option
                            value="resolved"
                            className="bg-background text-foreground"
                          >
                            Resolved
                          </option>
                          <option
                            value="archived"
                            className="bg-background text-foreground"
                          >
                            Archived
                          </option>
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                        />
                      </div>
                    </div>

                    {/* Customer Message */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Customer Message
                      </p>
                      <div className="whitespace-pre-wrap rounded-xl border border-border/60 bg-muted/35 p-4 text-sm leading-relaxed text-foreground sm:p-5">
                        {selected.message}
                      </div>
                    </div>

                    {/* Previous Reply */}
                    {selected.adminReply && (
                      <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/[0.06] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                            <Reply className="h-3.5 w-3.5" />
                            Previous Reply
                          </span>
                          {selected.repliedAt && (
                            <span className="text-[11px] tabular-nums text-muted-foreground">
                              {new Date(selected.repliedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                          {selected.adminReply}
                        </p>
                      </div>
                    )}

                    {/* Status Feedback & Error Banners */}
                    <AnimatePresence mode="wait">
                      {feedback && (
                        <motion.div
                          key="reply-feedback"
                          role="status"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/[0.08] px-3.5 py-3 text-xs font-medium text-foreground"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span className="flex-1 leading-relaxed">
                            {feedback}
                          </span>
                          <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={() => setFeedback(null)}
                            className="rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      )}

                      {errorMsg && (
                        <motion.div
                          key="reply-error"
                          role="alert"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span className="flex-1 leading-relaxed">
                            {errorMsg}
                          </span>
                          <button
                            type="button"
                            aria-label="Dismiss error"
                            onClick={() => setErrorMsg(null)}
                            className="rounded-md p-0.5 text-destructive/70 transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Reply Composer */}
                    <div className="space-y-3 border-t border-border/70 pt-5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="admin-reply-textarea"
                          className="text-sm font-semibold text-foreground"
                        >
                          Reply to {selected.name}
                        </label>
                        <span
                          className={`text-[11px] tabular-nums transition-colors ${
                            trimmedReplyLength > 0 && trimmedReplyLength < 3
                              ? "text-amber-600 dark:text-amber-400"
                              : trimmedReplyLength >= 3
                                ? "text-primary"
                                : "text-muted-foreground"
                          }`}
                        >
                          {trimmedReplyLength > 0
                            ? `${trimmedReplyLength} / 3+ chars`
                            : "Min 3 characters"}
                        </span>
                      </div>

                      <textarea
                        id="admin-reply-textarea"
                        rows={4}
                        placeholder="Write your reply (will be emailed to the customer)..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex min-h-[120px] w-full resize-y rounded-xl border border-border/80 bg-background/60 px-3.5 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground transition-all duration-200 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                      />

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-muted-foreground">
                          This response will be sent directly to{" "}
                          {selected.email}.
                        </p>
                        <Button
                          onClick={handleReply}
                          disabled={isReplying || trimmedReplyLength < 3}
                          className="group h-10 w-full shrink-0 rounded-xl px-5 font-semibold shadow-md shadow-primary/20 transition-all duration-200 hover:shadow-primary/30 active:scale-[0.99] disabled:opacity-60 sm:w-auto"
                        >
                          {isReplying ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Sending Reply...
                            </>
                          ) : (
                            <>
                              <Send className="mr-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              Send Email Reply
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="empty-selection"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="rounded-2xl border-dashed border-border/80 bg-card/60 shadow-none">
                  <CardContent className="flex min-h-[380px] flex-col items-center justify-center p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                      <MessageSquare className="h-7 w-7" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                      Select a message to view details and reply
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground">
                      Pick any inquiry from the list on the left to read the
                      full conversation, update its status, or send an email
                      reply.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
