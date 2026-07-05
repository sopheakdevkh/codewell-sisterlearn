import type { DashboardNotification } from "@/lib/user-notifications";

export type { DashboardNotification };

type DonationSnapshot = {
  id: number;
  amount: number;
  status: "PENDING" | "APPROVED";
};

type StoredStatuses = Record<number, "PENDING" | "APPROVED">;

function storageKey(userId: number) {
  return `wmad-donor-donation-status-${userId}`;
}

function loadStoredStatuses(userId: number): StoredStatuses | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return null;
    return JSON.parse(raw) as StoredStatuses;
  } catch {
    return null;
  }
}

function saveStoredStatuses(userId: number, statuses: StoredStatuses) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(statuses));
  } catch {
    // ignore quota errors
  }
}

function currentStatuses(donations: DonationSnapshot[]): StoredStatuses {
  return Object.fromEntries(donations.map((donation) => [donation.id, donation.status]));
}

export function buildDashboardNotifications(
  userId: number,
  donations: DonationSnapshot[],
): DashboardNotification[] {
  const stored = loadStoredStatuses(userId);
  const current = currentStatuses(donations);
  const notifications: DashboardNotification[] = [];

  if (!stored) {
    saveStoredStatuses(userId, current);
    return notifications;
  }

  const pendingCount = donations.filter((donation) => donation.status === "PENDING").length;
  if (pendingCount > 0) {
    notifications.push({
      id: "pending-summary",
      title: "Pending review",
      message: `You have ${pendingCount} donation request${pendingCount === 1 ? "" : "s"} waiting for admin approval.`,
      panel: "history",
      kind: "pending",
      senderName: "WMAD Admin",
      senderProfileImage: null,
    });
  }

  return notifications;
}

export function markDashboardNotificationsRead(
  userId: number,
  donations: DonationSnapshot[],
) {
  saveStoredStatuses(userId, currentStatuses(donations));
}

export function countUnreadApprovalNotifications(
  _userId: number,
  _donations: DonationSnapshot[],
): number {
  return 0;
}
