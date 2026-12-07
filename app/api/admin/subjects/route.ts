import { requireAdminUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { listSubjectsWithChapters } from "@/lib/video-learning-db";

export async function GET(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const subjects = await listSubjectsWithChapters();
  return Response.json(subjects);
}

export async function POST(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const titleEnRaw = typeof body?.titleEn === "string" ? body.titleEn.trim() : "";
  const titleKmRaw = typeof body?.titleKm === "string" ? body.titleKm.trim() : "";
  if (!titleEnRaw && !titleKmRaw) {
    return Response.json(
      { error: "Subject title is required in English or Khmer." },
      { status: 400 },
    );
  }

  const titleEn = (titleEnRaw || titleKmRaw).slice(0, 120);
  const titleKm = (titleKmRaw || titleEnRaw).slice(0, 120);
  const descriptionEn =
    typeof body?.descriptionEn === "string" ? body.descriptionEn.trim().slice(0, 1000) : "";
  const descriptionKm =
    typeof body?.descriptionKm === "string" ? body.descriptionKm.trim().slice(0, 1000) : "";
  const rawCode = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
  const code = (
    rawCode ||
    `${titleEn
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .toUpperCase()
      .slice(0, 12) || "SUBJ"}-${Date.now().toString(36).toUpperCase()}`
  ).slice(0, 32);

  const count = await prisma.subject.count();
  const sortOrder = Number.isInteger(Number(body?.sortOrder)) ? Number(body.sortOrder) : count;

  try {
    const created = await prisma.subject.create({
      data: {
        code,
        titleEn,
        titleKm,
        descriptionEn,
        descriptionKm,
        gradeLevel: 9,
        sortOrder,
      },
      include: { chapters: true },
    });
    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error("Create subject error:", error);
    return Response.json(
      { error: "Could not create subject (check if subject code is already used)." },
      { status: 409 },
    );
  }
}

