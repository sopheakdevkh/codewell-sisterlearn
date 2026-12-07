import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const subjectId = Number(id);
  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    return Response.json({ error: "Invalid subject ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const titleEnRaw = typeof body?.titleEn === "string" ? body.titleEn.trim() : "";
  const titleKmRaw = typeof body?.titleKm === "string" ? body.titleKm.trim() : "";
  if (!titleEnRaw && !titleKmRaw) {
    return Response.json({ error: "Subject title is required." }, { status: 400 });
  }

  const existing = await prisma.subject.findUnique({ where: { id: subjectId } });
  if (!existing) {
    return Response.json({ error: "Subject not found" }, { status: 404 });
  }

  const updated = await prisma.subject.update({
    where: { id: subjectId },
    data: {
      titleEn: (titleEnRaw || titleKmRaw).slice(0, 120),
      titleKm: (titleKmRaw || titleEnRaw).slice(0, 120),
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
    include: { chapters: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
  });

  return Response.json(updated);
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const subjectId = Number(id);
  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    return Response.json({ error: "Invalid subject ID" }, { status: 400 });
  }

  const existing = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: { _count: { select: { lessons: true } } },
  });
  if (!existing) {
    return Response.json({ error: "Subject not found" }, { status: 404 });
  }
  if (existing._count.lessons > 0) {
    return Response.json(
      { error: "Cannot delete a subject that still contains video lessons." },
      { status: 409 },
    );
  }

  await prisma.subject.delete({ where: { id: subjectId } });
  return Response.json({ success: true });
}

