import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/types";
import {
  buildDefaultSiteContentByLocale,
  normalizeSiteContent,
  type SiteContentByLocale,
  type SiteContentData,
} from "@/lib/site-content";

type SiteContentRow = {
  locale: string;
  data: unknown;
};

function isMissingSiteContentTable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? error.code : undefined;
  return code === "P2021" || code === "42P01";
}

export async function getAllSiteContent(): Promise<SiteContentByLocale> {
  const defaults = buildDefaultSiteContentByLocale();
  const result: SiteContentByLocale = { ...defaults };

  try {
    const rows = await prisma.$queryRaw<SiteContentRow[]>(
      Prisma.sql`SELECT locale, data FROM "SiteContent"`,
    );

    for (const row of rows) {
      if (row.locale === "en" || row.locale === "km") {
        result[row.locale] = normalizeSiteContent(row.locale, row.data);
      }
    }
  } catch (error) {
    if (isMissingSiteContentTable(error)) {
      return defaults;
    }
    throw error;
  }

  return result;
}

export async function saveSiteContentForLocale(locale: Locale, data: SiteContentData) {
  const normalized = normalizeSiteContent(locale, data);

  await prisma.$executeRaw(
    Prisma.sql`
      INSERT INTO "SiteContent" (locale, data, "updatedAt")
      VALUES (${locale}, ${normalized}, NOW())
      ON CONFLICT (locale)
      DO UPDATE SET
        data = ${normalized},
        "updatedAt" = NOW()
    `,
  );

  return normalized;
}
