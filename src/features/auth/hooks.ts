"use client";

import { useMutation } from "@tanstack/react-query";
import { login, register } from "./api";
import { useAuthStore } from "@/core/store/auth";

export function useLogin() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => signIn(data),
  });
}

export function useRegister() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: register,
    onSuccess: (data) => signIn(data), // auto-login, same as useLogin
  });
}
