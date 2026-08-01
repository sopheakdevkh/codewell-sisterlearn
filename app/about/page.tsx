import { connection } from "next/server";
import { AboutUsSection } from "@/components/about-us-section";
import { HopeBannerSection } from "@/components/hope-banner-section";
import { PublicSectionPage } from "@/components/public-section-page";
import { getAboutUsStats, getPublicSiteContent } from "@/lib/public-page-data";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  await connection();
  const [aboutStats, siteContent] = await Promise.all([
    getAboutUsStats(),
    getPublicSiteContent(),
  ]);

  return (
    <PublicSectionPage siteContent={siteContent}>
      <AboutUsSection stats={aboutStats} />
      <HopeBannerSection />
    </PublicSectionPage>
  );
}
