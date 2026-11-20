"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decideAccess, getAccessRequests, requestAccess } from "./api";

export function useAccessRequests() {
  return useQuery({
    queryKey: ["access-requests"],
    queryFn: getAccessRequests,
    staleTime: 30_000,
  });
}

/** Doctor side: ask a patient for permission (or re-ask after a denial). */
export function useRequestAccess() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: requestAccess,
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["access-requests"] });
      qc.invalidateQueries({ queryKey: ["patient"] });
      qc.invalidateQueries({ queryKey: ["records"] });
    },
  });
}

/** Patient side: approve / deny / revoke. */
export function useDecideAccess() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: decideAccess,
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["access-requests"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
