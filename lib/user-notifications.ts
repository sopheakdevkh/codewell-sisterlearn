import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";

export const USER_NOTIFICATION_KINDS = ["news", "message"] as const;

export type UserNotificationKind = (typeof USER_NOTIFICATION_KINDS)[number];

export type UserNotificationRecord = {
  id: number;
  userId: number;
  title: string;
  body: string;
  kind: string;
  readAt: Date | null;
  createdById: number;
  createdAt: Date;
};

export type UserNotificationItem = {
  id: number;
  userId: number;
  title: string;
  body: string;
  kind: UserNotificationKind;
  readAt: string | null;
  createdById: number;
  createdAt: string;
  recipientName?: string;
  recipientEmail?: string;
  senderName?: string;
  senderProfileImage?: string | null;
};

export type SendUserNotificationInput = {
  recipientType: "all" | "single";
  userId?: number;
  title: string;
  body: string;
  kind: UserNotificationKind;
};

export type DashboardNotification = {
  id: string;
  title: string;
  message: string;
  panel: DashboardPanel;
  kind: "approved" | "pending" | UserNotificationKind;
  serverId?: number;
  isUnread?: boolean;
  senderName?: string;
  senderProfileImage?: string | null;
  createdAt?: string;
};

export function normalizeUserNotificationKind(value: unknown): UserNotificationKind {
  if (typeof value === "string" && (USER_NOTIFICATION_KINDS as readonly string[]).includes(value)) {
    return value as UserNotificationKind;
  }
  return "news";
}

export function serializeUserNotification(
  row: UserNotificationRecord,
  extra?: {
    recipientName?: string;
    recipientEmail?: string;
    senderName?: string;
    senderProfileImage?: string | null;
  },
): UserNotificationItem {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    body: row.body,
    kind: normalizeUserNotificationKind(row.kind),
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdById: row.createdById,
    createdAt: row.createdAt.toISOString(),
    recipientName: extra?.recipientName,
    recipientEmail: extra?.recipientEmail,
    senderName: extra?.senderName,
    senderProfileImage: extra?.senderProfileImage ?? null,
  };
}

export function mapServerNotifications(items: UserNotificationItem[]): DashboardNotification[] {
  return items.map((item) => ({
    id: `server-${item.id}`,
    title: item.title,
    message: item.body,
    panel: item.title === "Donation approved" ? "history" : "overview",
    kind: item.kind,
    serverId: item.id,
    isUnread: !item.readAt,
    senderName: item.senderName ?? "WMAD Admin",
    senderProfileImage: item.senderProfileImage ?? null,
    createdAt: item.createdAt,
  }));
}

export function parseSendUserNotificationBody(body: unknown): SendUserNotificationInput | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;

  const recipientType = data.recipientType === "single" ? "single" : data.recipientType === "all" ? "all" : null;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const messageBody = typeof data.body === "string" ? data.body.trim() : "";

  if (!recipientType || !title || !messageBody) return null;

  const userId = Number(data.userId);
  if (recipientType === "single" && !Number.isFinite(userId)) return null;

  return {
    recipientType,
    userId: recipientType === "single" ? userId : undefined,
    title,
    body: messageBody,
    kind: normalizeUserNotificationKind(data.kind),
  };
}
