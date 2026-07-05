import { prisma } from "@/lib/prisma";
import { createUserNotification } from "@/lib/user-notifications-db";

export async function findDefaultAdminId(): Promise<number | null> {
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: { id: "asc" },
    select: { id: true },
  });
  return admin?.id ?? null;
}

export async function sendWelcomeNotification(userId: number, userName: string) {
  const adminId = await findDefaultAdminId();
  if (!adminId) return;

  const firstName = userName.trim().split(/\s+/)[0] || userName;

  await createUserNotification(
    userId,
    adminId,
    "Welcome to WMAD Donate!",
    `Welcome, ${firstName}! Thank you for joining our alumni community. Submit donations, share posts, and stay updated from your dashboard.`,
    "message",
  );
}

export async function sendDonationApprovedNotification(
  userId: number,
  adminId: number,
  amount: number,
) {
  await createUserNotification(
    userId,
    adminId,
    "Donation approved",
    `Your $${amount.toFixed(2)} donation was approved. Thank you for your generosity!`,
    "message",
  );
}
