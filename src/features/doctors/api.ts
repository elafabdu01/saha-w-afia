"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const doctorCardSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  specialization: z.string().nullable(),
  qualification: z.string().nullable(),
  yearsExperience: z.number().int().nullable(),
  hospital: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  isAvailable: z.boolean(),
  distanceKm: z.number().nullable(),
});
export type DoctorCard = z.infer<typeof doctorCardSchema>;

export const nearDoctorsSchema = z.object({
  origin: z
    .object({
      lat: z.number(),
      lng: z.number(),
      city: z.string().nullable(),
      state: z.string().nullable(),
    })
    .nullable(),
  items: z.array(doctorCardSchema),
});
export type NearDoctors = z.infer<typeof nearDoctorsSchema>;

export function getNearDoctors() {
  return api<NearDoctors>("/doctors/near", { schema: nearDoctorsSchema });
}
