import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  ChevronRight,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Ticket,
  UserCheck,
} from "lucide-react";
import { PageTransition } from "../components/layout/PageTransition";
import { Button } from "../components/ui/button";
import { onSupportEvent } from "../features/support/supportEvents";
import { timeAgo } from "../features/support/constants";
import { notificationService } from "../services";
import { getApiErrorMessage } from "../lib/errors";
import { useAppDispatch } from "../hooks/useRedux";
import { setUnreadCount } from "../redux/slices/notificationSlice";
import { showError } from "../redux/slices/uiSlice";
import { cn } from "../lib/utils";
import type { AppNotification } from "../types/support";

type FilterTab = "all" | "unread";

const ICONS: Record<string, typeof Bell> = {
  support_new_ticket: Ticket,
  support_assigned: UserCheck,
  support_agent_reply: MessageSquare,
  support_customer_reply: MessageSquare,
};

const ICON_STYLES: Record<string, string> = {
  support_new_ticket:
    "bg-blue-500/10 text-blue-600 ring-blue-500/15 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-400/20",
  support_assigned:
    "bg-purple-500/10 text-purple-600 ring-purple-500/15 dark:bg-purple-900/30 dark:text-purple-400 dark:ring-purple-400/20",
  support_agent_reply:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-400/20",
  support_customer_reply:
    "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:bg-amber-900/30 dark:text-amber-400 dark:ring-amber-400/20",
};

const TYPE_LABELS: Record<string, string> = {
  support_new_ticket: "New ticket",
  support_assigned: "Assignment",
  support_agent_reply: "Support reply",
  support_customer_reply: "Customer reply",
};

export function Notifications() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const load = useCallback(
    (target: number, append: boolean) =>
      notificationService
        .list(target)
        .then((result) => {
          setItems((list) =>
            append ? [...list, ...result.items] : result.items,
          );
          setPage(result.pagination.page);
          setPages(result.pagination.pages);
          dispatch(setUnreadCount(result.unreadCount));
        })
        .catch((error: unknown) => {
          dispatch(
            showError(
              getApiErrorMessage(error, "Unable to load notifications."),
            ),
          );
        })
        .finally(() => {
          setIsLoading(false);
          setIsRefreshing(false);
          setIsLoadingMore(false);
        }),
    [dispatch],
  );

  useEffect(() => {
    void load(1, false);
    return onSupportEvent<AppNotification>("notification", (note) =>
      setItems((list) =>
        list.some((n) => n._id === note._id) ? list : [note, ...list],
      ),
    );
  }, [load]);

  const refresh = () => {
    if (isRefreshing || isLoading) return;
    setIsRefreshing(true);
    void load(1, false);
  };

  const loadMore = () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    void load(page + 1, true);
  };

  const open = async (note: AppNotification) => {
    if (!note.isRead) {
      setItems((list) =>
        list.map((n) => (n._id === note._id ? { ...n, isRead: true } : n)),
      );
      notificationService
        .markRead(note._id)
        .then((count) => dispatch(setUnreadCount(count)))
        .catch(() => undefined);
    }
    if (note.link) navigate(note.link);
  };

  const markAll = async () => {
    setIsMarkingAll(true);
    try {
      await notificationService.markAllRead();
      setItems((list) => list.map((n) => ({ ...n, isRead: true })));
      dispatch(setUnreadCount(0));
    } catch (error) {
      dispatch(
        showError(getApiErrorMessage(error, "Unable to update notifications.")),
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const unreadCount = useMemo(
    () => items.filter((n) => !n.isRead).length,
    [items],
  );
  const hasUnread = unreadCount > 0;

  const visibleItems = useMemo(
    () => (filter === "unread" ? items.filter((n) => !n.isRead) : items),
    [items, filter],
  );

  return (
    <PageTransition>
      <div className="container mx-auto max-w-screen-md px-4 py-10 sm:px-6">
        {/* Flat Page Header */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Bell className="h-3.5 w-3.5" />
              Updates &amp; Alerts
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Notifications
              </h1>
              {hasUnread && (
                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
                  {unreadCount} new
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Order and support updates in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isRefreshing || isLoading}
              onClick={refresh}
              aria-label="Refresh notifications"
              className="gap-1.5 rounded-xl shadow-xs"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
              />
              Refresh
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasUnread || isMarkingAll}
              onClick={() => void markAll()}
              className="gap-2 rounded-xl shadow-xs"
            >
              {isMarkingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4" />
              )}
              Mark all as read
            </Button>
          </div>
        </header>

        {/* Single Unified Notification Inbox Card */}
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
          {/* Integrated Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/25 px-4 py-3 sm:px-5">
            <div
              role="tablist"
              aria-label="Filter notifications"
              className="inline-flex rounded-xl bg-muted/70 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                onClick={() => setFilter("all")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  filter === "all"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                All
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                    filter === "all"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {items.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={filter === "unread"}
                onClick={() => setFilter("unread")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  filter === "unread"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Unread
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                    hasUnread
                      ? "bg-blue-500/15 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
                      : "text-muted-foreground",
                  )}
                >
                  {unreadCount}
                </span>
              </button>
            </div>

            {!isLoading && items.length > 0 && (
              <span className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {visibleItems.length}
                </span>{" "}
                {visibleItems.length === 1 ? "update" : "updates"}
              </span>
            )}
          </div>

          {/* Content Area */}
          {isLoading ? (
            <ul className="divide-y divide-border/60" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-start gap-4 p-4 sm:px-5">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-muted/70" />
                  <div className="min-w-0 flex-1 space-y-2 py-0.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="h-4 w-48 animate-pulse rounded-md bg-muted/70" />
                      <div className="h-3 w-14 animate-pulse rounded-md bg-muted/60" />
                    </div>
                    <div className="h-3 w-4/5 animate-pulse rounded-md bg-muted/50" />
                  </div>
                </li>
              ))}
            </ul>
          ) : items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/80">
                <Sparkles className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-semibold text-foreground">
                You&apos;re all caught up
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                No new notifications right now. Check back later!
              </p>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                <CheckCheck className="h-5 w-5" />
              </div>
              <p className="font-semibold text-foreground">
                No unread notifications
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Every loaded notification has already been read.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilter("all")}
                className="mt-4 rounded-xl"
              >
                Show all notifications
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {visibleItems.map((note) => {
                const Icon = ICONS[note.type] ?? Bell;
                const iconStyle =
                  ICON_STYLES[note.type] ??
                  "bg-blue-500/10 text-blue-600 ring-blue-500/15 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-400/20";
                const typeLabel = TYPE_LABELS[note.type];

                return (
                  <li key={note._id}>
                    <button
                      type="button"
                      onClick={() => void open(note)}
                      className={cn(
                        "group flex w-full items-start gap-3.5 border-l-2 p-4 text-left transition-colors hover:bg-muted/40 sm:gap-4 sm:px-5",
                        !note.isRead
                          ? "border-l-blue-600 bg-blue-500/[0.03] dark:border-l-blue-400 dark:bg-blue-500/[0.06]"
                          : "border-l-transparent",
                      )}
                    >
                      {/* Type Icon */}
                      <div
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-150 group-hover:scale-105",
                          iconStyle,
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-sm leading-snug tracking-tight",
                                !note.isRead
                                  ? "font-semibold text-foreground"
                                  : "font-medium text-foreground/85",
                              )}
                            >
                              {note.title}
                            </p>
                          </div>
                          <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
                            {timeAgo(note.createdAt)}
                          </span>
                        </div>

                        {note.body && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {note.body}
                          </p>
                        )}

                        {typeLabel && (
                          <p className="mt-2 text-[11px] font-medium text-muted-foreground/85">
                            {typeLabel}
                          </p>
                        )}
                      </div>

                      {/* Unread Dot / Navigation Hint */}
                      <div className="mt-1 flex shrink-0 items-center gap-2 self-center sm:self-start">
                        {!note.isRead && (
                          <span
                            className="h-2 w-2 rounded-full bg-blue-600 ring-4 ring-blue-600/15 dark:bg-blue-400 dark:ring-blue-400/20"
                            aria-label="Unread notification"
                          />
                        )}
                        {note.link && (
                          <ChevronRight className="h-4 w-4 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground" />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Integrated Footer / Pagination */}
          {!isLoading && items.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
              <span className="text-xs text-muted-foreground">
                Page <span className="font-semibold text-foreground">{page}</span>{" "}
                of <span className="font-semibold text-foreground">{pages}</span>
              </span>

              {page < pages ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoadingMore}
                  onClick={loadMore}
                  className="gap-2 rounded-xl font-medium shadow-xs"
                >
                  {isLoadingMore && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Load more notifications
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">
                  All notifications loaded
                </span>
              )}
            </div>
          )}
        </section>
      </div>
    </PageTransition>
  );
}
