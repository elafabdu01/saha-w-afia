"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

const doctorProfile = z.object({
  id: z.string(),
  role: z.literal("DOCTOR"),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  qualification: z.string().nullable(),
  specialization: z.string().nullable(),
  yearsExperience: z.number().int().nullable(),
  hospital: z.string().nullable(),
  city: z.string().nullable(),
});

const patientProfile = z.object({
  id: z.string(),
  role: z.literal("PATIENT"),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  patientId: z.string(),
  bloodGroup: z.string().nullable(),
  dob: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  cardIssued: z.boolean(),
});

export const profileSchema = z.discriminatedUnion("role", [doctorProfile, patientProfile]);
export type Profile = z.infer<typeof profileSchema>;

export function getMe() {
  return api<Profile>("/me", { schema: profileSchema });
}
