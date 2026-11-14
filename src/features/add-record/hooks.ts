"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import type { MedicalRecord } from "@/features/history/api";
import { createRecord, type AddRecordInput } from "./api";

/** Optimistic append into the records cache, rolled back on failure. */
export function useCreateRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRecord,
    onMutate: async (input: AddRecordInput) => {
      await qc.cancelQueries({ queryKey: ["records"] });
      const prev = qc.getQueryData<{ items: MedicalRecord[] }>(["records", "all"]);
      if (prev) {
        const optimistic: MedicalRecord = {
          id: -Date.now(),
          patientId: "…",
          patientName: input.patientName,
          disease: input.disease,
          description: input.description,
          prescription: input.prescription,
          city: input.city,
          state: input.state,
          doctor: "You",
          date: format(new Date(), "yyyy-MM-dd"),
        };
        qc.setQueryData(["records", "all"], { items: [optimistic, ...prev.items] });
      }
      return { prev };
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.prev) qc.setQueryData(["records", "all"], ctx.prev);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["records"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
