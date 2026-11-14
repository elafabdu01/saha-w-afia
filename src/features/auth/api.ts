"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const loginInputSchema = z.object({
  role: z.enum(["DOCTOR", "PATIENT"]),
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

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

const sharedFields = {
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(80),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().trim().min(6, "Phone number is required"),
  city: z.string().trim().min(2, "City is required"),
};

export const registerInputSchema = z.discriminatedUnion("role", [
  z.object({
    ...sharedFields,
    role: z.literal("DOCTOR"),
    qualification: z.string().trim().min(2, "Qualification is required").max(80),
    specialization: z.string().trim().min(2, "Specialization is required").max(60),
    hospital: z.string().trim().min(2, "Hospital/clinic is required").max(80),
    yearsExperience: z.coerce.number().int("Years must be a number").min(0).max(70),
  }),
  z.object({
    ...sharedFields,
    role: z.literal("PATIENT"),
    state: z.string().trim().min(2, "State is required"),
    bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select a blood group" }),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  }),
]);
export type RegisterInput = z.infer<typeof registerInputSchema>;

export function register(input: RegisterInput) {
  return api<LoginResponse>("/auth/register", {
    method: "POST",
    body: input,
    schema: sessionSchema, // same shape as login — reuse it
  });
}
