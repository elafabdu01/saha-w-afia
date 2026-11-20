"use client";

import { useQuery } from "@tanstack/react-query";
import { getDiseaseStats, getDoctorStats, getSpreadStats, getStats } from "./api";

export function useStats() {
  return useQuery({ queryKey: ["stats"], queryFn: getStats });
}

export function useDiseaseStats() {
  return useQuery({ queryKey: ["stats", "diseases"], queryFn: getDiseaseStats });
}

export function useDoctorStats() {
  return useQuery({ queryKey: ["stats", "doctors"], queryFn: getDoctorStats });
}

export function useSpreadStats() {
  return useQuery({ queryKey: ["stats", "spread"], queryFn: getSpreadStats });
}
