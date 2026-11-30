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
  /** i18n key for the tab / header title (resolved per language). */
  titleKey: string;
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
  { path: "/", titleKey: "common.appName", public: true, fullBleed: true, element: <LandingPage /> },
  { path: "/login", titleKey: "common.signIn", public: true, element: <LoginPage /> },
  { path: "/register", titleKey: "register.submit", public: true, element: <RegisterPage /> },
  { path: "/dashboard", titleKey: "dashboard.title", element: <DashboardPage /> },
  { path: "/records/new", titleKey: "addRecord.title", roles: ["DOCTOR"], element: <AddRecordPage /> },
  { path: "/records", titleKey: "records.titleDoctor", element: <RecordsPage /> },
  { path: "/records/:patientId", titleKey: "records.titleDoctor", element: <RecordsPage /> },
  { path: "/scan", titleKey: "scan.title", roles: ["DOCTOR"], element: <ScanPage /> },
  { path: "/campaigns", titleKey: "campaigns.title", element: <CampaignsPage /> },
  { path: "/doctors", titleKey: "doctors.title", element: <DoctorsPage /> },
  { path: "/notifications", titleKey: "notifications.title", element: <NotificationsPage /> },
  { path: "/events/:id", titleKey: "events.detail", element: <EventDetailPage /> },
  { path: "/profile", titleKey: "profile.title", element: <ProfilePage /> },
];
