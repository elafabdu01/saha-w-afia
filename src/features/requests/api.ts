"use client";

import { z } from "zod";
import { api } from "@/core/api/http";

export const accessRequestSchema = z.object({
  id: z.number().int(),
  patientId: z.string(),
  doctorId: z.string(),
  doctorName: z.string(),
  patientName: z.string(),
  status: z.enum(["PENDING", "APPROVED", "DENIED", "REVOKED"]),
  requestedAt: z.string(),
  decidedAt: z.string().nullable(),
  mine: z.enum(["incoming", "outgoing"]),
});
export type AccessRequest = z.infer<typeof accessRequestSchema>;

export function getAccessRequests() {
  return api<{ items: AccessRequest[] }>("/access-requests", {
    schema: z.object({ items: z.array(accessRequestSchema) }),
  });
}

export function requestAccess(patientId: string) {
  return api<{ request: AccessRequest }>("/access-requests", {
    method: "POST",
    body: { patientId },
    schema: z.object({ request: accessRequestSchema }),
  });
}

const decideResponse = z.object({ request: z.object({ id: z.number().int() }) });

export function decideAccess(payload: { id: number; decision: "APPROVE" | "DENY" | "REVOKE" }) {
  return api<{ ok: boolean }>("/access-requests/decide", {
    method: "POST",
    body: payload,
    schema: decideResponse.transform(() => ({ ok: true })),
  });
}
