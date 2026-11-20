"use client";

import { useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Bell,
  FilePlus2,
  FileText,
  HeartPulse,
  Languages,
  Laptop,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Megaphone,
  Menu,
  Moon,
  ScanLine,
  Sun,
  User,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/core/store/auth";
import { useNotificationsStore } from "@/core/store/notifications";
import { useNotifications } from "@/features/notifications/hooks";
import { useAccessRequests } from "@/features/requests/hooks";
import { useAppRouter } from "@/core/router";
import { initials, roleLabel } from "@/core/utils/format";
import { useI18n } from "@/core/i18n";

interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  badgeKind?: "notifications" | "requests";
}

function isActive(path: string, to: string): boolean {
  if (path === to) return true;
  if (to === "/records") return path.startsWith("/records/") && path !== "/records/new";
  return false;
}

function useNavItems(): NavItem[] {
  const role = useAuthStore((s) => s.user?.role);
  const items: NavItem[] = [
    { to: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
    {
      to: "/records",
      labelKey: role === "PATIENT" ? "nav.myRecords" : "nav.patientRecords",
      icon: FileText,
    },
  ];
  if (role === "DOCTOR") {
    items.push({ to: "/records/new", labelKey: "nav.addRecord", icon: FilePlus2 });
    items.push({ to: "/scan", labelKey: "nav.scanQr", icon: ScanLine });
  }
  items.push({ to: "/doctors", labelKey: "nav.doctorsNearby", icon: MapPinned });
  items.push({ to: "/campaigns", labelKey: "nav.awareness", icon: Megaphone });
  items.push({
    to: "/notifications",
    labelKey: "nav.notifications",
    icon: Bell,
    badgeKind: "notifications",
  });
  if (role === "PATIENT") {
    items.push({ to: "/notifications?tab=requests", labelKey: "notifications.tabRequests", icon: UserCheck, badgeKind: "requests" });
  }
  items.push({ to: "/profile", labelKey: "nav.profile", icon: User });
  return items;
}

function Brand() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm">
        <HeartPulse className="size-5" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold">{t("common.appName")}</p>
        <p className="text-[11px] text-muted-foreground">{t("common.tagline")}</p>
      </div>
    </div>
  );
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const { t } = useI18n();
  const unread = useNotificationsStore((s) => s.unread);
  const requests = useAccessRequests();
  const role = useAuthStore((s) => s.user?.role);
  const pendingRequests =
    role === "PATIENT"
      ? (requests.data?.items ?? []).filter((r) => r.status === "PENDING" && r.mine === "incoming").length
      : 0;
  const badgeCount =
    item.badgeKind === "notifications" ? unread : item.badgeKind === "requests" ? pendingRequests : 0;
  const showBadge = Boolean(item.badgeKind) && badgeCount > 0;
  const href = item.to.includes("?") ? `#${item.to}` : `#${item.to}`;
  return (
    <a
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <item.icon className="size-[18px] shrink-0" aria-hidden />
      <span className="flex-1">{t(item.labelKey)}</span>
      {showBadge && (
        <Badge className="h-5 min-w-5 rounded-full px-1.5 tabular-nums" aria-label={`${badgeCount}`}>
          {badgeCount}
        </Badge>
      )}
    </a>
  );
}

function UserCard() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const { navigate } = useAppRouter();
  if (!user) return null;
  return (
    <div className="mt-auto border-t p-3">
      <div className="flex items-center gap-3 rounded-lg p-2">
        <Avatar className="size-9 border">
          <AvatarFallback className="bg-brand-gradient text-xs font-semibold text-white">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="text-xs text-muted-foreground">
            {t("nav.account", { role: roleLabel(user.role) })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("common.signOut")}
          onClick={() => {
            signOut();
            toast.success(t("common.signOut"), { description: t("common.signedOutDesc") });
            navigate("/login");
          }}
        >
          <LogOut className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { t } = useI18n();
  const { setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("nav.changeTheme")}>
          <Sun className="size-[18px] dark:hidden" aria-hidden />
          <Moon className="hidden size-[18px] dark:block" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" aria-hidden /> {t("nav.light")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" aria-hidden /> {t("nav.dark")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Laptop className="size-4" aria-hidden /> {t("nav.system")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LangToggle() {
  const { t, lang, setLang } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("nav.language")}>
          <Languages className="size-[18px]" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLang("en")} className={cn(lang === "en" && "font-semibold text-primary")}>
          English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLang("ar")} className={cn(lang === "ar" && "font-semibold text-primary")}>
          العربية
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BellLink() {
  const { t } = useI18n();
  const unread = useNotificationsStore((s) => s.unread);
  return (
    <a
      href="#/notifications"
      aria-label={unread > 0 ? `${t("nav.notifications")} (${unread})` : t("nav.notifications")}
      className="relative inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <Bell className="size-[18px]" aria-hidden />
      {unread > 0 && (
        <span className="absolute end-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold tabular-nums text-primary-foreground">
          {unread}
        </span>
      )}
    </a>
  );
}

/** Localized page title for the top bar. */
function useHeaderTitle(path: string): string {
  const { t } = useI18n();
  const role = useAuthStore((s) => s.user?.role);
  if (path.startsWith("/events/")) return t("events.detail");
  if (path === "/records/new") return t("nav.addRecord");
  if (path.startsWith("/records/")) return t("nav.patientRecords");
  if (path === "/records") return role === "PATIENT" ? t("nav.myRecords") : t("nav.patientRecords");
  const map: Record<string, string> = {
    "/dashboard": t("nav.dashboard"),
    "/scan": t("nav.scanQr"),
    "/campaigns": t("nav.awareness"),
    "/doctors": t("nav.doctorsNearby"),
    "/notifications": t("nav.notifications"),
    "/profile": t("nav.profile"),
  };
  return map[path] ?? t("common.appName");
}

export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useAppRouter();
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const items = useNavItems();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keeps the notifications cache warm and the badge fresh while signed in.
  useNotifications();
  useAccessRequests();

  const title = useHeaderTitle(path);

  return (
    <div className="flex min-h-svh w-full bg-background">
      <button
        type="button"
        onClick={() => document.getElementById("main-content")?.scrollIntoView()}
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("nav.skipToContent")}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <Brand />
        </div>
        <nav aria-label={t("nav.primaryNav")} className="scrollbar-slim flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <NavLink
              key={item.to}
              item={item}
              active={isActive(path, item.to.split("?")[0])}
              onNavigate={() => {}}
            />
          ))}
        </nav>
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur lg:px-6">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("nav.openNav")}>
                <Menu className="size-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
              <SheetTitle className="sr-only">{t("nav.openNav")}</SheetTitle>
              <SheetDescription className="sr-only">
                {t("common.appName")}
              </SheetDescription>
              <div className="flex h-16 items-center border-b px-5">
                <Brand />
              </div>
              <nav aria-label={t("nav.primaryNav")} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    item={item}
                    active={isActive(path, item.to.split("?")[0])}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                ))}
              </nav>
              <UserCard />
            </SheetContent>
          </Sheet>

          <span className="text-sm font-semibold lg:hidden">{t("common.appName")}</span>
          <h1 className="hidden text-lg font-semibold tracking-tight lg:block">{title}</h1>

          <div className="ms-auto flex items-center gap-1.5">
            <BellLink />
            <LangToggle />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t("nav.accountMenu")} className="rounded-full">
                  <Avatar className="size-8 border">
                    <AvatarFallback className="bg-brand-gradient text-[11px] font-semibold text-white">
                      {user ? initials(user.name) : "HB"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {user ? roleLabel(user.role) : ""}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="#/profile">
                    <User className="size-4" aria-hidden /> {t("nav.profile")}
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    useAuthStore.getState().signOut();
                    toast.success(t("common.signOut"), { description: t("common.signedOutDesc") });
                    window.location.hash = "#/login";
                  }}
                >
                  <LogOut className="size-4" aria-hidden /> {t("common.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
