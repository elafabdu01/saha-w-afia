"use client";

/**
 * HTTP layer for the Health & Beyond REST API.
 *
 * The web app is a pure front-end consumer of the platform API. This client
 * always issues same-origin relative requests; set NEXT_PUBLIC_API_BASE_URL
 * (e.g. https://api.healthandbeyond.xyz) to point it at the real platform
 * instead of the bundled stand-in.
 */
import { toast } from "sonner";
import type { z } from "zod";
import { useAuthStore } from "@/core/store/auth";
import { ApiError, friendlyMessage } from "@/core/errors/api-error";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const PREFIX = `${API_BASE_URL}/api`;

interface ApiOptions<T> {
  method?: "GET" | "POST";
  body?: unknown;
  schema: z.ZodType<T>;
}

export async function api<T>(
  path: string,
  opts: ApiOptions<T>
): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = useAuthStore.getState().token;
  if (token) headers.authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${PREFIX}${path}`, {
      method: opts.method ?? "GET",
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new ApiError(
      "NETWORK",
      "Cannot reach the Saha w Afia API. Check your connection and try again.",
      0
    );
  }

  if (res.status === 401) {
    // 401 has two very different meanings: an expired session on a
    // protected route, or a rejected login attempt. Only the first should
    // sign the user out; the second must surface the server's real error
    // code (INVALID_CREDENTIALS) so the form can show it.
    const json: unknown = await res.json().catch(() => null);
    const body = (json ?? {}) as { error?: string; message?: string };
    const code = body.error ?? "UNKNOWN";
    const wasAuthed = Boolean(useAuthStore.getState().token);
    const sessionStyle = code === "AUTH_REQUIRED" || code === "AUTH" || code === "UNKNOWN";
    if (wasAuthed && sessionStyle) {
      useAuthStore.getState().signOut();
      toast.error("Session expired", {
        description: "Your session has expired. Please sign in again.",
      });
      throw new ApiError("AUTH", "Your session has expired. Please sign in again.", 401);
    }
    throw new ApiError(code, friendlyMessage(code, body.message), 401);
  }

  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const body = (json ?? {}) as { error?: string; message?: string };
    const code = body.error ?? "UNKNOWN";
    throw new ApiError(code, friendlyMessage(code, body.message), res.status);
  }

  const parsed = opts.schema.safeParse(json);
  if (!parsed.success) {
    console.error("[api] response schema mismatch", parsed.error);
    throw new ApiError("VALIDATION", "The server returned malformed data.", res.status);
  }
  return parsed.data;
}
