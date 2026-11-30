"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Role } from "@/core/model";

/**
 * Every signed-in route is its own chunk, so the landing never downloads the
 * dashboard (Recharts), the records table (TanStack) or the QR scanner (ZXing).
 * The landing itself stays eager: it is the one page that must server-render
 * its full markup for crawlers and first paint.
 */
import LandingPage from "@/features/auth/ui/LandingPage";
const LoginPage = dynamic(() => import("@/features/auth/ui/LoginPage"));
const RegisterPage = dynamic(() => import("@/features/auth/ui/RegisterPage"));
const DashboardPage = dynamic(() => import("@/features/dashboard/ui/DashboardPage"));
const RecordsPage = dynamic(() => import("@/features/history/ui/RecordsPage"));
const AddRecordPage = dynamic(() => import("@/features/add-record/ui/AddRecordPage"));
const ProfilePage = dynamic(() => import("@/features/profile/ui/ProfilePage"));
const NotificationsPage = dynamic(() => import("@/features/notifications/ui/NotificationsPage"));
const ScanPage = dynamic(() => import("@/features/scan/ui/ScanPage"));
const EventDetailPage = dynamic(() => import("@/features/events/ui/EventDetailPage"));
const CampaignsPage = dynamic(() => import("@/features/campaigns/ui/CampaignsPage"));
const DoctorsPage = dynamic(() => import("@/features/doctors/ui/DoctorsPage"));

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
  { path: "/", titleKey: "landing.title", public: true, fullBleed: true, element: <LandingPage /> },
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
