"use client";

import { z } from "zod";
import { api } from "@/core/api/http";
import { recordSchema } from "@/features/history/api";

/** Diagnosis list for the autocomplete dropdown (top conditions on the platform). */
export const DISEASES = [
  "Influenza",
  "Diabetes",
  "Hypertension",
  "Asthma",
  "Migraine",
  "Anemia",
  "Dengue",
  "Typhoid",
  "Bronchitis",
  "Sinusitis",
  "Eczema",
  "Food Poisoning",
  "Conjunctivitis",
  "Back Pain",
  "Anxiety",
  "Vitamin D Deficiency",
] as const;

export const CITIES = [
  "Mumbai",
  "Delhi",
  "Pune",
  "Jaipur",
  "Chennai",
  "Bengaluru",
  "Hyderabad",
  "Ahmedabad",
  "Kolkata",
  "Surat",
  "Nagpur",
  "Lucknow",
] as const;

export const STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const addRecordSchema = z.object({
  patientName: z
    .string()
    .min(3, "Patient name must be at least 3 characters")
    .max(80, "Keep the name under 80 characters"),
  disease: z.string().min(1, "Pick a diagnosis from the list"),
  description: z
    .string()
    .min(10, "Add at least 10 characters")
    .max(150, "Descriptions are capped at 150 characters"),
  prescription: z
    .string()
    .min(10, "Add at least 10 characters")
    .max(150, "Prescriptions are capped at 150 characters"),
  city: z.string().min(1, "Select the treatment city"),
  state: z.string().min(1, "Select the state"),
});
export type AddRecordInput = z.infer<typeof addRecordSchema>;

const createResponseSchema = z.object({
  record: recordSchema,
  patientId: z.string(),
  isNewPatient: z.boolean(),
});

export function createRecord(input: AddRecordInput) {
  return api<z.infer<typeof createResponseSchema>>("/records", {
    method: "POST",
    body: input,
    schema: createResponseSchema,
  });
}
