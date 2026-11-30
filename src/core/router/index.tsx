"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ROUTES, type AppRoute, type RouteMatch } from "./routes";
import { currentLang, translate } from "@/core/i18n";
import { useAuthStore } from "@/core/store/auth";

export interface RouterLocation {
  path: string;
  query: URLSearchParams;
  params: Record<string, string>;
  navigate: (to: string) => void;
}

function readHash(): { path: string; query: URLSearchParams } {
  const raw = (typeof window === "undefined" ? "#/" : window.location.hash || "#/").replace(/^#/, "");
  const [pathPart, queryPart] = raw.split("?");
  let path = pathPart && pathPart.startsWith("/") ? pathPart : `/${pathPart ?? ""}`;
  if (path.length > 1) path = path.replace(/\/+$/, "") || "/";
  return { path, query: new URLSearchParams(queryPart ?? "") };
}

/** Matches a path against the route table (static segments beat params). */
export function resolveRoute(path: string): RouteMatch | null {
  const target = path.split("/").filter(Boolean);
  for (const route of ROUTES) {
    const segs = route.path.split("/").filter(Boolean);
    if (segs.length !== target.length) continue;
    const params: Record<string, string> = {};
    let ok = true;
    for (let i = 0; i < segs.length; i++) {
      if (segs[i].startsWith(":")) {
        params[segs[i].slice(1)] = decodeURIComponent(target[i] ?? "");
      } else if (segs[i] !== target[i]) {
        ok = false;
        break;
      }
    }
    if (ok) return { route, params };
  }
  return null;
}

/** Localized route title for the tab and the header bar. */
export function routeTitle(path: string): string {
  const route = resolveRoute(path)?.route;
  const lang = currentLang();
  if (!route) return translate(lang, "common.appName");
  // patients call the records page "My records"
  if (route.titleKey === "records.titleDoctor" && useAuthStore.getState().user?.role === "PATIENT") {
    return translate(lang, "records.titlePatient");
  }
  return translate(lang, route.titleKey);
}

/** Hash-based router: keeps deep links (#/records/249874672148) shareable on a single page. */
export function useAppRouter(): RouterLocation {
  const [hash, setHash] = useState<string>(() =>
    typeof window === "undefined" ? "#/" : window.location.hash || "#/"
  );

  useEffect(() => {
    const onChange = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((to: string) => {
    const next = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : `/${to}`}`;
    if (window.location.hash === next) return;
    window.location.hash = next;
  }, []);

  const { path, query } = useMemo(() => readHash(), [hash]);
  const params = useMemo(() => resolveRoute(path)?.params ?? {}, [path]);

  return { path, query, params, navigate };
}

export type { AppRoute };

/**
 * Remembers where an unauthenticated visitor was heading, so the login screen
 * can send them back after signing in (deep links survive the redirect).
 */
let pendingPath: string | null = null;

export function setIntended(path: string) {
  pendingPath = path;
}

export function takeIntended(): string | null {
  const p = pendingPath;
  pendingPath = null;
  return p;
}
