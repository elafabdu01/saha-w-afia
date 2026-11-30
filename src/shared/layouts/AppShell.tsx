"use client";

import { useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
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
import { BrandMark } from "@/shared/components/Brand";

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
  return <BrandMark name={t("common.appName")} tagline={t("common.tagline")} glyphClassName="size-4" />;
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
  const showCount = Boolean(item.badgeKind) && badgeCount > 0;
  return (
    <a
      href={`#${item.to}`}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-9 items-center gap-2.5 rounded-control px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
        active && "bg-accent text-accent-foreground before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-primary"
      )}
    >
      <item.icon className="size-[18px] shrink-0" strokeWidth={1.5} aria-hidden />
      <span className="flex-1 truncate">{t(item.labelKey)}</span>
      {showCount ? (
        <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
          {item.badgeKind === "notifications" ? (
            <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          ) : null}
          {badgeCount}
        </span>
      ) : null}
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
      <div className="flex items-center gap-3 rounded-control p-2">
        <Avatar className="size-9">
          <AvatarFallback className="bg-muted text-xs font-medium text-body">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-5">{user.name}</p>
          <p className="text-xs leading-4 text-muted-foreground">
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
          <LogOut className="size-4" strokeWidth={1.5} aria-hidden />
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
          <Sun className="size-[18px] dark:hidden" strokeWidth={1.5} aria-hidden />
          <Moon className="hidden size-[18px] dark:block" strokeWidth={1.5} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" strokeWidth={1.5} aria-hidden /> {t("nav.light")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" strokeWidth={1.5} aria-hidden /> {t("nav.dark")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Laptop className="size-4" strokeWidth={1.5} aria-hidden /> {t("nav.system")}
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
          <Languages className="size-[18px]" strokeWidth={1.5} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLang("en")} className={cn(lang === "en" && "text-primary")}>
          {"English"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLang("ar")} className={cn(lang === "ar" && "text-primary")}>
          {"العربية"}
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
      className="relative inline-flex size-9 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <Bell className="size-[18px]" strokeWidth={1.5} aria-hidden />
      {unread > 0 ? (
        <span aria-hidden className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
      ) : null}
    </a>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useAppRouter();
  const { t, dir } = useI18n();
  const user = useAuthStore((s) => s.user);
  const items = useNavItems();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keeps the notifications cache warm and the badge fresh while signed in.
  useNotifications();
  useAccessRequests();

  const nav = (
    <nav aria-label={t("nav.primaryNav")} className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
      {items.map((item) => (
        <NavLink
          key={item.to}
          item={item}
          active={isActive(path, item.to.split("?")[0])}
          onNavigate={() => setDrawerOpen(false)}
        />
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-svh w-full bg-background">
      <button
        type="button"
        onClick={() => document.getElementById("main-content")?.scrollIntoView()}
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("nav.skipToContent")}
      </button>

      {/* Desktop sidebar — inline-start edge; the border sits on the content side in both directions */}
      <aside className="hidden w-60 shrink-0 flex-col border-e bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-5">
          <Brand />
        </div>
        {nav}
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4 lg:px-6">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("nav.openNav")}>
                <Menu className="size-[18px]" strokeWidth={1.5} aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side={dir === "rtl" ? "right" : "left"} className="w-72 gap-0 bg-sidebar p-0">
              <SheetTitle className="sr-only">{t("nav.openNav")}</SheetTitle>
              <SheetDescription className="sr-only">{t("common.appName")}</SheetDescription>
              <div className="flex h-16 items-center px-5">
                <Brand />
              </div>
              {nav}
              <UserCard />
            </SheetContent>
          </Sheet>

          {/* Page titles live in each page's own <h1>; the bar carries only the product name on small screens */}
          <BrandMark name={t("common.appName")} glyphClassName="size-4" className="lg:hidden" />

          <div className="ms-auto flex items-center gap-1">
            <BellLink />
            <LangToggle />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t("nav.accountMenu")} className="rounded-full">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-muted text-xs font-medium text-body">
                      {user ? initials(user.name) : "SA"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-2 py-2">
                  <p className="truncate text-sm font-medium leading-5">{user?.name}</p>
                  <p className="text-xs leading-4 text-muted-foreground">{user ? roleLabel(user.role) : ""}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="#/profile">
                    <User className="size-4" strokeWidth={1.5} aria-hidden /> {t("nav.profile")}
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
                  <LogOut className="size-4" strokeWidth={1.5} aria-hidden /> {t("common.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
