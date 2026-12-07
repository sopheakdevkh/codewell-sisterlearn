import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { verifyStudentLessonAccess } from "@/lib/student-lesson-access";
import { isValidUrlOrUploadPath } from "@/lib/video-learning";

type RouteContext = { params: Promise<{ id: string; assignmentId: string }> };

export async function POST(req: Request, context: RouteContext) {
  const auth = await requireStudentOrAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id, assignmentId: assignmentIdRaw } = await context.params;
  const lessonId = Number(id);
  const assignmentId = Number(assignmentIdRaw);

  if (
    !Number.isInteger(lessonId) ||
    lessonId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0
  ) {
    return Response.json({ error: "Invalid lesson or assignment ID" }, { status: 400 });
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

  if (progress?.status !== "COMPLETED") {
    return Response.json(
      { error: "Complete this lesson before submitting its assignment." },
      { status: 403 },
    );
  }

  const assignment = await prisma.lessonAssignment.findFirst({
    where: { id: assignmentId, lessonId },
    select: { id: true },
  });
  if (!assignment) {
    return Response.json({ error: "Assignment not found for this lesson." }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const submissionText =
    typeof body?.submissionText === "string" ? body.submissionText.trim().slice(0, 4000) : "";
  const attachmentUrlRaw =
    typeof body?.attachmentUrl === "string" ? body.attachmentUrl.trim() : "";

  if (!submissionText && !attachmentUrlRaw) {
    return Response.json(
      { error: "Enter a response or attach a file before submitting." },
      { status: 400 },
    );
  }

  if (attachmentUrlRaw && !isValidUrlOrUploadPath(attachmentUrlRaw)) {
    return Response.json({ error: "Invalid attachment URL." }, { status: 400 });
  }

  const saved = await prisma.studentAssignmentSubmission.upsert({
    where: {
      assignmentId_studentId: {
        assignmentId,
        studentId: auth.user.id,
      },
    },
    update: {
      submissionText: submissionText || null,
      attachmentUrl: attachmentUrlRaw || null,
      submittedAt: new Date(),
    },
    create: {
      assignmentId,
      studentId: auth.user.id,
      submissionText: submissionText || null,
      attachmentUrl: attachmentUrlRaw || null,
    },
  });

  return Response.json({
    id: saved.id,
    submissionText: saved.submissionText,
    attachmentUrl: saved.attachmentUrl,
    submittedAt: saved.submittedAt.toISOString(),
  });
}

