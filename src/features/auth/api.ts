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
