import type { AdminPanel } from "@/components/admin/admin-sidebar";

export type AdminSearchResult = {
  key: string;
  title: string;
  subtitle: string;
  panel: AdminPanel;
};

type SearchMember = {
  id: number;
  name: string;
  email: string;
  major: string | null;
  status: string;
};

type SearchDonation = {
  id: number;
  amount: number;
  status: string;
  note: string | null;
  user: { name: string; email: string };
};

export function buildAdminSearchResults(
  query: string,
  members: SearchMember[],
  donations: SearchDonation[],
  limit = 8,
): AdminSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: AdminSearchResult[] = [];

  for (const member of members) {
    const haystack = [member.name, member.email, member.major ?? "", member.status]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) continue;

    results.push({
      key: `member-${member.id}`,
      title: member.name,
      subtitle: `${member.email} · ${member.status}`,
      panel: "memberManagement",
    });
  }

  for (const donation of donations) {
    const haystack = [
      donation.user.name,
      donation.user.email,
      donation.amount.toFixed(2),
      donation.status,
      donation.note ?? "",
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) continue;

    results.push({
      key: `donation-${donation.id}`,
      title: `${donation.user.name} — $${donation.amount.toFixed(2)}`,
      subtitle: `${donation.status} · ${donation.user.email}`,
      panel: donation.status === "PENDING" ? "pendingDonations" : "donationManagement",
    });
  }

  return results.slice(0, limit);
}
