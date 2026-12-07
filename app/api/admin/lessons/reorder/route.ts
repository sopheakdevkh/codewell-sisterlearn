import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const chapterId = Number(body?.chapterId);
  const orderedLessonIds = Array.isArray(body?.orderedLessonIds)
    ? body.orderedLessonIds.map((id: unknown) => Number(id))
    : null;

  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return Response.json({ error: "Valid chapterId is required." }, { status: 400 });
  }

  if (
    !orderedLessonIds ||
    orderedLessonIds.length === 0 ||
    orderedLessonIds.some((id: number) => !Number.isInteger(id) || id <= 0)
  ) {
    return Response.json(
      { error: "orderedLessonIds must be a non-empty list of lesson IDs." },
      { status: 400 },
    );
  }

  const chapterLessons = await prisma.videoLesson.findMany({
    where: { chapterId },
    select: { id: true },
  });

  const existingIds = new Set(chapterLessons.map((l) => l.id));
  const uniqueRequested = [...new Set<number>(orderedLessonIds)];

  if (
    uniqueRequested.length !== chapterLessons.length ||
    uniqueRequested.some((id) => !existingIds.has(id))
  ) {
    return Response.json(
      { error: "orderedLessonIds must include every lesson in the selected chapter." },
      { status: 400 },
    );
  }

  await prisma.$transaction(
    uniqueRequested.map((lessonId, index) =>
      prisma.videoLesson.update({
        where: { id: lessonId },
        data: { sortOrder: index },
      }),
    ),
  );

  return Response.json({ success: true, orderedLessonIds: uniqueRequested });
}

