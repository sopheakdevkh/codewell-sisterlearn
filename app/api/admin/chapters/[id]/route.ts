import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const chapterId = Number(id);
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return Response.json({ error: "Invalid chapter ID" }, { status: 400 });
  }

  const existing = await prisma.chapter.findUnique({ where: { id: chapterId } });
  if (!existing) {
    return Response.json({ error: "Chapter not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const titleEnRaw = typeof body?.titleEn === "string" ? body.titleEn.trim() : "";
  const titleKmRaw = typeof body?.titleKm === "string" ? body.titleKm.trim() : "";
  if (!titleEnRaw && !titleKmRaw) {
    return Response.json({ error: "Chapter title is required." }, { status: 400 });
  }

  const updated = await prisma.chapter.update({
    where: { id: chapterId },
    data: {
      titleEn: (titleEnRaw || titleKmRaw).slice(0, 160),
      titleKm: (titleKmRaw || titleEnRaw).slice(0, 160),
      descriptionEn:
        typeof body?.descriptionEn === "string"
          ? body.descriptionEn.trim().slice(0, 1000)
          : existing.descriptionEn,
      descriptionKm:
        typeof body?.descriptionKm === "string"
          ? body.descriptionKm.trim().slice(0, 1000)
          : existing.descriptionKm,
      sortOrder: Number.isInteger(Number(body?.sortOrder))
        ? Number(body.sortOrder)
        : existing.sortOrder,
    },
  });

  return Response.json(updated);
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const chapterId = Number(id);
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return Response.json({ error: "Invalid chapter ID" }, { status: 400 });
  }

  const existing = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { _count: { select: { lessons: true } } },
  });
  if (!existing) {
    return Response.json({ error: "Chapter not found" }, { status: 404 });
  }
  if (existing._count.lessons > 0) {
    return Response.json(
      { error: "Cannot delete a chapter that still contains video lessons." },
      { status: 409 },
    );
  }

  await prisma.chapter.delete({ where: { id: chapterId } });
  return Response.json({ success: true });
}

