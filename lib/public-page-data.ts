import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { findWarmWishesForFeed } from "@/lib/warm-wishes-db";
import { findCommunityPostsForFeed, serializeCommunityPost } from "@/lib/community-posts-db";
import { getAllSiteContent } from "@/lib/site-content-db";
import type { AboutUsStats } from "@/components/about-us-section";

export async function getAboutUsStats(): Promise<AboutUsStats> {
  const [donationCount, donorCount, memberCount] = await Promise.all([
    prisma.donation.count({ where: { status: "APPROVED" } }),
    prisma.user.count({
      where: {
        role: "MEMBER",
        status: "APPROVED",
        donations: { some: { status: "APPROVED" } },
      },
    }),
    prisma.user.count({
      where: { role: "MEMBER", status: "APPROVED" },
    }),
  ]);

  return { donationCount, donorCount, memberCount };
}

export async function getDonorMembersForShowcase() {
  return prisma.$queryRaw<
    Array<{ id: number; name: string; major: string | null; profileImage: string | null }>
  >(Prisma.sql`
    SELECT u.id, u.name, u.major, u."profileImage"
    FROM "User" u
    WHERE u.role = 'MEMBER'
      AND u.status = 'APPROVED'
      AND EXISTS (SELECT 1 FROM "Donation" d WHERE d."userId" = u.id)
    ORDER BY (
      SELECT MAX(d."createdAt") FROM "Donation" d WHERE d."userId" = u.id
    ) DESC
    LIMIT 16
  `);
}

export async function getWarmWishesForPublic() {
  const rows = await findWarmWishesForFeed(48);
  return rows.map((w) => ({
    id: w.id,
    message: w.message,
    createdAt: w.createdAt.toISOString(),
    user: {
      id: w.user.id,
      name: w.user.name,
      major: w.user.major,
      profileImage: w.user.profileImage,
    },
  }));
}

export async function getCommunityPostsForPublic() {
  const rows = await findCommunityPostsForFeed(48);
  return rows.map(serializeCommunityPost);
}

export async function getPublicSiteContent() {
  return getAllSiteContent();
}
