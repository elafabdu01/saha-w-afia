"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import {
  ArrowUpRight,
  BellOff,
  CalendarClock,
  CalendarDays,
  CheckCheck,
  FileText,
  Info,
  MapPin,
  RefreshCw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAppRouter } from "@/core/router";
import { timeAgo } from "@/core/utils/format";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
import { useEvents } from "@/features/events/hooks";
import { useMarkRead, useNotifications } from "../hooks";
import type { AppNotification } from "../api";

const TYPE_META: Record<AppNotification["type"], { icon: LucideIcon; chip: string }> = {
  appointment: { icon: CalendarClock, chip: "bg-[#2196f3]/12 text-[#1976d2] dark:bg-[#64b5f6]/15 dark:text-[#64b5f6]" },
  record: { icon: FileText, chip: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400" },
  event: { icon: CalendarDays, chip: "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400" },
  system: { icon: Info, chip: "bg-muted text-muted-foreground" },
};

function NotificationsTab() {
  const { data, isLoading, isError, isFetching, refetch } = useNotifications();
  const markRead = useMarkRead();
  const items = data?.items ?? [];
  const unread = items.filter((n) => !n.read).length;

  if (isError) {
    return <ErrorState title="Couldn't load notifications" onRetry={() => refetch()} />;
  }
  if (isLoading) {
    return (
      <ul className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="rounded-xl border p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="size-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-72" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  }
  if (!items.length) {
    return (
      <EmptyState
        icon={BellOff}
        title="You're all caught up"
        description="Appointment reminders and health-event alerts will land here."
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {unread > 0 ? (
            <>
              <span className="font-medium text-foreground">{unread} unread</span> · tap a
              notification to mark it read
            </>
          ) : (
            "Everything is marked as read."
          )}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} aria-label="Refresh notifications">
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} aria-hidden /> Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={unread === 0 || markRead.isPending}
            onClick={() => markRead.mutate({ all: true })}
          >
            <CheckCheck className="size-4" aria-hidden /> Mark all read
          </Button>
        </div>
      </div>

      <ul className="space-y-2">
        {items.map((n) => {
          const meta = TYPE_META[n.type];
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => !n.read && markRead.mutate({ id: n.id })}
                aria-label={`${n.title}${n.read ? "" : " (unread — tap to mark read)"}`}
                className={cn(
                  "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors",
                  n.read
                    ? "bg-card hover:bg-accent/50"
                    : "border-primary/30 bg-primary/5 hover:bg-primary/10"
                )}
              >
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", meta.chip)}>
                  <meta.icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("text-sm", n.read ? "font-medium" : "font-semibold")}>
                      {n.title}
                    </span>
                    {!n.read && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="unread" />}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{timeAgo(n.date)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EventsTab() {
  const { data, isLoading, isError, refetch } = useEvents();
  const events = data?.items ?? [];

  if (isError) {
    return <ErrorState title="Couldn't load health events" onRetry={() => refetch()} />;
  }
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-3 h-4 w-64" />
            <Skeleton className="mt-4 h-4 w-52" />
          </Card>
        ))}
      </div>
    );
  }
  if (!events.length) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="No health events scheduled"
        description="Camps, drives and workshops will be announced here."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {events.map((e) => (
        <a
          key={e.id}
          href={`#/events/${e.id}`}
          className="group rounded-2xl border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <CalendarDays className="size-5" aria-hidden />
            </span>
            <Badge variant="outline" className="font-normal tabular-nums">
              {format(parseISO(e.date), "d MMM · HH:mm")}
            </Badge>
            <ArrowUpRight
              className="ml-auto size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden
            />
          </div>
          <h3 className="mt-3 font-semibold leading-snug">{e.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">by {e.organizer}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> {e.address}
          </p>
        </a>
      ))}
    </div>
  );
}

export default function NotificationsPage() {
  const { query } = useAppRouter();
  // Derived: the query param selects the initial tab (dashboard's Events tile),
  // while a manual click takes over until the query changes again.
  const requested = query.get("tab") === "events" ? "events" : "notifications";
  const [manualTab, setManualTab] = useState<string | null>(null);
  const tab = manualTab ?? requested;
  const setTab = (v: string) => setManualTab(v);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Reminders, record updates and health events — the app's two tabs, upgraded."
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="notifications" className="flex-1 sm:flex-none">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="events" className="flex-1 sm:flex-none">
            Health Events
          </TabsTrigger>
        </TabsList>
        <TabsContent value="notifications" className="mt-4">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="events" className="mt-4">
          <EventsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
