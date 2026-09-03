"use client";

import type { DashboardDonationItem } from "@/components/dashboard-donation-history";
import {
  AdminCard,
  AdminDonationStatusBadge,
  AdminEmptyState,
  AdminSectionHeader,
  AdminStatCard,
  adminSecondaryBtnClass,
} from "@/components/admin/admin-ui";
import {
  DonationTrendChart,
  TrackingBarChart,
  TrackingPieChart,
} from "@/components/admin/admin-charts";
import type { BarChartPoint } from "@/components/admin/admin-charts";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";

type DashboardOverviewProps = {
  total: number;
  donationCount: number;
  average: number;
  pendingCount: number;
  monthlyAmountBars: BarChartPoint[];
  paymentTypeBars: BarChartPoint[];
  statusCountBars: BarChartPoint[];
  monthlyReport: Array<{
    monthKey: string;
    totalAmount: number;
    donationCount: number;
  }>;
  recentGiftBars: BarChartPoint[];
  recentDonations: DashboardDonationItem[];
  onNavigate: (panel: DashboardPanel) => void;
};

export function DashboardOverview({
  total,
  donationCount,
  average,
  pendingCount,
  monthlyAmountBars,
  paymentTypeBars,
  statusCountBars,
  monthlyReport,
  recentGiftBars,
  recentDonations,
  onNavigate,
}: DashboardOverviewProps) {
  return (
    <div className="space-y-5 lg:space-y-6">
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <AdminStatCard
          label="Total Donations"
          value={`$${total.toFixed(2)}`}
          hint="All approved contributions"
          variant="emerald"
        />
        <AdminStatCard
          label="Donation Count"
          value={donationCount}
          hint="Approved records"
          variant="sky"
        />
        <AdminStatCard
          label="Average Gift"
          value={`$${average.toFixed(2)}`}
          hint="Per approved donation"
          variant="slate"
        />
        <AdminStatCard
          label="Pending Requests"
          value={pendingCount}
          hint="Waiting for admin review"
          variant="amber"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
        <AdminCard padding="lg" className="min-w-0 !rounded-[1.5rem]">
          <div className="mb-5 lg:mb-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-emerald-950 sm:text-xl">
              Giving Dynamics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your approved donation totals and counts by month
            </p>
          </div>
          <DonationTrendChart data={monthlyReport} />
        </AdminCard>

        <AdminCard className="flex flex-col !rounded-[1.5rem]">
          <p className="text-sm font-medium text-slate-500">Your impact</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-emerald-950 sm:text-4xl">
            $
            {total.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="mt-1 text-xs text-slate-400">Total approved giving</p>
          {pendingCount > 0 ? (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {pendingCount} request{pendingCount === 1 ? "" : "s"} awaiting
              approval.
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => onNavigate("donate")}
            className="mt-auto inline-flex w-full items-center justify-center rounded-full bg-emerald-900 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:bg-emerald-800"
          >
            Submit New Donation
          </button>
        </AdminCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <TrackingBarChart
          title="Monthly Giving ($)"
          unit="$"
          data={monthlyAmountBars}
          emptyMessage="No approved giving by month yet."
        />
        <TrackingBarChart
          title="Giving by Payment Method ($)"
          unit="$"
          data={paymentTypeBars}
          emptyMessage="No payment method data yet."
        />
        <TrackingPieChart
          title="Your Donation Status (count)"
          data={statusCountBars}
          emptyMessage="No donation records yet."
        />
      </section>

      <TrackingBarChart
        title="Recent Gift Amounts ($)"
        unit="$"
        data={recentGiftBars}
        emptyMessage="No recent gifts yet."
      />

      <AdminCard padding="lg">
        <AdminSectionHeader
          title="Recent Activity"
          description="Your latest donation records and requests."
          action={
            <button
              type="button"
              onClick={() => onNavigate("history")}
              className={adminSecondaryBtnClass}
            >
              View all
            </button>
          }
        />
        {recentDonations.length === 0 ? (
          <AdminEmptyState message="No donations yet. Submit your first gift to get started." />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-400">
                    <th className="pb-3 pr-4 font-semibold">Amount</th>
                    <th className="pb-3 pr-4 font-semibold">Payment</th>
                    <th className="pb-3 pr-4 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDonations.slice(0, 6).map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 transition last:border-0 hover:bg-emerald-50/30"
                    >
                      <td className="py-3.5 pr-4 font-semibold text-emerald-700">
                        ${row.amount.toFixed(2)}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">{row.paymentType}</td>
                      <td className="py-3.5 pr-4 text-slate-600">
                        {new Date(row.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3.5">
                        <AdminDonationStatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <ul className="divide-y divide-slate-100 sm:hidden">
              {recentDonations.slice(0, 6).map((row) => (
                <li key={row.id} className="flex items-center gap-3 py-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm ${
                    row.status === "APPROVED" ? "bg-emerald-100" : "bg-amber-100"
                  }`}>
                    {row.status === "APPROVED" ? "✅" : "⏳"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-slate-900">${row.amount.toFixed(2)}</p>
                      <AdminDonationStatusBadge status={row.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {row.paymentType} ·{" "}
                      {new Date(row.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </AdminCard>
    </div>
  );
}
