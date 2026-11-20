"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const recordSchema = z.object({
  id: z.number().int(),
  patientId: z.string(),
  patientName: z.string(),
  disease: z.string(),
  description: z.string(),
  prescription: z.string(),
  city: z.string(),
  state: z.string(),
  doctor: z.string(),
  date: z.string(),
});
export type MedicalRecord = z.infer<typeof recordSchema>;

const recordsResponse = z.object({ items: z.array(recordSchema) });

export const patientSchema = z.object({
  patientId: z.string(),
  name: z.string(),
  bloodGroup: z.string().nullable(),
  dob: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  recordCount: z.number().int(),
  cardIssued: z.boolean(),
  accessState: z.enum(["SESSION", "APPROVED", "PENDING", "DENIED", "NONE"]),
  vaccination: z.object({
    total: z.number().int(),
    complete: z.number().int(),
    next: z.object({ vaccine: z.string(), date: z.string() }).nullable(),
  }),
});
export type PatientProfile = z.infer<typeof patientSchema>;

export function getRecords(patientId?: string) {
  const path = patientId ? `/records?patientId=${encodeURIComponent(patientId)}` : "/records";
  return api<{ items: MedicalRecord[] }>(path, { schema: recordsResponse });
}

export function getPatient(id: string) {
  return api<PatientProfile>(`/patients/${encodeURIComponent(id)}`, { schema: patientSchema });
}
