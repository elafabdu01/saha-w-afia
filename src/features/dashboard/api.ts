"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const statsSchema = z.object({
  patients: z.number().int().min(0),
  doctors: z.number().int().min(0),
  healthCards: z.number().int().min(0),
  events: z.number().int().min(0),
  availableDoctors: z.number().int().min(0),
});
export type Stats = z.infer<typeof statsSchema>;

export const diseaseStatsSchema = z.object({
  byCity: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
  byState: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
});
export type DiseaseStats = z.infer<typeof diseaseStatsSchema>;
export type Slice = { label: string; value: number };

export const doctorStatsSchema = z.object({
  byState: z.array(z.object({ label: z.string(), value: z.number().int().min(0), total: z.number().int().min(0) })),
  userState: z.string().nullable(),
  userStateAvailable: z.number().int().min(0),
  userStateTotal: z.number().int().min(0),
});
export type DoctorStats = z.infer<typeof doctorStatsSchema>;

export const spreadStatsSchema = z.object({
  diseases: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
  states: z.array(z.object({ label: z.string(), value: z.number().int().min(0) })),
  matrix: z.array(
    z.object({
      disease: z.string(),
      states: z.array(z.object({ state: z.string(), value: z.number().int().min(0) })),
    })
  ),
  total: z.number().int().min(0),
});
export type SpreadStats = z.infer<typeof spreadStatsSchema>;

export const getStats = () => api<Stats>("/stats", { schema: statsSchema });
export const getDiseaseStats = () => api<DiseaseStats>("/stats/diseases", { schema: diseaseStatsSchema });
export const getDoctorStats = () => api<DoctorStats>("/stats/doctors", { schema: doctorStatsSchema });
export const getSpreadStats = () => api<SpreadStats>("/stats/spread", { schema: spreadStatsSchema });
