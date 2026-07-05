import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  countUnreadNotificationsForUser,
  findNotificationsForUser,
  markAllNotificationsReadForUser,
  markNotificationRead,
  markNotificationUnread,
} from "@/lib/user-notifications-db";

async function requireApprovedMember(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));
  if (!token) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== "MEMBER") {
      return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
    }

    const member = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, status: true },
    });

    if (!member || member.status !== "APPROVED") {
      return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
    }

    return { userId: member.id };
  } catch {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
}

export async function GET(req: Request) {
  const auth = await requireApprovedMember(req);
  if ("error" in auth && auth.error) return auth.error;

  const [notifications, unreadCount] = await Promise.all([
    findNotificationsForUser(auth.userId),
    countUnreadNotificationsForUser(auth.userId),
  ]);

  return Response.json({ notifications, unreadCount });
}

export async function PATCH(req: Request) {
  const auth = await requireApprovedMember(req);
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json().catch(() => ({}));
  const markAll = body?.all === true;

  if (markAll) {
    await markAllNotificationsReadForUser(auth.userId);
    return Response.json({ ok: true });
  }

  const notificationId = Number(body?.id);
  if (!Number.isFinite(notificationId)) {
    return Response.json({ error: "Notification id is required." }, { status: 400 });
  }

  if (body?.read === false) {
    await markNotificationUnread(notificationId, auth.userId);
  } else {
    await markNotificationRead(notificationId, auth.userId);
  }

  return Response.json({ ok: true });
}
