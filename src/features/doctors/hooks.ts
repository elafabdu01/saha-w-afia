"use client";

import { useQuery } from "@tanstack/react-query";
import { getNearDoctors } from "./api";

export function useNearDoctors() {
  return useQuery({
    queryKey: ["doctors", "near"],
    queryFn: getNearDoctors,
    staleTime: 60_000,
  });
}
