"use client";

import { z } from "zod";
import { api } from "@/core/api/http";
import type { TFn } from "@/core/i18n";
import { recordSchema } from "@/features/history/api";

/** Diagnosis list for the autocomplete dropdown (top conditions on the platform). */
export const DISEASES = [
  "Influenza",
  "Malaria",
  "Cholera",
  "Measles",
  "Dengue",
  "Typhoid",
  "Tuberculosis",
  "Hepatitis A",
  "Meningitis",
  "Diabetes",
  "Hypertension",
  "Anemia",
  "Asthma",
  "Migraine",
  "Back Pain",
  "Anxiety",
  "Vitamin D Deficiency",
  "Sinusitis",
  "Eczema",
  "Food Poisoning",
  "Conjunctivitis",
  "Bronchitis",
  "Peptic Ulcer",
  "Urinary Tract Infection",
  "Malnutrition",
] as const;

export const CITIES = [
  "Khartoum",
  "Omdurman",
  "Bahri",
  "Port Sudan",
  "Kassala",
  "Gedaref",
  "Wad Madani",
  "Sennar",
  "Kusti",
  "El Obeid",
  "Nyala",
  "El Fasher",
  "Atbara",
  "Shendi",
  "Dongola",
  "Damazin",
  "Kadugli",
  "Fula",
  "El Geneina",
  "Ed Daein",
  "Zalingei",
] as const;

export const STATES = [
  "Khartoum",
  "Red Sea",
  "Kassala",
  "Gedaref",
  "Gezira",
  "Sennar",
  "White Nile",
  "North Kordofan",
  "South Kordofan",
  "West Kordofan",
  "North Darfur",
  "South Darfur",
  "East Darfur",
  "West Darfur",
  "Central Darfur",
  "River Nile",
  "Northern",
  "Blue Nile",
] as const;

/** City -> state mapping so picking a city auto-fills the state correctly. */
export const CITY_TO_STATE: Record<string, string> = {
  Khartoum: "Khartoum",
  Omdurman: "Khartoum",
  Bahri: "Khartoum",
  "Port Sudan": "Red Sea",
  Kassala: "Kassala",
  Gedaref: "Gedaref",
  "Wad Madani": "Gezira",
  Sennar: "Sennar",
  Kusti: "White Nile",
  "El Obeid": "North Kordofan",
  Nyala: "South Darfur",
  "El Fasher": "North Darfur",
  Atbara: "River Nile",
  Shendi: "River Nile",
  Dongola: "Northern",
  Damazin: "Blue Nile",
  Kadugli: "South Kordofan",
  Fula: "West Kordofan",
  "El Geneina": "West Darfur",
  "Ed Daein": "East Darfur",
  Zalingei: "Central Darfur",
};

export type AddRecordInput = z.infer<ReturnType<typeof makeAddRecordSchema>>;

/** Validation messages come from the active language. */
export const makeAddRecordSchema = (t: TFn) =>
  z.object({
    patientName: z
      .string()
      .min(3, t("addRecord.vName"))
      .max(80, t("addRecord.vNameMax")),
    disease: z.string().min(1, t("addRecord.vDisease")),
    description: z
      .string()
      .min(10, t("addRecord.vDescMin"))
      .max(150, t("addRecord.vDescMax")),
    prescription: z
      .string()
      .min(10, t("addRecord.vPrescMin"))
      .max(150, t("addRecord.vPrescMax")),
    city: z.string().min(1, t("addRecord.vCity")),
    state: z.string().min(1, t("addRecord.vState")),
  });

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
