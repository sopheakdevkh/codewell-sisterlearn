import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { verifyStudentLessonAccess } from "@/lib/student-lesson-access";
import { sanitizeAssignmentForStudent } from "@/lib/video-learning";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, context: RouteContext) {
  const auth = await requireStudentOrAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return Response.json({ error: "Invalid lesson ID" }, { status: 400 });
  }

  const access = await verifyStudentLessonAccess(auth.user.id, lessonId);
  if ("error" in access) return access.error;

  const progress = await prisma.studentLessonProgress.findUnique({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
    select: { status: true },
  });

  const isCompleted = progress?.status === "COMPLETED";
  if (!isCompleted) {
    return Response.json(
      { error: "Complete this lesson before accessing its assignments." },
      { status: 403 },
    );
  }

  const [assignments, submissions] = await Promise.all([
    prisma.lessonAssignment.findMany({
      where: { lessonId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.studentAssignmentSubmission.findMany({
      where: {
        studentId: auth.user.id,
        assignment: { lessonId },
      },
    }),
  ]);

  const submissionMap = new Map(submissions.map((s) => [s.assignmentId, s]));
  const items = assignments.map((a) => {
    const sub = submissionMap.get(a.id);
    return sanitizeAssignmentForStudent(
      a,
      true,
      sub
        ? {
            id: sub.id,
            submissionText: sub.submissionText,
            attachmentUrl: sub.attachmentUrl,
            submittedAt: sub.submittedAt.toISOString(),
          }
        : null,
    );
  });

  return Response.json(items);
}

