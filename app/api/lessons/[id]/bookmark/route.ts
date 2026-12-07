import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { verifyStudentLessonAccess } from "@/lib/student-lesson-access";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, context: RouteContext) {
  const auth = await requireStudentOrAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return Response.json({ error: "Invalid lesson ID" }, { status: 400 });
  }

  const access = await verifyStudentLessonAccess(auth.user.id, lessonId);
  if ("error" in access) return access.error;

  const body = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
  const existing = await prisma.studentLessonBookmark.findUnique({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
  });

  const targetState =
    typeof body.bookmarked === "boolean" ? body.bookmarked : !existing;

  if (targetState && !existing) {
    await prisma.studentLessonBookmark.create({
      data: {
        studentId: auth.user.id,
        lessonId,
      },
    });
  } else if (!targetState && existing) {
    await prisma.studentLessonBookmark.delete({
      where: {
        studentId_lessonId: {
          studentId: auth.user.id,
          lessonId,
        },
      },
    });
  }

  return Response.json({ lessonId, isBookmarked: targetState });
}

