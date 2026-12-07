import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { getAdminVideoLearningWorkspaceData } from "@/lib/video-learning-db";

export async function GET(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const studentIdParam = url.searchParams.get("studentId");
  const lessonIdParam = url.searchParams.get("lessonId");

  const data = await getAdminVideoLearningWorkspaceData();
  let rows = data.studentProgress;

  if (studentIdParam && Number.isInteger(Number(studentIdParam))) {
    rows = rows.filter((r) => r.studentId === Number(studentIdParam));
  }
  if (lessonIdParam && Number.isInteger(Number(lessonIdParam))) {
    rows = rows.filter((r) => r.lessonId === Number(lessonIdParam));
  }

  return Response.json(rows);
}

export async function PATCH(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const studentId = Number(body?.studentId);
  const lessonId = Number(body?.lessonId);
  const action = typeof body?.action === "string" ? body.action : "";

  if (
    !Number.isInteger(studentId) ||
    studentId <= 0 ||
    !Number.isInteger(lessonId) ||
    lessonId <= 0
  ) {
    return Response.json(
      { error: "Valid studentId and lessonId are required." },
      { status: 400 },
    );
  }

  if (!["approve_manual", "mark_completed", "reset_progress"].includes(action)) {
    return Response.json({ error: "Unsupported progress action." }, { status: 400 });
  }

  const [student, lesson] = await Promise.all([
    prisma.user.findUnique({ where: { id: studentId }, select: { id: true, role: true } }),
    prisma.videoLesson.findUnique({
      where: { id: lessonId },
      select: { id: true, durationSeconds: true },
    }),
  ]);

  if (!student || student.role !== "MEMBER") {
    return Response.json({ error: "Student not found." }, { status: 404 });
  }
  if (!lesson) {
    return Response.json({ error: "Lesson not found." }, { status: 404 });
  }

  const now = new Date();

  if (action === "approve_manual") {
    const updated = await prisma.studentLessonProgress.upsert({
      where: { studentId_lessonId: { studentId, lessonId } },
      update: {
        manualCompletionApproved: true,
        manualCompletionRequested: false,
      },
      create: {
        studentId,
        lessonId,
        status: "IN_PROGRESS",
        trackingAvailable: false,
        manualCompletionApproved: true,
        manualCompletionRequested: false,
      },
    });
    return Response.json(updated);
  }

  if (action === "mark_completed") {
    const updated = await prisma.studentLessonProgress.upsert({
      where: { studentId_lessonId: { studentId, lessonId } },
      update: {
        status: "COMPLETED",
        completionPercentage: 100,
        manualCompletionApproved: true,
        manualCompletionRequested: false,
        completedByManual: true,
        completedAt: now,
        lastWatchedAt: now,
      },
      create: {
        studentId,
        lessonId,
        status: "COMPLETED",
        watchedSeconds: 0,
        lastPositionSeconds: 0,
        completionPercentage: 100,
        trackingAvailable: false,
        manualCompletionApproved: true,
        manualCompletionRequested: false,
        completedByManual: true,
        completedAt: now,
        lastWatchedAt: now,
      },
    });
    return Response.json(updated);
  }

  // reset_progress
  const updated = await prisma.studentLessonProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    update: {
      status: "NOT_STARTED",
      watchedSeconds: 0,
      lastPositionSeconds: 0,
      completionPercentage: 0,
      trackingAvailable: true,
      manualCompletionApproved: false,
      manualCompletionRequested: false,
      manualCompletionReason: null,
      completedByManual: false,
      completedAt: null,
    },
    create: {
      studentId,
      lessonId,
      status: "NOT_STARTED",
    },
  });

  return Response.json(updated);
}

