"use client";

import { z } from "zod";
import { api } from "@/core/api/http";
import type { TFn } from "@/core/i18n";

/**
 * Validation philosophy: every message tells the user exactly what to fix.
 * A blank field says "please enter X"; a badly formatted field says why the
 * format is wrong (email shape, minimum length, date pattern, ...).
 * Login only checks presence — length rules belong to registration.
 */

/** Shared shape checks (blank vs malformed are different messages). */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailField = (t: TFn) =>
  z
    .string()
    .trim()
    .min(1, t("register.vEmailRequired"))
    .refine((v) => EMAIL_RE.test(v), t("register.vEmail"));

const passwordField = (t: TFn) =>
  z
    .string()
    .min(1, t("register.vPasswordRequired"))
    .min(8, t("register.vPasswordShort"));

/** Login validation with localized messages (presence only). */
export const makeLoginSchema = (t: TFn) =>
  z.object({
    role: z.enum(["DOCTOR", "PATIENT"]),
    email: emailField(t),
    password: z.string().min(1, t("register.vPasswordRequired")),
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
    name: z
      .string()
      .trim()
      .min(1, t("register.vNameRequired"))
      .min(3, t("register.vNameMin"))
      .max(80, t("register.vNameMax")),
    email: emailField(t),
    password: passwordField(t),
    phone: z
      .string()
      .trim()
      .min(1, t("register.vPhoneRequired"))
      .min(6, t("register.vPhoneShort")),
    city: z.string().trim().min(1, t("register.vCitySelect")),
  };
  return z.discriminatedUnion("role", [
    z.object({
      ...sharedFields,
      role: z.literal("DOCTOR"),
      state: z.string().trim().min(1, t("register.vStateSelect")),
      qualification: z
        .string()
        .trim()
        .min(1, t("register.vQualificationRequired"))
        .min(2, t("register.vQualification"))
        .max(80, t("register.vNameMax")),
      specialization: z
        .string()
        .trim()
        .min(1, t("register.vSpecializationRequired"))
        .min(2, t("register.vSpecialization"))
        .max(60, t("register.vNameMax")),
      hospital: z
        .string()
        .trim()
        .min(1, t("register.vHospitalRequired"))
        .min(2, t("register.vHospital"))
        .max(80, t("register.vNameMax")),
      yearsExperience: z.coerce
        .number({ message: t("register.vYears") })
        .int(t("register.vYearsWhole"))
        .min(0, t("register.vYearsMin"))
        .max(70, t("register.vYearsMax")),
    }),
    z.object({
      ...sharedFields,
      role: z.literal("PATIENT"),
      state: z.string().trim().min(1, t("register.vStateSelect")),
      bloodGroup: z.enum(BLOOD_GROUPS, { message: t("register.vBlood") }),
      dob: z
        .string()
        .min(1, t("register.vDobRequired"))
        .regex(/^\d{4}-\d{2}-\d{2}$/, t("register.vDob")),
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
