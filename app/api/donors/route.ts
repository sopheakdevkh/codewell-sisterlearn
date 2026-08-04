import { prisma } from "@/lib/prisma";

/** Public donor names + profile images for the auth-page news ticker. No emails. */
export async function GET() {
  const users = await prisma.user.findMany({
    where: {
      role: "MEMBER",
      status: "APPROVED",
      OR: [
        { donations: { some: { status: "APPROVED" } } },
        { profileImage: { not: null } },
      ],
    },
    select: {
      id: true,
      name: true,
      profileImage: true,
      donations: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true },
      },
    },
    take: 48,
  });

  const donors = users
    .map((user) => {
      const profileImage = user.profileImage?.trim() || null;
      return {
        id: user.id,
        name: user.name,
        profileImage,
        hasPhoto: Boolean(profileImage),
        lastDonationAt: user.donations[0]?.createdAt?.getTime() ?? 0,
      };
    })
    .sort((a, b) => {
      // Prefer members with profile photos, then most recent donors
      if (a.hasPhoto !== b.hasPhoto) return a.hasPhoto ? -1 : 1;
      return b.lastDonationAt - a.lastDonationAt;
    })
    .slice(0, 24)
    .map(({ id, name, profileImage }) => ({ id, name, profileImage }));

  return Response.json({ donors });
}
