import type { Notification as AppNotification } from "@/backend";
import { useActor } from "@/hooks/useActor";
import { useCallback, useEffect, useState } from "react";

export type { AppNotification };

export type NotifType =
  | "offer"
  | "showing"
  | "inquiry"
  | "listing"
  | "rsvp"
  | "general"
  | "priceAlert"
  | "savedSearchMatch";

/** Legacy no-op: backend now creates notifications automatically on actions */
export function addNotification(_notif: Record<string, unknown>) {
  // Notifications are now created server-side; this is intentionally a no-op.
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export interface DisplayNotification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: number;
  propertyId?: string;
}

function toDisplay(n: AppNotification): DisplayNotification {
  const kind =
    typeof n.notifType === "string"
      ? n.notifType
      : (Object.keys(n.notifType as object)[0] ?? "general");

  const typeMap: Record<string, NotifType> = {
    offerSubmitted: "offer",
    offerStatusChanged: "offer",
    tourRequested: "showing",
    tourStatusChanged: "showing",
    inquiryReceived: "inquiry",
    general: "general",
    priceAlert: "priceAlert",
    savedSearchMatch: "savedSearchMatch",
  };

  const mappedType = typeMap[kind] ?? "general";

  // For price alerts and saved search matches the full message IS the title —
  // show it in the 2-line slot and leave the secondary message slot empty.
  const isPriceAlert =
    mappedType === "priceAlert" || mappedType === "savedSearchMatch";

  const propertyId =
    n.relatedId !== undefined && n.relatedId !== null
      ? n.relatedId.toString()
      : undefined;

  return {
    id: String(n.id),
    type: mappedType,
    title: n.message,
    message: isPriceAlert ? "" : n.message,
    isRead: n.isRead,
    createdAt: Number(n.timestamp) / 1_000_000, // nanoseconds → ms
    propertyId,
  };
}

export function useNotifications(principalStr?: string) {
  const { actor } = useActor();
  const [notifications, setNotifications] = useState<DisplayNotification[]>([]);

  const load = useCallback(async () => {
    if (!actor || !principalStr) {
      setNotifications([]);
      return;
    }
    try {
      const raw = await actor.getNotifications();
      setNotifications(
        raw
          .map(toDisplay)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 50),
      );
    } catch {
      setNotifications([]);
    }
  }, [actor, principalStr]);

  useEffect(() => {
    load();
    // Refresh every 30 seconds when the tab is visible
    const interval = setInterval(() => {
      if (!document.hidden) load();
    }, 30_000);
    return () => clearInterval(interval);
  }, [load]);

  const markRead = useCallback(
    async (id: string) => {
      if (!actor) return;
      try {
        await actor.markNotificationRead(BigInt(id));
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
        );
      } catch {
        // optimistic update already done
      }
    },
    [actor],
  );

  const markAllRead = useCallback(async () => {
    if (!actor) return;
    try {
      await actor.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  }, [actor]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return { notifications, unreadCount, markRead, markAllRead, reload: load };
}
