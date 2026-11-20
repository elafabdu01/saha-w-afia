"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const notificationSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  body: z.string(),
  type: z.enum(["appointment", "record", "event", "system", "request"]),
  date: z.string(),
  read: z.boolean(),
});
export type AppNotification = z.infer<typeof notificationSchema>;

export function getNotifications() {
  return api<{ items: AppNotification[] }>("/notifications", {
    schema: z.object({ items: z.array(notificationSchema) }),
  });
}

export function markNotificationsRead(payload: { id?: number; all?: boolean }) {
  return api<{ ok: boolean }>("/notifications/read", {
    method: "POST",
    body: payload,
    schema: z.object({ ok: z.boolean() }),
  });
}
