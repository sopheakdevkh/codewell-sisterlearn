import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { validateLessonPayload } from "@/lib/video-learning";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return Response.json({ error: "Invalid lesson ID" }, { status: 400 });
  }

  const existing = await prisma.videoLesson.findUnique({
    where: { id: lessonId },
    include: {
      materials: true,
      assignments: true,
      studentTargets: true,
    },
  });
  if (!existing) {
    return Response.json({ error: "Lesson not found" }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Lightweight toggle mode (publish/unpublish, manual completion toggle, or student assignment update)
  const keys = Object.keys(body);
  const isToggleOnly =
    keys.length > 0 &&
    keys.every((k) =>
      ["isPublished", "allowManualCompletion", "assignToAll", "assignedStudentIds"].includes(k),
    );

  if (isToggleOnly) {
    const nextPublished =
      typeof body.isPublished === "boolean" ? body.isPublished : existing.isPublished;
    const nextManual =
      typeof body.allowManualCompletion === "boolean"
        ? body.allowManualCompletion
        : existing.allowManualCompletion;
    const nextAssignToAll =
      typeof body.assignToAll === "boolean" ? body.assignToAll : existing.assignToAll;

    let studentIdsToWrite: number[] | null = null;
    if ("assignToAll" in body || "assignedStudentIds" in body) {
      if (!nextAssignToAll) {
        const rawIds = Array.isArray(body.assignedStudentIds)
          ? body.assignedStudentIds
          : existing.studentTargets.map((t) => t.studentId);
        const ids = [
          ...new Set(
            rawIds.map((item) => Number(item)).filter((n) => Number.isInteger(n) && n > 0),
          ),
        ];
        if (ids.length === 0) {
          return Response.json(
            { error: "Select at least one student or assign to all students." },
            { status: 400 },
          );
        }
        studentIdsToWrite = ids;
      } else {
        studentIdsToWrite = [];
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (studentIdsToWrite !== null) {
        await tx.lessonStudentTarget.deleteMany({ where: { lessonId } });
        if (studentIdsToWrite.length > 0) {
          await tx.lessonStudentTarget.createMany({
            data: studentIdsToWrite.map((studentId) => ({ lessonId, studentId })),
          });
        }
      }

      return tx.videoLesson.update({
        where: { id: lessonId },
        data: {
          isPublished: nextPublished,
          publishedAt: nextPublished ? existing.publishedAt ?? new Date() : null,
          allowManualCompletion: nextManual,
          assignToAll: nextAssignToAll,
        },
        include: {
          subject: { select: { id: true, titleEn: true, titleKm: true } },
          chapter: { select: { id: true, titleEn: true, titleKm: true } },
          materials: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
          assignments: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
          studentTargets: { select: { studentId: true } },
        },
      });
    });

    return Response.json(updated);
  }

  // Full edit mode
  const parsed = validateLessonPayload(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const data = parsed.data;

  const chapter = await prisma.chapter.findUnique({
    where: { id: data.chapterId },
    select: { id: true, subjectId: true },
  });
  if (!chapter || chapter.subjectId !== data.subjectId) {
    return Response.json(
      { error: "Selected chapter does not belong to the selected subject." },
      { status: 400 },
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.lessonMaterial.deleteMany({ where: { lessonId } });
    await tx.lessonAssignment.deleteMany({ where: { lessonId } });
    await tx.lessonStudentTarget.deleteMany({ where: { lessonId } });

    return tx.videoLesson.update({
      where: { id: lessonId },
      data: {
        subjectId: data.subjectId,
        chapterId: data.chapterId,
        titleEn: data.titleEn,
        titleKm: data.titleKm,
        descriptionEn: data.descriptionEn,
        descriptionKm: data.descriptionKm,
        objectivesEn: data.objectivesEn,
        objectivesKm: data.objectivesKm,
        youtubeInput: data.youtubeInput,
        youtubeVideoId: data.youtubeVideoId,
        thumbnailUrl: data.thumbnailUrl,
        durationSeconds: data.durationSeconds,
        isPublished: data.isPublished,
        publishedAt: data.isPublished ? existing.publishedAt ?? new Date() : null,
        assignToAll: data.assignToAll,
        allowManualCompletion: data.allowManualCompletion,
        materials: {
          create: data.materials.map((m, idx) => ({
            titleEn: m.titleEn,
            titleKm: m.titleKm,
            materialType: m.materialType,
            fileUrl: m.fileUrl,
            fileSizeBytes: m.fileSizeBytes,
            sortOrder: idx,
          })),
        },
        assignments: {
          create: data.assignments.map((a, idx) => ({
            titleEn: a.titleEn,
            titleKm: a.titleKm,
            instructionsEn: a.instructionsEn,
            instructionsKm: a.instructionsKm,
            attachmentUrl: a.attachmentUrl,
            dueDaysAfterCompletion: a.dueDaysAfterCompletion,
            sortOrder: idx,
          })),
        },
        studentTargets: !data.assignToAll
          ? {
              create: data.assignedStudentIds.map((studentId) => ({ studentId })),
            }
          : undefined,
      },
      include: {
        subject: { select: { id: true, titleEn: true, titleKm: true } },
        chapter: { select: { id: true, titleEn: true, titleKm: true } },
        materials: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        assignments: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        studentTargets: { select: { studentId: true } },
      },
    });
  });

  return Response.json(updated);
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return Response.json({ error: "Invalid lesson ID" }, { status: 400 });
  }

  const existing = await prisma.videoLesson.findUnique({ where: { id: lessonId } });
  if (!existing) {
    return Response.json({ error: "Lesson not found" }, { status: 404 });
  }

  await prisma.videoLesson.delete({ where: { id: lessonId } });
  return Response.json({ success: true });
}

