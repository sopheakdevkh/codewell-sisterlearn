import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";

export type DashboardSearchResult = {
  key: string;
  title: string;
  subtitle: string;
  panel: DashboardPanel;
};

type SearchDonation = {
  id: number;
  amount: number;
  status: string;
  paymentType: string;
  note: string | null;
  accountNumber: string;
};

type SearchWish = {
  id: number;
  message: string;
};

type SearchPost = {
  id: number;
  content: string;
};

export function buildDashboardSearchResults(
  query: string,
  donations: SearchDonation[],
  warmWishes: SearchWish[],
  communityPosts: SearchPost[],
  limit = 8,
): DashboardSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: DashboardSearchResult[] = [];

  for (const donation of donations) {
    const haystack = [
      donation.amount.toFixed(2),
      donation.status,
      donation.paymentType,
      donation.note ?? "",
      donation.accountNumber,
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) continue;

    results.push({
      key: `donation-${donation.id}`,
      title: `$${donation.amount.toFixed(2)} donation`,
      subtitle: `${donation.status} · ${donation.paymentType}`,
      panel: "history",
    });
  }

  for (const wish of warmWishes) {
    if (!wish.message.toLowerCase().includes(q)) continue;
    results.push({
      key: `wish-${wish.id}`,
      title: wish.message.slice(0, 48) + (wish.message.length > 48 ? "…" : ""),
      subtitle: "Cheer wall message",
      panel: "cheerWall",
    });
  }

  for (const post of communityPosts) {
    if (!post.content.toLowerCase().includes(q)) continue;
    results.push({
      key: `post-${post.id}`,
      title: post.content.slice(0, 48) + (post.content.length > 48 ? "…" : ""),
      subtitle: "Community post",
      panel: "posts",
    });
  }

  return results.slice(0, limit);
}
