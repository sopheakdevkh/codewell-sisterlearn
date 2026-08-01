import { connection } from "next/server";
import { HomeCommunityPostsSection } from "@/components/home-community-posts-section";
import { PublicSectionPage } from "@/components/public-section-page";
import {
  getCommunityPostsForPublic,
  getPublicSiteContent,
} from "@/lib/public-page-data";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  await connection();
  const [communityPosts, siteContent] = await Promise.all([
    getCommunityPostsForPublic(),
    getPublicSiteContent(),
  ]);

  return (
    <PublicSectionPage siteContent={siteContent}>
      <HomeCommunityPostsSection posts={communityPosts} />
    </PublicSectionPage>
  );
}
