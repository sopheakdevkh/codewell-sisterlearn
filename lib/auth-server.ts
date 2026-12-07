import { getTokenFromCookieHeader, verifyToken, type AuthPayload } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type AuthenticatedUser = {
  id: number;
  role: "ADMIN" | "MEMBER";
  status: "PENDING" | "APPROVED" | "DISABLED";
  name: string;
  email: string;
};

export async function requireAuthenticatedUser(
  req: Request,
): Promise<{ user: AuthenticatedUser } | { error: Response }> {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));
  if (!token) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  let payload: AuthPayload;
  try {
    payload = verifyToken(token);
  } catch {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      role: true,
      status: true,
      name: true,
      email: true,
    },
  });

  if (!user || user.status !== "APPROVED") {
    return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user };
}

export async function requireAdminUser(
  req: Request,
): Promise<{ user: AuthenticatedUser } | { error: Response }> {
  const auth = await requireAuthenticatedUser(req);
  if ("error" in auth) return auth;

  if (auth.user.role !== "ADMIN") {
    return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return auth;
}

export async function requireStudentOrAdminUser(
  req: Request,
): Promise<{ user: AuthenticatedUser } | { error: Response }> {
  return requireAuthenticatedUser(req);
}

