import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));

  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let adminPayload;
  try {
    adminPayload = verifyToken(token);
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (adminPayload.role !== "ADMIN") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId } = await req.json();
  if (typeof userId !== "number") {
    return Response.json({ error: "userId is required" }, { status: 400 });
  }

  if (userId === adminPayload.id) {
    return Response.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      _count: {
        select: {
          lessonProgress: true,
          assignmentSubmissions: true,
        },
      },
    },
  });

  if (!target || target.role !== "MEMBER") {
    return Response.json({ error: "Student not found." }, { status: 404 });
  }

  if (target._count.lessonProgress > 0 || target._count.assignmentSubmissions > 0) {
    return Response.json(
      {
        error:
          "Cannot delete a student with learning progress or assignment submissions. Disable the account instead.",
      },
      { status: 409 },
    );
  }

  await prisma.user.delete({ where: { id: userId } });

  return Response.json({ success: true });
}
