"use client";

import { useQuery } from "@tanstack/react-query";
import { getVaccinations } from "./api";

export function useVaccinations() {
  return useQuery({
    queryKey: ["vaccinations"],
    queryFn: getVaccinations,
    staleTime: 60_000,
  });
}
