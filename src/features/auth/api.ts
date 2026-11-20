"use client";

import { z } from "zod";
import { api } from "@/core/api/http";
import type { TFn } from "@/core/i18n";

/** Login validation with localized messages. */
export const makeLoginSchema = (t: TFn) =>
  z.object({
    role: z.enum(["DOCTOR", "PATIENT"]),
    email: z.email(t("register.vEmail")),
    password: z.string().min(6, t("register.vPassword")),
  });
export type LoginInput = z.infer<ReturnType<typeof makeLoginSchema>>;

export const sessionSchema = z.object({
  token: z.string(),
  expiresAt: z.number(),
  user: z.object({
    id: z.string(),
    role: z.enum(["DOCTOR", "PATIENT"]),
    name: z.string(),
    email: z.string(),
  }),
});
export type LoginResponse = z.infer<typeof sessionSchema>;

export function login(input: LoginInput) {
  return api<LoginResponse>("/auth/login", { method: "POST", body: input, schema: sessionSchema });
}

// --- Registration -------------------------------------------------------

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"] as const;

/** Registration validation with localized messages. */
export const makeRegisterSchema = (t: TFn) => {
  const sharedFields = {
    name: z.string().trim().min(3, t("register.vNameMin")).max(80),
    email: z.email(t("register.vEmail")),
    password: z.string().min(8, t("register.vPassword")),
    phone: z.string().trim().min(6, t("register.vPhone")),
    city: z.string().trim().min(2, t("register.vCity")),
  };
  return z.discriminatedUnion("role", [
    z.object({
      ...sharedFields,
      role: z.literal("DOCTOR"),
      state: z.string().trim().min(2, t("register.vState")),
      qualification: z.string().trim().min(2, t("register.vQualification")).max(80),
      specialization: z.string().trim().min(2, t("register.vSpecialization")).max(60),
      hospital: z.string().trim().min(2, t("register.vHospital")).max(80),
      yearsExperience: z.coerce.number().int(t("register.vYears")).min(0).max(70),
    }),
    z.object({
      ...sharedFields,
      role: z.literal("PATIENT"),
      state: z.string().trim().min(2, t("register.vState")),
      bloodGroup: z.enum(BLOOD_GROUPS, { message: t("register.vBlood") }),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("register.vDob")),
    }),
  ]);
};
export type RegisterInput = z.input<ReturnType<typeof makeRegisterSchema>>;

export function register(input: RegisterInput) {
  return api<LoginResponse>("/auth/register", {
    method: "POST",
    body: input,
    schema: sessionSchema, // same shape as login — reuse it
  });
}
