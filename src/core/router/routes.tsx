"use client";

import type { ReactNode } from "react";
import type { Role } from "@/core/model";
import LandingPage from "@/features/auth/ui/LandingPage";
import LoginPage from "@/features/auth/ui/LoginPage";
import RegisterPage from "@/features/auth/ui/RegisterPage";
import DashboardPage from "@/features/dashboard/ui/DashboardPage";
import RecordsPage from "@/features/history/ui/RecordsPage";
import AddRecordPage from "@/features/add-record/ui/AddRecordPage";
import ProfilePage from "@/features/profile/ui/ProfilePage";
import NotificationsPage from "@/features/notifications/ui/NotificationsPage";
import ScanPage from "@/features/scan/ui/ScanPage";
import EventDetailPage from "@/features/events/ui/EventDetailPage";
import CampaignsPage from "@/features/campaigns/ui/CampaignsPage";
import DoctorsPage from "@/features/doctors/ui/DoctorsPage";

export interface AppRoute {
  path: string;
  title: string;
  /** When set, only these roles may open the route. */
  roles?: Role[];
  /** Open without a session (login / register / landing). */
  public?: boolean;
  /** Render full-screen without the AuthLayout wrapper. */
  fullBleed?: boolean;
  element: ReactNode;
}

export interface RouteMatch {
  route: AppRoute;
  params: Record<string, string>;
}

/**
 * Route table. Static entries are listed before their param siblings so
 * /records/new wins over /records/:patientId.
 */
export const ROUTES: AppRoute[] = [
  { path: "/", title: "Health & Beyond", public: true, fullBleed: true, element: <LandingPage /> },
  { path: "/login", title: "Sign in", public: true, element: <LoginPage /> },
  { path: "/register", title: "Create account", public: true, element: <RegisterPage /> },
  { path: "/dashboard", title: "Dashboard", element: <DashboardPage /> },
  { path: "/records/new", title: "Add Patient Record", roles: ["DOCTOR"], element: <AddRecordPage /> },
  { path: "/records", title: "Patient Records", element: <RecordsPage /> },
  { path: "/records/:patientId", title: "Patient Records", element: <RecordsPage /> },
  { path: "/scan", title: "Scan Patient QR", roles: ["DOCTOR"], element: <ScanPage /> },
  { path: "/campaigns", title: "Awareness Campaigns", element: <CampaignsPage /> },
  { path: "/doctors", title: "Doctors Nearby", element: <DoctorsPage /> },
  { path: "/notifications", title: "Notifications", element: <NotificationsPage /> },
  { path: "/events/:id", title: "Health Event", element: <EventDetailPage /> },
  { path: "/profile", title: "My Profile", element: <ProfilePage /> },
];
