"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const eventSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  organizer: z.string(),
  date: z.string(),
  time: z.string(),
  description: z.string(),
  address: z.string(),
  city: z.string(),
});
export type HealthEvent = z.infer<typeof eventSchema>;

export function getEvents() {
  return api<{ items: HealthEvent[] }>("/events", {
    schema: z.object({ items: z.array(eventSchema) }),
  });
}

export function getEvent(id: number) {
  return api<HealthEvent>(`/events/${id}`, { schema: eventSchema });
}
