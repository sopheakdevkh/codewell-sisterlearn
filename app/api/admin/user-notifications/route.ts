import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { parseSendUserNotificationBody } from "@/lib/user-notifications";
import {
  findNotificationsSentByAdmin,
  sendUserNotifications,
} from "@/lib/user-notifications-db";

async function requireAdmin(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));
  if (!token) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== "ADMIN") {
      return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
    }
    return { payload };
  } catch {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const notifications = await findNotificationsSentByAdmin(auth.payload.id);
  return Response.json(notifications);
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json();
  const input = parseSendUserNotificationBody(body);
  if (!input) {
    return Response.json(
      { error: "Title, message, and recipient are required." },
      { status: 400 },
    );
  }

  try {
    const result = await sendUserNotifications(auth.payload.id, input);
    if (result.sentCount === 0) {
      return Response.json(
        { error: "No approved members found to receive this message." },
        { status: 400 },
      );
    }
    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "MEMBER_NOT_FOUND") {
      return Response.json({ error: "Selected member was not found or is not approved." }, { status: 404 });
    }
    throw error;
  }
}
