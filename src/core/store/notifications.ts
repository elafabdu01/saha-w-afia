"use client";

import { create } from "zustand";

interface NotificationsState {
  unread: number;
  setUnread: (unread: number) => void;
}

/** Global badge count for session + notifications (per the methodology). */
export const useNotificationsStore = create<NotificationsState>((set) => ({
  unread: 0,
  setUnread: (unread) => set({ unread }),
}));
