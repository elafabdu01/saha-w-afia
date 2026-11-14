"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const statsSchema = z.object({
  patients: z.number().int().min(0),
  doctors: z.number().int().min(0),
  healthCards: z.number().int().min(0),
  events: z.number().int().min(0),
});
export type Stats = z.infer<typeof statsSchema>;

export const diseaseStatsSchema = z.object({
  byCity: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
  byState: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
});
export type DiseaseStats = z.infer<typeof diseaseStatsSchema>;
export type Slice = { label: string; value: number };

export const getStats = () => api<Stats>("/stats", { schema: statsSchema });
export const getDiseaseStats = () => api<DiseaseStats>("/stats/diseases", { schema: diseaseStatsSchema });
