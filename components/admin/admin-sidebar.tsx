import type { SiteContentAdminPanel } from "@/lib/site-content";

export type AdminPanel =
  | "overview"
  | "pendingDonations"
  | "donationManagement"
  | "memberManagement"
  | "add"
  | "profile"
  | "recent"
  | "monthly"
  | "communityPosts"
  | "teamManagement"
  | "memberMessaging"
  | SiteContentAdminPanel;
