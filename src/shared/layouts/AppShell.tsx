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
  Laptop,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ScanLine,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/core/store/auth";
import { useNotificationsStore } from "@/core/store/notifications";
import { useNotifications } from "@/features/notifications/hooks";
import { useAppRouter, routeTitle } from "@/core/router";
import { initials, roleLabel } from "@/core/utils/format";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

function isActive(path: string, to: string): boolean {
  if (path === to) return true;
  if (to === "/records") return path.startsWith("/records/") && path !== "/records/new";
  return false;
}

function useNavItems(): NavItem[] {
  const role = useAuthStore((s) => s.user?.role);
  const items: NavItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/records", label: role === "PATIENT" ? "My Records" : "Patient Records", icon: FileText },
  ];
  if (role === "DOCTOR") {
    items.push({ to: "/records/new", label: "Add Record", icon: FilePlus2 });
    items.push({ to: "/scan", label: "Scan QR", icon: ScanLine });
  }
  items.push({ to: "/notifications", label: "Notifications", icon: Bell });
  items.push({ to: "/profile", label: "Profile", icon: User });
  return items;
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm">
        <HeartPulse className="size-5" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold">Health &amp; Beyond</p>
        <p className="text-[11px] text-muted-foreground">Web Edition</p>
      </div>
    </div>
  );
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const unread = useNotificationsStore((s) => s.unread);
  const showBadge = item.to === "/notifications" && unread > 0;
  return (
    <a
      href={`#${item.to}`}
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
      <span className="flex-1">{item.label}</span>
      {showBadge && (
        <Badge className="h-5 min-w-5 rounded-full px-1.5 tabular-nums" aria-label={`${unread} unread`}>
          {unread}
        </Badge>
      )}
    </a>
  );
}

function UserCard() {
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
          <p className="text-xs text-muted-foreground">{roleLabel(user.role)} account</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          onClick={() => {
            signOut();
            toast.success("Signed out", { description: "See you at the next check-up." });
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
  const { setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <Sun className="size-[18px] dark:hidden" aria-hidden />
          <Moon className="hidden size-[18px] dark:block" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" aria-hidden /> Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" aria-hidden /> Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Laptop className="size-4" aria-hidden /> System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BellLink() {
  const unread = useNotificationsStore((s) => s.unread);
  return (
    <a
      href="#/notifications"
      aria-label={unread > 0 ? `Notifications (${unread} unread)` : "Notifications"}
      className="relative inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <Bell className="size-[18px]" aria-hidden />
      {unread > 0 && (
        <span className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold tabular-nums text-primary-foreground">
          {unread}
        </span>
      )}
    </a>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useAppRouter();
  const user = useAuthStore((s) => s.user);
  const items = useNavItems();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keeps the notifications cache warm and the badge fresh while signed in.
  useNotifications();

  const title = routeTitle(path);

  return (
    <div className="flex min-h-svh w-full bg-background">
      <button
        type="button"
        onClick={() => document.getElementById("main-content")?.scrollIntoView()}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b px-5">
          <Brand />
        </div>
        <nav aria-label="Primary" className="scrollbar-slim flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <NavLink key={item.to} item={item} active={isActive(path, item.to)} onNavigate={() => {}} />
          ))}
        </nav>
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur lg:px-6">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                <Menu className="size-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <SheetDescription className="sr-only">
                Primary navigation for the Health &amp; Beyond web app.
              </SheetDescription>
              <div className="flex h-16 items-center border-b px-5">
                <Brand />
              </div>
              <nav aria-label="Primary mobile" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    item={item}
                    active={isActive(path, item.to)}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                ))}
              </nav>
              <UserCard />
            </SheetContent>
          </Sheet>

          <span className="text-sm font-semibold lg:hidden">Health &amp; Beyond</span>
          <h1 className="hidden text-lg font-semibold tracking-tight lg:block">{title}</h1>

          <div className="ml-auto flex items-center gap-1.5">
            <BellLink />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Account menu" className="rounded-full">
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
                  <p className="text-xs text-muted-foreground">{user ? roleLabel(user.role) : ""} account</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="#/profile">
                    <User className="size-4" aria-hidden /> Profile
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    useAuthStore.getState().signOut();
                    toast.success("Signed out", { description: "See you at the next check-up." });
                    window.location.hash = "#/login";
                  }}
                >
                  <LogOut className="size-4" aria-hidden /> Sign out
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
