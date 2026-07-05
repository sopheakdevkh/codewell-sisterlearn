import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { deleteTeamMember, parseTeamMemberBody, updateTeamMember } from "@/lib/team-members-db";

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

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isFinite(id)) {
    return Response.json({ error: "Invalid team member id." }, { status: 400 });
  }

  const body = await req.json();
  const input = await parseTeamMemberBody(body);
  if (!input) {
    return Response.json(
      { error: "Name, role, and image are required in both English and Khmer." },
      { status: 400 },
    );
  }

  try {
    const updated = await updateTeamMember(id, input);
    return Response.json(updated);
  } catch {
    return Response.json({ error: "Team member not found." }, { status: 404 });
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isFinite(id)) {
    return Response.json({ error: "Invalid team member id." }, { status: 400 });
  }

  try {
    await deleteTeamMember(id);
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Team member not found." }, { status: 404 });
  }
}
