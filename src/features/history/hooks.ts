"use client";

import { useQuery } from "@tanstack/react-query";
import { getPatient, getRecords } from "./api";
import { ApiError } from "@/core/errors/api-error";

export function useRecords(patientId?: string) {
  return useQuery({
    queryKey: ["records", patientId ?? "all"],
    queryFn: () => getRecords(patientId),
    retry: (count, error) => {
      // Access denials are meaningful responses, not transient failures.
      if (
        error instanceof ApiError &&
        ["ACCESS_REQUEST_REQUIRED", "REQUEST_PENDING", "PATIENT_NOT_FOUND", "FORBIDDEN"].includes(error.code)
      ) {
        return false;
      }
      return count < 1;
    },
  });
}

export function usePatient(id?: string) {
  return useQuery({
    queryKey: ["patient", id],
    queryFn: () => getPatient(id as string),
    enabled: Boolean(id),
    retry: (count, error) => {
      if (error instanceof ApiError && (error.code === "PATIENT_NOT_FOUND" || error.code === "FORBIDDEN")) {
        return false;
      }
      return count < 1;
    },
  });
}
