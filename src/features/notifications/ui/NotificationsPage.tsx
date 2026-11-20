"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  ArrowUpRight,
  Baby,
  BellOff,
  Brain,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  FileText,
  Hand,
  Heart,
  HeartPulse,
  Info,
  MapPin,
  RefreshCw,
  Ribbon,
  ShieldCheck,
  Syringe,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAppRouter } from "@/core/router";
import { useI18n } from "@/core/i18n";
import { useAuthStore } from "@/core/store/auth";
import { timeAgo, formatDate } from "@/core/utils/format";
import { useEvents } from "@/features/events/hooks";
import { useMarkRead, useNotifications } from "../hooks";
import type { AppNotification } from "../api";
import { useAccessRequests, useDecideAccess } from "@/features/requests/hooks";
import { AWARENESS_DAYS, awarenessDayContent, type AwarenessDay } from "@/shared/content/awarenessDays";

const TYPE_META: Record<AppNotification["type"], { icon: LucideIcon; chip: string }> = {
  appointment: { icon: CalendarClock, chip: "bg-[#2196f3]/12 text-[#1976d2] dark:bg-[#64b5f6]/15 dark:text-[#64b5f6]" },
  record: { icon: FileText, chip: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400" },
  event: { icon: CalendarDays, chip: "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400" },
  system: { icon: Info, chip: "bg-muted text-muted-foreground" },
  request: { icon: UserCheck, chip: "bg-[#7c3aed]/12 text-[#7c3aed] dark:bg-[#c084fc]/15 dark:text-[#c084fc]" },
};

const DAY_ICONS: Record<AwarenessDay["icon"], LucideIcon> = {
  heart: HeartPulse,
  ribbon: Ribbon,
  women: Heart,
  children: Baby,
  diabetes: Syringe,
  malaria: CircleDashed,
  immunization: ShieldCheck,
  hand: Hand,
  mental: Brain,
};

function NotificationsTab() {
  const { t } = useI18n();
  const { data, isLoading, isError, isFetching, refetch } = useNotifications();
  const markRead = useMarkRead();
  const items = data?.items ?? [];
  const unread = items.filter((n) => !n.read).length;

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <BellOff className="mx-auto size-8 text-muted-foreground/50" aria-hidden />
        <p className="mt-2 text-sm text-muted-foreground">{t("notifications.couldnLoad")}</p>
        <Button className="mt-3" variant="outline" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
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
      <div className="rounded-xl border border-dashed px-6 py-16 text-center">
        <BellOff className="mx-auto size-10 text-muted-foreground/50" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold">{t("notifications.emptyTitle")}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {t("notifications.emptyDesc")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {unread > 0 ? (
            <>
              <span className="font-medium text-foreground">{t("notifications.unread", { n: unread })}</span> ·{" "}
              {t("notifications.tapToRead")}
            </>
          ) : (
            t("notifications.allRead")
          )}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} aria-label={t("common.refresh")}>
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} aria-hidden /> {t("common.refresh")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={unread === 0 || markRead.isPending}
            onClick={() => markRead.mutate({ all: true })}
          >
            <CheckCheck className="size-4" aria-hidden /> {t("notifications.markAllRead")}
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
                aria-label={n.title}
                className={cn(
                  "flex w-full items-start gap-4 rounded-xl border p-4 text-start transition-colors",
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
  const { t } = useI18n();
  const { data, isLoading, isError, refetch } = useEvents();
  const events = data?.items ?? [];

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <CalendarDays className="mx-auto size-8 text-muted-foreground/50" aria-hidden />
        <p className="mt-2 text-sm text-muted-foreground">{t("notifications.couldnLoadEvents")}</p>
        <Button className="mt-3" variant="outline" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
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
      <div className="rounded-xl border border-dashed px-6 py-16 text-center">
        <CalendarDays className="mx-auto size-10 text-muted-foreground/50" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold">{t("notifications.eventsTitle")}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {t("notifications.eventsEmpty")}
        </p>
      </div>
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
              className="ms-auto size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden
            />
          </div>
          <h3 className="mt-3 font-semibold leading-snug">{e.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("notifications.by", { organizer: e.organizer })}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> {e.address}
          </p>
        </a>
      ))}
    </div>
  );
}

/** Health-awareness-days calendar. */
function AwarenessDaysTab() {
  const { t, lang } = useI18n();
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));

  const dayFor = (date: Date) => {
    const mmdd = format(date, "MM-dd");
    return AWARENESS_DAYS.find((d) => d.date === mmdd) ?? null;
  };

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 6 }); // Sudan week starts Saturday
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 6 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const upcoming = useMemo(() => {
    const now = new Date();
    const withDate = AWARENESS_DAYS.map((d) => {
      const [mm, dd] = d.date.split("-").map(Number);
      let date = new Date(now.getFullYear(), mm - 1, dd);
      if (date < startOfMonth(now)) date = new Date(now.getFullYear() + 1, mm - 1, dd);
      return { day: d, date, content: awarenessDayContent(d, lang) };
    });
    return withDate.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 4);
  }, [lang]);

  const weekDays = useMemo(() => {
    const base = startOfWeek(new Date(), { weekStartsOn: 6 });
    return Array.from({ length: 7 }, (_, i) =>
      format(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i), "EEEEE", { locale: lang === "ar" ? undefined : undefined })
    );
  }, [lang]);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-semibold">
              {format(cursor, "MMMM yyyy", { locale: lang === "ar" ? undefined : undefined })}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("awarenessDays.calendarHint")}</p>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" aria-label={t("common.prev")} onClick={() => setCursor((c) => subMonths(c, 1))}>
              <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCursor(startOfMonth(new Date()))}>
              {t("awarenessDays.today")}
            </Button>
            <Button variant="outline" size="icon" aria-label={t("common.next")} onClick={() => setCursor((c) => addMonths(c, 1))}>
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {weekDays.map((d, i) => (
            <span key={i} className="pb-1 text-[11px] font-medium text-muted-foreground">
              {d}
            </span>
          ))}
          {days.map((date) => {
            const day = dayFor(date);
            const inMonth = isSameMonth(date, cursor);
            const isToday = isSameDay(date, new Date());
            const Icon = day ? DAY_ICONS[day.icon] : null;
            return (
              <div
                key={date.toISOString()}
                title={day ? `${awarenessDayContent(day, lang).title} — ${awarenessDayContent(day, lang).note}` : undefined}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center rounded-lg border text-xs tabular-nums",
                  inMonth ? "bg-card" : "bg-muted/40 text-muted-foreground/50",
                  isToday && "border-primary/60 font-semibold",
                  day && "border-emerald-500/40 bg-emerald-500/10"
                )}
              >
                {Icon ? (
                  <Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                ) : null}
                <span className={cn("mt-0.5", isToday && "text-primary")}>{format(date, "d")}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">{t("awarenessDays.upcoming")}</h3>
        {upcoming.map(({ day, date, content }) => {
          const Icon = DAY_ICONS[day.icon];
          const daysLeft = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
          const when =
            daysLeft <= 0
              ? t("awarenessDays.todayLabel")
              : daysLeft <= 31
                ? t("awarenessDays.daysUntil", { n: daysLeft })
                : daysLeft <= 90
                  ? t("awarenessDays.weeksUntil", { n: Math.round(daysLeft / 7) })
                  : t("awarenessDays.monthsUntil", { n: Math.round(daysLeft / 30) });
          return (
            <div key={day.key} className="rounded-2xl border p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-tight">{content.title}</p>
                  <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                    {format(date, "d MMMM", { locale: undefined })} · {when}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{content.note}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Patient-side access requests (approve / deny / revoke). */
function RequestsTab() {
  const { t } = useI18n();
  const decide = useDecideAccess();
  const { data, isLoading, isError, refetch } = useAccessRequests();
  const items = data?.items ?? [];
  const pending = items.filter((r) => r.status === "PENDING");
  const approved = items.filter((r) => r.status === "APPROVED");
  const denied = items.filter((r) => r.status === "DENIED" || r.status === "REVOKED");

  if (isError) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <UserX className="mx-auto size-8 text-muted-foreground/50" aria-hidden />
        <p className="mt-2 text-sm text-muted-foreground">{t("requests.approveFail")}</p>
        <Button className="mt-3" variant="outline" size="sm" onClick={() => refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section aria-label={t("requests.pendingTitle")} className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">{t("requests.pendingTitle")}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("requests.pendingDesc")}</p>
        </div>
        {!pending.length ? (
          <div className="rounded-xl border border-dashed px-6 py-10 text-center">
            <UserCheck className="mx-auto size-8 text-muted-foreground/50" aria-hidden />
            <p className="mt-2 text-sm font-medium">{t("requests.emptyPending")}</p>
            <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
              {t("requests.emptyPendingDesc")}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#7c3aed]/12 text-[#7c3aed] dark:bg-[#c084fc]/15 dark:text-[#c084fc]">
                  <UserCheck className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">{r.doctorName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("requests.requestedOn", { date: formatDate(r.requestedAt) })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={decide.isPending}
                    onClick={() =>
                      decide.mutate(
                        { id: r.id, decision: "DENY" },
                        {
                          onSuccess: () =>
                            toastDeny(r.doctorName),
                        }
                      )
                    }
                  >
                    <X className="size-4" aria-hidden /> {t("requests.deny")}
                  </Button>
                  <Button
                    size="sm"
                    disabled={decide.isPending}
                    onClick={() =>
                      decide.mutate(
                        { id: r.id, decision: "APPROVE" },
                        { onSuccess: () => toastApprove(r.doctorName) }
                      )
                    }
                  >
                    <Check className="size-4" aria-hidden /> {t("requests.approve")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label={t("requests.approvedTitle")} className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">{t("requests.approvedTitle")}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("requests.approvedDesc")}</p>
        </div>
        {!approved.length ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-xs text-muted-foreground">
            {t("requests.emptyGranted")}
          </p>
        ) : (
          <ul className="space-y-2">
            {approved.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                  <UserCheck className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">{r.doctorName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("requests.requestedOn", { date: formatDate(r.requestedAt) })}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={decide.isPending}
                  onClick={() =>
                    decide.mutate(
                      { id: r.id, decision: "REVOKE" },
                      { onSuccess: () => toastRevoke(r.doctorName) }
                    )
                  }
                >
                  {t("requests.revoke")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!!denied.length && (
        <section aria-label={t("requests.deniedTitle")} className="space-y-3">
          <h3 className="text-sm font-semibold">{t("requests.deniedTitle")}</h3>
          <ul className="space-y-2">
            {denied.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed p-4 opacity-75">
                <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <UserX className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">{r.doctorName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDate(r.decidedAt ?? r.requestedAt)}
                  </p>
                </div>
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {r.status === "REVOKED" ? t("requests.revoke") : t("requests.deny")}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function toastApprove(name: string) {
  const { t } = useI18nStoreShim();
  import("sonner").then(({ toast }) =>
    toast.success(t("requests.approvedToast"), { description: t("requests.approvedToastDesc", { doctor: name }) })
  );
}
function toastDeny(name: string) {
  const { t } = useI18nStoreShim();
  import("sonner").then(({ toast }) =>
    toast.info(t("requests.deniedToast"), { description: t("requests.deniedDesc", { doctor: name }) })
  );
}
function toastRevoke(name: string) {
  const { t } = useI18nStoreShim();
  import("sonner").then(({ toast }) =>
    toast.info(t("requests.revokedToast"), { description: t("requests.revokedDesc", { doctor: name }) })
  );
}
function useI18nStoreShim() {
  // avoid re-render loops in mutation callbacks
  return { t: (key: string, params?: Record<string, string | number>) => translateShim(key, params) };
}
import { translate, currentLang } from "@/core/i18n";
function translateShim(key: string, params?: Record<string, string | number>) {
  return translate(currentLang(), key, params);
}

export default function NotificationsPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const { query } = useAppRouter();
  const requested = query.get("tab");
  const initialTab =
    requested === "events"
      ? "events"
      : requested === "awareness"
        ? "awareness"
        : requested === "requests" && user?.role === "PATIENT"
          ? "requests"
          : "notifications";
  const [manualTab, setManualTab] = useState<string | null>(null);
  const tab = manualTab ?? initialTab;
  const setTab = (v: string) => setManualTab(v);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("notifications.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("notifications.desc")}</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="notifications" className="flex-1 sm:flex-none">
            {t("notifications.tabNotifications")}
          </TabsTrigger>
          <TabsTrigger value="events" className="flex-1 sm:flex-none">
            {t("notifications.tabEvents")}
          </TabsTrigger>
          <TabsTrigger value="awareness" className="flex-1 sm:flex-none">
            {t("notifications.tabAwareness")}
          </TabsTrigger>
          {user?.role === "PATIENT" ? (
            <TabsTrigger value="requests" className="flex-1 sm:flex-none">
              {t("notifications.tabRequests")}
            </TabsTrigger>
          ) : null}
        </TabsList>
        <TabsContent value="notifications" className="mt-4">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="events" className="mt-4">
          <EventsTab />
        </TabsContent>
        <TabsContent value="awareness" className="mt-4">
          <AwarenessDaysTab />
        </TabsContent>
        {user?.role === "PATIENT" ? (
          <TabsContent value="requests" className="mt-4">
            <RequestsTab />
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  );
}
