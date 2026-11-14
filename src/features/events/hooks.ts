"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/core/errors/api-error";
import { getEvent, getEvents } from "./api";

export function useEvents() {
  return useQuery({ queryKey: ["events"], queryFn: getEvents, staleTime: 5 * 60_000 });
}

export function useEvent(id?: string) {
  return useQuery({
    queryKey: ["events", id],
    queryFn: () => getEvent(Number(id)),
    enabled: Boolean(id && Number.isInteger(Number(id))),
    retry: (count, error) => {
      if (error instanceof ApiError && error.code === "EVENT_NOT_FOUND") return false;
      return count < 1;
    },
  });
}
