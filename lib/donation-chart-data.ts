export type DonationChartInput = {
  amount: number;
  status: "PENDING" | "APPROVED";
  paymentType: string;
  createdAt: string;
};

export type ChartBarPoint = {
  label: string;
  value: number;
};

export type MonthlyChartPoint = {
  monthKey: string;
  totalAmount: number;
  donationCount: number;
};

const PAYMENT_TYPE_ORDER = [
  "BANK_TRANSFER",
  "CASH",
  "ABA",
  "ACLEDA",
  "WING",
  "OTHER",
] as const;

export function formatPaymentType(type: string): string {
  const labels: Record<string, string> = {
    BANK_TRANSFER: "Bank",
    CASH: "Cash",
    ABA: "ABA",
    ACLEDA: "Acleda",
    WING: "Wing",
    OTHER: "Other",
  };
  return labels[type] ?? type;
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString(undefined, { month: "short" });
}

export function buildMonthlyReport(donations: DonationChartInput[]): MonthlyChartPoint[] {
  const monthlyReportMap = new Map<string, { totalAmount: number; donationCount: number }>();

  for (const donation of donations) {
    const date = new Date(donation.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const existing = monthlyReportMap.get(key);
    if (existing) {
      existing.totalAmount += donation.amount;
      existing.donationCount += 1;
    } else {
      monthlyReportMap.set(key, {
        totalAmount: donation.amount,
        donationCount: 1,
      });
    }
  }

  return [...monthlyReportMap.entries()]
    .map(([monthKey, value]) => ({
      monthKey,
      ...value,
    }))
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

export function buildMonthlyAmountBars(
  donations: DonationChartInput[],
  months = 6,
): ChartBarPoint[] {
  const approved = donations.filter((donation) => donation.status === "APPROVED");
  const report = buildMonthlyReport(approved);

  return [...report]
    .reverse()
    .slice(-months)
    .map((point) => ({
      label: formatMonthLabel(point.monthKey),
      value: point.totalAmount,
    }));
}

export function buildPaymentTypeBars(donations: DonationChartInput[]): ChartBarPoint[] {
  const approved = donations.filter((donation) => donation.status === "APPROVED");
  const totals = new Map<string, number>();

  for (const donation of approved) {
    totals.set(donation.paymentType, (totals.get(donation.paymentType) ?? 0) + donation.amount);
  }

  return PAYMENT_TYPE_ORDER.map((type) => ({
    label: formatPaymentType(type),
    value: totals.get(type) ?? 0,
  })).filter((point) => point.value > 0);
}

export function buildStatusCountBars(donations: DonationChartInput[]): ChartBarPoint[] {
  const approved = donations.filter((donation) => donation.status === "APPROVED").length;
  const pending = donations.filter((donation) => donation.status === "PENDING").length;

  return [
    { label: "Approved", value: approved },
    { label: "Pending", value: pending },
  ].filter((point) => point.value > 0);
}

export function buildDonationChartMetrics(donations: DonationChartInput[]) {
  const approvedDonations = donations.filter((donation) => donation.status === "APPROVED");
  const pendingDonations = donations.filter((donation) => donation.status === "PENDING");
  const totalAmount = approvedDonations.reduce((sum, donation) => sum + donation.amount, 0);

  return {
    monthlyReport: buildMonthlyReport(approvedDonations),
    monthlyAmountBars: buildMonthlyAmountBars(donations),
    paymentTypeBars: buildPaymentTypeBars(donations),
    statusCountBars: buildStatusCountBars(donations),
    totalAmount,
    approvedCount: approvedDonations.length,
    pendingCount: pendingDonations.length,
    totalCount: donations.length,
  };
}
