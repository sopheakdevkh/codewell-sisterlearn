import { connection } from "next/server";
import { Prisma } from "@prisma/client";
import { HomeHeader } from "@/components/home-header";
import { HomeHero } from "@/components/home-hero";
import { HomeSections } from "@/components/home-sections";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { SiteContentProvider } from "@/components/site-content-provider";
import { prisma } from "@/lib/prisma";
import { findWarmWishesForFeed } from "@/lib/warm-wishes-db";
import { findCommunityPostsForFeed, serializeCommunityPost } from "@/lib/community-posts-db";
import { getAllSiteContent } from "@/lib/site-content-db";
import { findPublishedTeamMembers } from "@/lib/team-members-db";

export const dynamic = "force-dynamic";

async function getWarmWishesForHome() {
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

async function getAboutUsStats() {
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

async function getDonorMembersForShowcase() {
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

export default async function Home() {
  await connection();
  const [aboutStats, donorMembers, warmWishes, communityPostsRaw, siteContent, teamMembers] =
    await Promise.all([
    getAboutUsStats(),
    getDonorMembersForShowcase(),
    getWarmWishesForHome(),
    findCommunityPostsForFeed(48),
    getAllSiteContent(),
    findPublishedTeamMembers(),
  ]);
  const communityPosts = communityPostsRaw.map(serializeCommunityPost);

  return (
    <SiteContentProvider initialContent={siteContent}>
      <PublicSiteFontScope />
      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-white text-neutral-800">
        <HomeHeader />
        <HomeHero />
        <HomeSections
          aboutStats={aboutStats}
          donorMembers={donorMembers}
        warmWishes={warmWishes}
        communityPosts={communityPosts}
        teamMembers={teamMembers}
      />
      </div>
    </SiteContentProvider>
  );
}
