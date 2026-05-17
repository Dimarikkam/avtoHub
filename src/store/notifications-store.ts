import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppNotification } from "@/types";

interface NotificationsState {
  items: AppNotification[];
  unreadCount: () => number;
  addNotification: (n: Omit<AppNotification, "id" | "read" | "created_at">) => AppNotification;
  markRead: (id: string) => void;
  markAllRead: () => void;
  sendPush: (title: string, body: string) => Promise<boolean>;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      items: [],
      unreadCount: () => get().items.filter((n) => !n.read).length,
      addNotification: (notification) => {
        const created: AppNotification = {
          ...notification,
          id: `notif-${Date.now()}`,
          read: false,
          created_at: new Date().toISOString(),
        };
        set({ items: [created, ...get().items] });
        return created;
      },
      markRead: (id) =>
        set({
          items: get().items.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }),
      markAllRead: () =>
        set({
          items: get().items.map((n) => ({ ...n, read: true })),
        }),
      sendPush: async (title, body) => {
        if (typeof window === "undefined" || !("Notification" in window)) {
          return false;
        }

        let permission = Notification.permission;
        if (permission === "default") {
          permission = await Notification.requestPermission();
        }

        if (permission !== "granted") {
          return false;
        }

        new Notification(title, {
          body,
          icon: "/favicon.ico",
          tag: `autohub-${Date.now()}`,
        });
        return true;
      },
    }),
    { name: "autohub-notifications" }
  )
);
