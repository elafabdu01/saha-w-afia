"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const vaccinationSchema = z.object({
  id: z.number().int(),
  vaccine: z.string(),
  status: z.enum(["VACCINATED", "PARTIAL", "DUE", "OVERDUE", "NOT_SCHEDULED"]),
  dosesReceived: z.number().int(),
  dosesRequired: z.number().int(),
  lastDoseDate: z.string().nullable(),
  nextDoseDate: z.string().nullable(),
});
export type Vaccination = z.infer<typeof vaccinationSchema>;

export const patientVaccinationsSchema = z.object({
  role: z.literal("PATIENT"),
  items: z.array(vaccinationSchema),
  summary: z.object({
    total: z.number().int(),
    complete: z.number().int(),
    next: z
      .object({ vaccine: z.string(), date: z.string() })
      .nullable(),
  }),
});
export type PatientVaccinations = z.infer<typeof patientVaccinationsSchema>;

export const doctorVaccinationsSchema = z.object({
  role: z.literal("DOCTOR"),
  items: z.array(
    z.object({
      patientId: z.string(),
      name: z.string(),
      city: z.string().nullable(),
      state: z.string().nullable(),
      total: z.number().int(),
      complete: z.number().int(),
      overdue: z.number().int(),
      due: z.number().int(),
      next: z
        .object({ vaccine: z.string(), date: z.string(), status: z.string() })
        .nullable(),
    })
  ),
  summary: z.object({ patientsTracked: z.number().int(), dueSoon: z.number().int() }),
});
export type DoctorVaccinations = z.infer<typeof doctorVaccinationsSchema>;

export const vaccinationsSchema = z.discriminatedUnion("role", [
  patientVaccinationsSchema,
  doctorVaccinationsSchema,
]);
export type VaccinationsData = z.infer<typeof vaccinationsSchema>;

export function getVaccinations() {
  return api<VaccinationsData>("/vaccinations", { schema: vaccinationsSchema });
}
