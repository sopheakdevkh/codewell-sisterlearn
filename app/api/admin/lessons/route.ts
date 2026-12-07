import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { validateLessonPayload } from "@/lib/video-learning";
import { getAdminVideoLearningWorkspaceData } from "@/lib/video-learning-db";

export async function GET(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const data = await getAdminVideoLearningWorkspaceData();
  return Response.json(data);
}

export async function POST(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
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

  if (!data.assignToAll) {
    const validStudents = await prisma.user.findMany({
      where: {
        id: { in: data.assignedStudentIds },
        role: "MEMBER",
      },
      select: { id: true },
    });
    if (validStudents.length === 0) {
      return Response.json(
        { error: "No valid student accounts found for assignment." },
        { status: 400 },
      );
    }
  }

  const existingCount = await prisma.videoLesson.count({
    where: { chapterId: data.chapterId },
  });

  const created = await prisma.videoLesson.create({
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
      sortOrder: existingCount,
      isPublished: data.isPublished,
      publishedAt: data.isPublished ? new Date() : null,
      assignToAll: data.assignToAll,
      allowManualCompletion: data.allowManualCompletion,
      createdById: auth.user.id,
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

  return Response.json(created, { status: 201 });
}

