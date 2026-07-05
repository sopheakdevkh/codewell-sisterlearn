import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeUserNotificationKind,
  serializeUserNotification,
  type SendUserNotificationInput,
  type UserNotificationItem,
  type UserNotificationRecord,
} from "@/lib/user-notifications";

function isMissingUserNotificationTable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? error.code : undefined;
  return code === "P2021" || code === "42P01";
}

const NOTIFICATION_COLUMNS = Prisma.sql`
  n.id, n."userId", n.title, n.body, n.kind, n."readAt", n."createdById", n."createdAt"
`;

export async function findApprovedMemberIds(): Promise<number[]> {
  const rows = await prisma.$queryRaw<Array<{ id: number }>>`
    SELECT id FROM "User"
    WHERE role = 'MEMBER' AND status = 'APPROVED'
    ORDER BY id ASC
  `;
  return rows.map((row) => row.id);
}

export async function findApprovedMemberById(userId: number) {
  const rows = await prisma.$queryRaw<Array<{ id: number; name: string; email: string }>>`
    SELECT id, name, email FROM "User"
    WHERE id = ${userId} AND role = 'MEMBER' AND status = 'APPROVED'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function createUserNotification(
  userId: number,
  createdById: number,
  title: string,
  body: string,
  kind: string,
) {
  const rows = await prisma.$queryRaw<UserNotificationRecord[]>`
    INSERT INTO "UserNotification" ("userId", title, body, kind, "createdById", "createdAt")
    VALUES (${userId}, ${title}, ${body}, ${kind}, ${createdById}, NOW())
    RETURNING id, "userId", title, body, kind, "readAt", "createdById", "createdAt"
  `;
  return serializeUserNotification(rows[0]);
}

export async function sendUserNotifications(
  createdById: number,
  input: SendUserNotificationInput,
): Promise<{ sentCount: number; recipientIds: number[] }> {
  const kind = normalizeUserNotificationKind(input.kind);
  let recipientIds: number[] = [];

  if (input.recipientType === "all") {
    recipientIds = await findApprovedMemberIds();
  } else if (input.userId) {
    const member = await findApprovedMemberById(input.userId);
    if (!member) {
      throw new Error("MEMBER_NOT_FOUND");
    }
    recipientIds = [member.id];
  }

  if (recipientIds.length === 0) {
    return { sentCount: 0, recipientIds: [] };
  }

  for (const userId of recipientIds) {
    await createUserNotification(userId, createdById, input.title, input.body, kind);
  }

  return { sentCount: recipientIds.length, recipientIds };
}

export async function findNotificationsForUser(userId: number, limit = 50): Promise<UserNotificationItem[]> {
  try {
    const rows = await prisma.$queryRaw<
      Array<
        UserNotificationRecord & {
          senderName: string;
          senderProfileImage: string | null;
        }
      >
    >`
      SELECT
        ${NOTIFICATION_COLUMNS},
        s.name AS "senderName",
        s."profileImage" AS "senderProfileImage"
      FROM "UserNotification" n
      INNER JOIN "User" s ON s.id = n."createdById"
      WHERE n."userId" = ${userId}
      ORDER BY n."createdAt" DESC
      LIMIT ${limit}
    `;
    return rows.map((row) =>
      serializeUserNotification(row, {
        senderName: row.senderName,
        senderProfileImage: row.senderProfileImage,
      }),
    );
  } catch (error) {
    if (isMissingUserNotificationTable(error)) return [];
    throw error;
  }
}

export async function countUnreadNotificationsForUser(userId: number): Promise<number> {
  try {
    const rows = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::bigint AS count
      FROM "UserNotification"
      WHERE "userId" = ${userId} AND "readAt" IS NULL
    `;
    return Number(rows[0]?.count ?? 0);
  } catch (error) {
    if (isMissingUserNotificationTable(error)) return 0;
    throw error;
  }
}

export async function markNotificationRead(notificationId: number, userId: number) {
  await prisma.$executeRaw`
    UPDATE "UserNotification"
    SET "readAt" = NOW()
    WHERE id = ${notificationId} AND "userId" = ${userId} AND "readAt" IS NULL
  `;
}

export async function markNotificationUnread(notificationId: number, userId: number) {
  await prisma.$executeRaw`
    UPDATE "UserNotification"
    SET "readAt" = NULL
    WHERE id = ${notificationId} AND "userId" = ${userId}
  `;
}

export async function markAllNotificationsReadForUser(userId: number) {
  await prisma.$executeRaw`
    UPDATE "UserNotification"
    SET "readAt" = NOW()
    WHERE "userId" = ${userId} AND "readAt" IS NULL
  `;
}

export async function findNotificationsSentByAdmin(
  createdById: number,
  limit = 80,
): Promise<UserNotificationItem[]> {
  try {
    const rows = await prisma.$queryRaw<
      Array<
        UserNotificationRecord & {
          recipientName: string;
          recipientEmail: string;
        }
      >
    >`
      SELECT
        ${NOTIFICATION_COLUMNS},
        u.name AS "recipientName",
        u.email AS "recipientEmail"
      FROM "UserNotification" n
      INNER JOIN "User" u ON u.id = n."userId"
      WHERE n."createdById" = ${createdById}
      ORDER BY n."createdAt" DESC
      LIMIT ${limit}
    `;
    return rows.map((row) =>
      serializeUserNotification(row, {
        recipientName: row.recipientName,
        recipientEmail: row.recipientEmail,
      }),
    );
  } catch (error) {
    if (isMissingUserNotificationTable(error)) return [];
    throw error;
  }
}
