import { prisma } from "@/lib/prisma";

/** Public donor names for the auth-page news ticker. Names only — no emails. */
export async function GET() {
  const donations = await prisma.donation.findMany({
    where: {
      status: "APPROVED",
      user: {
        role: "MEMBER",
        status: "APPROVED",
      },
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      user: {
        select: { id: true, name: true },
      },
    },
  });

  const seen = new Set<number>();
  const donors: { id: number; name: string }[] = [];

  for (const row of donations) {
    if (seen.has(row.user.id)) continue;
    seen.add(row.user.id);
    donors.push({ id: row.user.id, name: row.user.name });
    if (donors.length >= 24) break;
  }

  return Response.json({ donors });
}
