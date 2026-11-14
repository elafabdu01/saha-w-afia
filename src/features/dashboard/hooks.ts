"use client";

import { useQuery } from "@tanstack/react-query";
import { getDiseaseStats, getStats } from "./api";

export function useStats() {
  return useQuery({ queryKey: ["stats"], queryFn: getStats });
}

export function useDiseaseStats() {
  return useQuery({ queryKey: ["stats", "diseases"], queryFn: getDiseaseStats });
}
