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
    "Welcome to SisterLearn!",
    `Welcome, ${firstName}! Browse your Grade 9 video lessons, track your learning progress, and unlock assignments after completing each lesson.`,
    "message",
  );
}
