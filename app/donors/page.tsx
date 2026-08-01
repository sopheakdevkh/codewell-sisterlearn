import { connection } from "next/server";
import { DonorsSection } from "@/components/donors-section";
import { PublicSectionPage } from "@/components/public-section-page";
import {
  getDonorMembersForShowcase,
  getPublicSiteContent,
} from "@/lib/public-page-data";

export const dynamic = "force-dynamic";

export default async function DonorsPage() {
  await connection();
  const [donorMembers, siteContent] = await Promise.all([
    getDonorMembersForShowcase(),
    getPublicSiteContent(),
  ]);

  return (
    <PublicSectionPage siteContent={siteContent}>
      <DonorsSection donorMembers={donorMembers} />
    </PublicSectionPage>
  );
}
