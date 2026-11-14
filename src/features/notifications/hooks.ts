"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotificationsStore } from "@/core/store/notifications";
import { getNotifications, markNotificationsRead, type AppNotification } from "./api";

/** Server state for notifications; also feeds the global unread badge. */
export function useNotifications() {
  const setUnread = useNotificationsStore((s) => s.setUnread);
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  useEffect(() => {
    setUnread(query.data?.items.filter((n) => !n.read).length ?? 0);
  }, [query.data, setUnread]);

  return query;
}

/** Optimistic mark-as-read for a single item or all at once. */
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markNotificationsRead,
    onMutate: async (payload: { id?: number; all?: boolean }) => {
      await qc.cancelQueries({ queryKey: ["notifications"] });
      const prev = qc.getQueryData<{ items: AppNotification[] }>(["notifications"]);
      if (prev) {
        const items = prev.items.map((n) =>
          payload.all || n.id === payload.id ? { ...n, read: true } : n
        );
        qc.setQueryData(["notifications"], { ...prev, items });
      }
      return { prev };
    },
    onError: (_err, _payload, ctx) => {
      if (ctx?.prev) qc.setQueryData(["notifications"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
