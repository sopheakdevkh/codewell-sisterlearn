import { findPublishedTeamMembers } from "@/lib/team-members-db";

export async function GET() {
  const members = await findPublishedTeamMembers();
  return Response.json(members);
}
