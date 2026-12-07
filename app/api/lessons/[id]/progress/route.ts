import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { verifyStudentLessonAccess } from "@/lib/student-lesson-access";
import { mergeProgressUpdate } from "@/lib/video-learning";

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

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid progress payload." }, { status: 400 });
  }

  const existing = await prisma.studentLessonProgress.findUnique({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
  });

  const current = {
    status: existing?.status ?? ("NOT_STARTED" as const),
    watchedSeconds: existing?.watchedSeconds ?? 0,
    lastPositionSeconds: existing?.lastPositionSeconds ?? 0,
    completionPercentage: existing?.completionPercentage ?? 0,
    trackingAvailable: existing?.trackingAvailable ?? true,
  };

  const merged = mergeProgressUpdate(
    current,
    {
      watchedSeconds:
        typeof body.watchedSeconds === "number" ? body.watchedSeconds : undefined,
      deltaWatchedSeconds:
        typeof body.deltaWatchedSeconds === "number" ? body.deltaWatchedSeconds : undefined,
      lastPositionSeconds:
        typeof body.lastPositionSeconds === "number" ? body.lastPositionSeconds : undefined,
      trackingAvailable:
        typeof body.trackingAvailable === "boolean" ? body.trackingAvailable : undefined,
    },
    access.lesson.durationSeconds,
  );

  const manualCompletionRequested =
    typeof body.manualCompletionRequested === "boolean"
      ? body.manualCompletionRequested
      : (existing?.manualCompletionRequested ?? false);

  const manualCompletionReason =
    typeof body.manualCompletionReason === "string" && body.manualCompletionReason.trim()
      ? body.manualCompletionReason.trim().slice(0, 500)
      : (existing?.manualCompletionReason ?? null);

  const now = new Date();
  const saved = await prisma.studentLessonProgress.upsert({
    where: {
      studentId_lessonId: {
        studentId: auth.user.id,
        lessonId,
      },
    },
    update: {
      status: merged.status,
      watchedSeconds: merged.watchedSeconds,
      lastPositionSeconds: merged.lastPositionSeconds,
      completionPercentage: merged.completionPercentage,
      trackingAvailable: merged.trackingAvailable,
      manualCompletionRequested,
      manualCompletionReason,
      lastWatchedAt: now,
    },
    create: {
      studentId: auth.user.id,
      lessonId,
      status: merged.status,
      watchedSeconds: merged.watchedSeconds,
      lastPositionSeconds: merged.lastPositionSeconds,
      completionPercentage: merged.completionPercentage,
      trackingAvailable: merged.trackingAvailable,
      manualCompletionRequested,
      manualCompletionReason,
      lastWatchedAt: now,
    },
  });

  return Response.json(saved);
}

