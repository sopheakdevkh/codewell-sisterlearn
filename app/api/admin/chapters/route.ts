import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const subjectId = Number(body?.subjectId);
  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    return Response.json({ error: "Valid subjectId is required." }, { status: 400 });
  }

  const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
  if (!subject) {
    return Response.json({ error: "Subject not found." }, { status: 404 });
  }

  const titleEnRaw = typeof body?.titleEn === "string" ? body.titleEn.trim() : "";
  const titleKmRaw = typeof body?.titleKm === "string" ? body.titleKm.trim() : "";
  if (!titleEnRaw && !titleKmRaw) {
    return Response.json(
      { error: "Chapter title is required in English or Khmer." },
      { status: 400 },
    );
  }

  const count = await prisma.chapter.count({ where: { subjectId } });
  const sortOrder = Number.isInteger(Number(body?.sortOrder)) ? Number(body.sortOrder) : count;

  const chapter = await prisma.chapter.create({
    data: {
      subjectId,
      titleEn: (titleEnRaw || titleKmRaw).slice(0, 160),
      titleKm: (titleKmRaw || titleEnRaw).slice(0, 160),
      descriptionEn:
        typeof body?.descriptionEn === "string" ? body.descriptionEn.trim().slice(0, 1000) : "",
      descriptionKm:
        typeof body?.descriptionKm === "string" ? body.descriptionKm.trim().slice(0, 1000) : "",
      sortOrder,
    },
  });

  return Response.json(chapter, { status: 201 });
}

