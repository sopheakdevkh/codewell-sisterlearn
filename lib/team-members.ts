export const TEAM_MEMBER_ACCENTS = ["emerald", "sky", "rose", "violet"] as const;

export type TeamMemberAccent = (typeof TEAM_MEMBER_ACCENTS)[number];

export type TeamMemberRecord = {
  id: number;
  nameEn: string;
  nameKm: string;
  roleEn: string;
  roleKm: string;
  headlineEn: string;
  headlineKm: string;
  badgeEn: string;
  badgeKm: string;
  statusEn: string;
  statusKm: string;
  imageSrc: string;
  imageAlt: string;
  accent: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type TeamMemberItem = {
  id: number;
  nameEn: string;
  nameKm: string;
  roleEn: string;
  roleKm: string;
  headlineEn: string;
  headlineKm: string;
  badgeEn: string;
  badgeKm: string;
  statusEn: string;
  statusKm: string;
  imageSrc: string;
  imageAlt: string;
  accent: TeamMemberAccent;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TeamMemberInput = {
  nameEn: string;
  nameKm: string;
  roleEn: string;
  roleKm: string;
  headlineEn: string;
  headlineKm: string;
  badgeEn: string;
  badgeKm: string;
  statusEn: string;
  statusKm: string;
  imageSrc: string;
  imageAlt: string;
  accent: TeamMemberAccent;
  sortOrder: number;
  isPublished: boolean;
};

export const TEAM_ACCENT_STYLES: Record<
  TeamMemberAccent,
  { ring: string; status: string; label: string }
> = {
  emerald: { ring: "ring-emerald-500", status: "bg-emerald-500", label: "Emerald" },
  sky: { ring: "ring-sky-500", status: "bg-sky-500", label: "Sky" },
  rose: { ring: "ring-rose-500", status: "bg-rose-500", label: "Rose" },
  violet: { ring: "ring-violet-500", status: "bg-violet-500", label: "Violet" },
};

export function normalizeTeamMemberAccent(value: unknown): TeamMemberAccent {
  if (typeof value === "string" && (TEAM_MEMBER_ACCENTS as readonly string[]).includes(value)) {
    return value as TeamMemberAccent;
  }
  return "emerald";
}

export function normalizeTeamMemberInput(raw: unknown): TeamMemberInput | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;

  const nameEn = typeof data.nameEn === "string" ? data.nameEn.trim() : "";
  const nameKm = typeof data.nameKm === "string" ? data.nameKm.trim() : "";
  const roleEn = typeof data.roleEn === "string" ? data.roleEn.trim() : "";
  const roleKm = typeof data.roleKm === "string" ? data.roleKm.trim() : "";
  const imageSrc = typeof data.imageSrc === "string" ? data.imageSrc.trim() : "";

  if (!nameEn || !nameKm || !roleEn || !roleKm || !imageSrc) {
    return null;
  }

  return {
    nameEn,
    nameKm,
    roleEn,
    roleKm,
    headlineEn: typeof data.headlineEn === "string" ? data.headlineEn.trim() : "",
    headlineKm: typeof data.headlineKm === "string" ? data.headlineKm.trim() : "",
    badgeEn: typeof data.badgeEn === "string" ? data.badgeEn.trim() : "",
    badgeKm: typeof data.badgeKm === "string" ? data.badgeKm.trim() : "",
    statusEn: typeof data.statusEn === "string" && data.statusEn.trim() ? data.statusEn.trim() : "WMAD",
    statusKm: typeof data.statusKm === "string" && data.statusKm.trim() ? data.statusKm.trim() : "WMAD",
    imageSrc,
    imageAlt: typeof data.imageAlt === "string" ? data.imageAlt.trim() : "",
    accent: normalizeTeamMemberAccent(data.accent),
    sortOrder: Number.isFinite(Number(data.sortOrder)) ? Number(data.sortOrder) : 0,
    isPublished: data.isPublished !== false,
  };
}

export function serializeTeamMember(row: TeamMemberRecord): TeamMemberItem {
  return {
    id: row.id,
    nameEn: row.nameEn,
    nameKm: row.nameKm,
    roleEn: row.roleEn,
    roleKm: row.roleKm,
    headlineEn: row.headlineEn,
    headlineKm: row.headlineKm,
    badgeEn: row.badgeEn,
    badgeKm: row.badgeKm,
    statusEn: row.statusEn,
    statusKm: row.statusKm,
    imageSrc: row.imageSrc,
    imageAlt: row.imageAlt,
    accent: normalizeTeamMemberAccent(row.accent),
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
