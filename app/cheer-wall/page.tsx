import { connection } from "next/server";
import { CheerWallSection } from "@/components/cheer-wall-section";
import { PublicSectionPage } from "@/components/public-section-page";
import {
  getPublicSiteContent,
  getWarmWishesForPublic,
} from "@/lib/public-page-data";

export const dynamic = "force-dynamic";

export default async function CheerWallPage() {
  await connection();
  const [warmWishes, siteContent] = await Promise.all([
    getWarmWishesForPublic(),
    getPublicSiteContent(),
  ]);

  return (
    <PublicSectionPage siteContent={siteContent}>
      <CheerWallSection warmWishes={warmWishes} />
    </PublicSectionPage>
  );
}
