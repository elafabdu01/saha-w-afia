"use client";

import { useMutation } from "@tanstack/react-query";
import { login } from "./api";
import { useAuthStore } from "@/core/store/auth";

export function useLogin() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => signIn(data),
  });
}
