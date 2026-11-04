import { prisma } from "@/lib/prisma";

/** Public donor names + profile images for the auth-page donor ticker. No emails. */
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { status: "APPROVED" },
          { donations: { some: {} } },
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
      take: 60,
    });

    const donors = users
      .filter((user) => user.name && user.name.trim().length > 0)
      .map((user) => {
        const profileImage =
          typeof user.profileImage === "string" && user.profileImage.trim().length > 0
            ? user.profileImage.trim()
            : null;

        return {
          id: user.id,
          name: user.name.trim(),
          profileImage,
          hasPhoto: Boolean(profileImage),
          lastDonationAt: user.donations[0]?.createdAt?.getTime() ?? 0,
        };
      })
      .sort((a, b) => {
        // Prioritize members with profile photos, then most recent donors
        if (a.hasPhoto !== b.hasPhoto) return a.hasPhoto ? -1 : 1;
        return b.lastDonationAt - a.lastDonationAt;
      })
      .slice(0, 30)
      .map(({ id, name, profileImage }) => ({ id, name, profileImage }));

    // Extract top 3 profile photos for the header badge
    const headerAvatars = donors
      .filter((d) => d.profileImage && typeof d.profileImage === "string")
      .map((d) => d.profileImage as string)
      .slice(0, 3);

    return Response.json({ donors, headerAvatars });
  } catch (error) {
    console.error("Error fetching live donors:", error);
    return Response.json({ donors: [], headerAvatars: [] }, { status: 200 });
  }
}
