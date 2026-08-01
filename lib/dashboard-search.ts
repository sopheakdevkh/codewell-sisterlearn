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

export function buildDashboardSearchResults(
  query: string,
  donations: SearchDonation[],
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

  return results.slice(0, limit);
}
