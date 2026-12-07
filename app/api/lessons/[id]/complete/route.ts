import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { verifyStudentLessonAccess } from "@/lib/student-lesson-access";
import {
  canStudentCompleteLesson,
  mergeProgressUpdate,
} from "@/lib/video-learning";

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

  const existing = await prisma.studentLessonProgress.findUnique({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
  });

  // Allow final watchedSeconds flush if sent alongside complete request
  const merged = mergeProgressUpdate(
    {
      status: existing?.status ?? "NOT_STARTED",
      watchedSeconds: existing?.watchedSeconds ?? 0,
      lastPositionSeconds: existing?.lastPositionSeconds ?? 0,
      completionPercentage: existing?.completionPercentage ?? 0,
      trackingAvailable: existing?.trackingAvailable ?? true,
    },
    {
      watchedSeconds:
        typeof body.watchedSeconds === "number" ? body.watchedSeconds : undefined,
      lastPositionSeconds:
        typeof body.lastPositionSeconds === "number" ? body.lastPositionSeconds : undefined,
      trackingAvailable:
        typeof body.trackingAvailable === "boolean" ? body.trackingAvailable : undefined,
    },
    access.lesson.durationSeconds,
  );

  const eligibility = canStudentCompleteLesson({
    watchedSeconds: merged.watchedSeconds,
    durationSeconds: access.lesson.durationSeconds,
    trackingAvailable: merged.trackingAvailable,
    allowManualCompletion: access.lesson.allowManualCompletion,
    manualCompletionApproved: existing?.manualCompletionApproved ?? false,
  });

  if (!eligibility.allowed) {
    const message =
      eligibility.reason === "MANUAL_APPROVAL_REQUIRED"
        ? "Playback tracking is unavailable. Request admin approval for manual completion first."
        : "Watch at least 90% of this lesson before marking it as completed.";
    return Response.json(
      {
        error: message,
        reason: eligibility.reason,
        completionPercentage: merged.completionPercentage,
      },
      { status: 400 },
    );
  }

  const now = new Date();
  const isManual = eligibility.mode === "MANUAL";
  const saved = await prisma.studentLessonProgress.upsert({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
    update: {
      status: "COMPLETED",
      watchedSeconds: merged.watchedSeconds,
      lastPositionSeconds: merged.lastPositionSeconds,
      completionPercentage: Math.max(merged.completionPercentage, isManual ? 100 : merged.completionPercentage),
      trackingAvailable: merged.trackingAvailable,
      completedByManual: isManual,
      manualCompletionRequested: false,
      completedAt: existing?.completedAt ?? now,
      lastWatchedAt: now,
    },
    create: {
      studentId: auth.user.id,
      lessonId,
      status: "COMPLETED",
      watchedSeconds: merged.watchedSeconds,
      lastPositionSeconds: merged.lastPositionSeconds,
      completionPercentage: Math.max(merged.completionPercentage, isManual ? 100 : merged.completionPercentage),
      trackingAvailable: merged.trackingAvailable,
      completedByManual: isManual,
      manualCompletionRequested: false,
      completedAt: now,
      lastWatchedAt: now,
    },
  });

  return Response.json(saved);
}

