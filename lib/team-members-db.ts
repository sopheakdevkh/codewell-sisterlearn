import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeTeamMemberInput,
  serializeTeamMember,
  type TeamMemberInput,
  type TeamMemberItem,
  type TeamMemberRecord,
} from "@/lib/team-members";

function isMissingTeamMemberTable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? error.code : undefined;
  return code === "P2021" || code === "42P01";
}

const TEAM_MEMBER_COLUMNS = Prisma.sql`
  id, "nameEn", "nameKm", "roleEn", "roleKm",
  "headlineEn", "headlineKm", "badgeEn", "badgeKm",
  "statusEn", "statusKm", "imageSrc", "imageAlt",
  accent, "sortOrder", "isPublished", "createdAt", "updatedAt"
`;

async function queryTeamMembers(whereClause: Prisma.Sql): Promise<TeamMemberItem[]> {
  try {
    const rows = await prisma.$queryRaw<TeamMemberRecord[]>`
      SELECT ${TEAM_MEMBER_COLUMNS}
      FROM "TeamMember"
      ${whereClause}
      ORDER BY "sortOrder" ASC, id ASC
    `;
    return rows.map(serializeTeamMember);
  } catch (error) {
    if (isMissingTeamMemberTable(error)) return [];
    throw error;
  }
}

export async function findPublishedTeamMembers(): Promise<TeamMemberItem[]> {
  return queryTeamMembers(Prisma.sql`WHERE "isPublished" = true`);
}

export async function findAllTeamMembers(): Promise<TeamMemberItem[]> {
  return queryTeamMembers(Prisma.empty);
}

export async function createTeamMember(input: TeamMemberInput) {
  const rows = await prisma.$queryRaw<TeamMemberRecord[]>`
    INSERT INTO "TeamMember" (
      "nameEn", "nameKm", "roleEn", "roleKm",
      "headlineEn", "headlineKm", "badgeEn", "badgeKm",
      "statusEn", "statusKm", "imageSrc", "imageAlt",
      accent, "sortOrder", "isPublished", "createdAt", "updatedAt"
    ) VALUES (
      ${input.nameEn}, ${input.nameKm}, ${input.roleEn}, ${input.roleKm},
      ${input.headlineEn}, ${input.headlineKm}, ${input.badgeEn}, ${input.badgeKm},
      ${input.statusEn}, ${input.statusKm}, ${input.imageSrc}, ${input.imageAlt},
      ${input.accent}, ${input.sortOrder}, ${input.isPublished}, NOW(), NOW()
    )
    RETURNING ${TEAM_MEMBER_COLUMNS}
  `;
  return serializeTeamMember(rows[0]);
}

export async function updateTeamMember(id: number, input: TeamMemberInput) {
  const rows = await prisma.$queryRaw<TeamMemberRecord[]>`
    UPDATE "TeamMember"
    SET
      "nameEn" = ${input.nameEn},
      "nameKm" = ${input.nameKm},
      "roleEn" = ${input.roleEn},
      "roleKm" = ${input.roleKm},
      "headlineEn" = ${input.headlineEn},
      "headlineKm" = ${input.headlineKm},
      "badgeEn" = ${input.badgeEn},
      "badgeKm" = ${input.badgeKm},
      "statusEn" = ${input.statusEn},
      "statusKm" = ${input.statusKm},
      "imageSrc" = ${input.imageSrc},
      "imageAlt" = ${input.imageAlt},
      accent = ${input.accent},
      "sortOrder" = ${input.sortOrder},
      "isPublished" = ${input.isPublished},
      "updatedAt" = NOW()
    WHERE id = ${id}
    RETURNING ${TEAM_MEMBER_COLUMNS}
  `;
  return serializeTeamMember(rows[0]);
}

export async function deleteTeamMember(id: number) {
  await prisma.$executeRaw(Prisma.sql`DELETE FROM "TeamMember" WHERE id = ${id}`);
}

export async function parseTeamMemberBody(body: unknown) {
  return normalizeTeamMemberInput(body);
}

export async function teamMemberTableReady() {
  try {
    await prisma.$queryRaw(Prisma.sql`SELECT 1 FROM "TeamMember" LIMIT 1`);
    return true;
  } catch {
    return false;
  }
}
