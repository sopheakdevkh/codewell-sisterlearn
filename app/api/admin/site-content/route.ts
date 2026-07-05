import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import type { Locale } from "@/lib/i18n/types";
import { getAllSiteContent, saveSiteContentForLocale } from "@/lib/site-content-db";
import { normalizeSiteContent } from "@/lib/site-content";

async function requireAdmin(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));
  if (!token) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== "ADMIN") {
      return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
    }
    return { payload };
  } catch {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const content = await getAllSiteContent();
  return Response.json(content);
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json();
  const locale = body?.locale;
  const data = body?.data;

  if (locale !== "en" && locale !== "km") {
    return Response.json({ error: "locale must be en or km" }, { status: 400 });
  }

  if (!data || typeof data !== "object") {
    return Response.json({ error: "data is required" }, { status: 400 });
  }

  const normalized = normalizeSiteContent(locale as Locale, data);
  await saveSiteContentForLocale(locale as Locale, normalized);

  return Response.json({ success: true, locale, data: normalized });
}
