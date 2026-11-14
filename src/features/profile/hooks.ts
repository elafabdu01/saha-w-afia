"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe } from "./api";

export function useProfile() {
  return useQuery({ queryKey: ["me"], queryFn: getMe, staleTime: 5 * 60_000 });
}
