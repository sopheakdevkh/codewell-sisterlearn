import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { createTeamMember, findAllTeamMembers, parseTeamMemberBody } from "@/lib/team-members-db";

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

  const members = await findAllTeamMembers();
  return Response.json(members);
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const body = await req.json();
  const input = await parseTeamMemberBody(body);
  if (!input) {
    return Response.json(
      { error: "Name, role, and image are required in both English and Khmer." },
      { status: 400 },
    );
  }

  const created = await createTeamMember(input);
  return Response.json(created);
}
