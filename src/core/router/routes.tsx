"use client";

import type { ReactNode } from "react";
import type { Role } from "@/core/model";
import LoginPage from "@/features/auth/ui/LoginPage";
import DashboardPage from "@/features/dashboard/ui/DashboardPage";
import RecordsPage from "@/features/history/ui/RecordsPage";
import AddRecordPage from "@/features/add-record/ui/AddRecordPage";
import ProfilePage from "@/features/profile/ui/ProfilePage";
import NotificationsPage from "@/features/notifications/ui/NotificationsPage";
import ScanPage from "@/features/scan/ui/ScanPage";
import EventDetailPage from "@/features/events/ui/EventDetailPage";

export interface AppRoute {
  path: string;
  title: string;
  /** When set, only these roles may open the route. */
  roles?: Role[];
  /** Open without a session (the login screen). */
  public?: boolean;
  element: ReactNode;
}

/**
 * Route table. Static entries are listed before their param siblings so
 * /records/new wins over /records/:patientId.
 */
export const ROUTES: AppRoute[] = [
  { path: "/login", title: "Sign in", public: true, element: <LoginPage /> },
  { path: "/dashboard", title: "Dashboard", element: <DashboardPage /> },
  { path: "/records/new", title: "Add Patient Record", roles: ["DOCTOR"], element: <AddRecordPage /> },
  { path: "/records", title: "Patient Records", element: <RecordsPage /> },
  { path: "/records/:patientId", title: "Patient Records", element: <RecordsPage /> },
  { path: "/scan", title: "Scan Patient QR", roles: ["DOCTOR"], element: <ScanPage /> },
  { path: "/notifications", title: "Notifications", element: <NotificationsPage /> },
  { path: "/events/:id", title: "Health Event", element: <EventDetailPage /> },
  { path: "/profile", title: "My Profile", element: <ProfilePage /> },
];

export interface RouteMatch {
  route: AppRoute;
  params: Record<string, string>;
}
