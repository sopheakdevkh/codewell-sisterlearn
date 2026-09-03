"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminEmptyState,
  AdminPanelSection,
  AdminSectionHeader,
  AdminTableShell,
} from "@/components/admin/admin-ui";
import { TrackingBarChart } from "@/components/admin/admin-charts";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import {
  DashboardDonationHistory,
  type DashboardDonationItem,
} from "@/components/dashboard-donation-history";
import { DashboardProfileSection } from "@/components/dashboard-profile-section";
import { DonationReceiptCard } from "@/components/donation-receipt-card";
import { MemberDonationRequestForm } from "@/components/member-donation-request-form";
import type { ActionFlashHandler } from "@/lib/action-flash";
import { buildDonationChartMetrics } from "@/lib/donation-chart-data";
import {
  buildDashboardNotifications,
  markDashboardNotificationsRead,
} from "@/lib/dashboard-notifications";
import { mapServerNotifications, type UserNotificationItem } from "@/lib/user-notifications";
import { buildDashboardSearchResults } from "@/lib/dashboard-search";

type DashboardWorkspaceProps = {
  user: {
    id: number;
    name: string;
    email: string;
    profileImage: string | null;
    major: string | null;
  };
  donations: DashboardDonationItem[];
};

export function DashboardWorkspace({ user, donations }: DashboardWorkspaceProps) {
  const [activePanel, setActivePanel] = useState<DashboardPanel>("overview");
  const [liveDonations, setLiveDonations] = useState(donations);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [notificationsReadKey, setNotificationsReadKey] = useState(0);
  const [serverNotifications, setServerNotifications] = useState<UserNotificationItem[]>([]);
  const [serverUnreadCount, setServerUnreadCount] = useState(0);

  useEffect(() => {
    setLiveDonations(donations);
  }, [donations]);

  useEffect(() => {
    let cancelled = false;

    const refreshDonations = async () => {
      try {
        const res = await fetch("/api/donations");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as Array<{
          id: number;
          amount: number;
          status: "PENDING" | "APPROVED";
          paymentType: DashboardDonationItem["paymentType"];
          accountNumber: string;
          proofImageUrl: string | null;
          note: string | null;
          createdAt: string;
        }>;
        if (cancelled) return;
        setLiveDonations(
          data.map((donation) => ({
            id: donation.id,
            amount: donation.amount,
            status: donation.status,
            paymentType: donation.paymentType,
            accountNumber: donation.accountNumber,
            proofImageUrl: donation.proofImageUrl,
            note: donation.note,
            createdAt:
              typeof donation.createdAt === "string"
                ? donation.createdAt
                : new Date(donation.createdAt).toISOString(),
          })),
        );
      } catch {
        // ignore polling errors
      }
    };

    const intervalId = window.setInterval(refreshDonations, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshNotifications = async () => {
      try {
        const res = await fetch("/api/user-notifications");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          notifications: UserNotificationItem[];
          unreadCount: number;
        };
        if (cancelled) return;
        setServerNotifications(data.notifications);
        setServerUnreadCount(data.unreadCount);
      } catch {
        // ignore polling errors
      }
    };

    void refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleActionFlash: ActionFlashHandler = (variant, text) => {
    if (variant === "success") {
      setError("");
      setMessage(text);
      return;
    }
    setMessage("");
    setError(text);
  };

  const approvedDonations = useMemo(
    () => liveDonations.filter((donation) => donation.status === "APPROVED"),
    [liveDonations],
  );
  const pendingDonations = useMemo(
    () => liveDonations.filter((donation) => donation.status === "PENDING"),
    [liveDonations],
  );

  const searchResults = useMemo(
    () => buildDashboardSearchResults(searchQuery, liveDonations),
    [searchQuery, liveDonations],
  );

  const donationNotifications = useMemo(
    () => buildDashboardNotifications(user.id, liveDonations),
    [user.id, liveDonations, notificationsReadKey],
  );

  const notifications = useMemo(
    () => [...mapServerNotifications(serverNotifications), ...donationNotifications],
    [serverNotifications, donationNotifications],
  );

  const unreadNotificationCount = useMemo(
    () => serverUnreadCount,
    [serverUnreadCount],
  );

  const total = approvedDonations.reduce((sum, donation) => sum + donation.amount, 0);
  const donationCount = approvedDonations.length;
  const average = donationCount > 0 ? total / donationCount : 0;
  const chartMetrics = useMemo(() => buildDonationChartMetrics(liveDonations), [liveDonations]);
  const recentGiftBars = useMemo(
    () =>
      approvedDonations
        .slice(0, 7)
        .reverse()
        .map((donation, index) => ({
          label: `#${index + 1}`,
          value: donation.amount,
        })),
    [approvedDonations],
  );

  return (
    <DashboardLayout
      userName={user.name}
      userEmail={user.email}
      profileImage={user.profileImage}
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      pendingDonationCount={pendingDonations.length}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      searchResults={searchResults}
      onSearchResultSelect={(result) => setActivePanel(result.panel)}
      notifications={notifications}
      unreadNotificationCount={unreadNotificationCount}
      onNotificationsOpened={() => {
        markDashboardNotificationsRead(user.id, liveDonations);
        setNotificationsReadKey((key) => key + 1);
      }}
      onNotificationSelect={(notification) => {
        setActivePanel(notification.panel);
        if (
          notification.kind === "approved" ||
          notification.kind === "message" ||
          notification.kind === "news"
        ) {
          handleActionFlash("success", notification.message);
        }
      }}
      onNotificationToggleRead={(notification) => {
        if (!notification.serverId) return;

        const markRead = notification.isUnread === true;
        void fetch("/api/user-notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: notification.serverId, read: markRead }),
        }).then(async (res) => {
          if (!res.ok) return;
          setServerNotifications((prev) =>
            prev.map((item) =>
              item.id === notification.serverId
                ? {
                    ...item,
                    readAt: markRead ? new Date().toISOString() : null,
                  }
                : item,
            ),
          );
          setServerUnreadCount((count) =>
            markRead ? Math.max(0, count - 1) : count + 1,
          );
        });
      }}
      actionMessage={message}
      actionError={error}
      onDismissActionMessage={() => setMessage("")}
      onDismissActionError={() => setError("")}
    >
      <AdminPanelSection show={activePanel === "overview"}>
        <DashboardOverview
          total={total}
          donationCount={donationCount}
          average={average}
          pendingCount={pendingDonations.length}
          monthlyAmountBars={chartMetrics.monthlyAmountBars}
          paymentTypeBars={chartMetrics.paymentTypeBars}
          statusCountBars={chartMetrics.statusCountBars}
          monthlyReport={chartMetrics.monthlyReport}
          recentGiftBars={recentGiftBars}
          recentDonations={liveDonations}
          onNavigate={setActivePanel}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "donate"}>
        <MemberDonationRequestForm embedded onActionFlash={handleActionFlash} />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "history"}>
        <DashboardDonationHistory
          donations={liveDonations}
          userName={user.name}
          userEmail={user.email}
          embedded
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "recent"}>
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-600/15">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                <span className="text-xl">🎁</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Recent Gifts</h2>
                <p className="mt-0.5 text-sm text-emerald-100">Your latest approved donations</p>
              </div>
            </div>
          </div>

          {approvedDonations.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-slate-200/60 bg-white py-12 text-center shadow-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">🎁</span>
              <p className="mt-3 text-sm font-medium text-slate-500">No approved gifts yet</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {approvedDonations.slice(0, 10).map((donation) => (
                <DonationReceiptCard
                  key={donation.id}
                  amount={donation.amount}
                  donorName={user.name}
                  donorEmail={user.email}
                  donorProfileImage={user.profileImage}
                  paymentType={donation.paymentType}
                  accountNumber={donation.accountNumber}
                  note={donation.note}
                  createdAt={donation.createdAt}
                  proofImageUrl={donation.proofImageUrl}
                  status="APPROVED"
                  showDonorAvatar={false}
                />
              ))}
            </div>
          )}
        </div>
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "monthly"}>
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-600/15">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                <span className="text-xl">📊</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Monthly Report</h2>
                <p className="mt-0.5 text-sm text-emerald-100">Donation count & amount by month</p>
              </div>
            </div>
          </div>

          <TrackingBarChart
            title="Monthly Giving ($)"
            unit="$"
            data={chartMetrics.monthlyAmountBars}
            emptyMessage="No approved giving by month yet."
          />

          {/* Mobile card list */}
          <div className="rounded-2xl border border-slate-200/60 bg-white shadow-sm sm:hidden">
            {chartMetrics.monthlyReport.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">📅</span>
                <p className="mt-3 text-sm font-medium text-slate-500">No monthly data yet</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {chartMetrics.monthlyReport.map((row) => (
                  <li key={row.monthKey} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{row.monthKey}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{row.donationCount} donation{row.donationCount !== 1 ? "s" : ""}</p>
                    </div>
                    <p className="text-sm font-bold text-emerald-700">${row.totalAmount.toFixed(2)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block">
            <AdminCard>
              <AdminSectionHeader
                title="Report by Month"
                description="Your donation count and amount grouped by month."
              />
              <AdminTableShell>
                <table className="w-full min-w-[420px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-left text-slate-500">
                      <th className="px-4 py-3 font-semibold">Month</th>
                      <th className="px-4 py-3 font-semibold">Donation Count</th>
                      <th className="px-4 py-3 font-semibold">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartMetrics.monthlyReport.length === 0 ? (
                      <tr>
                        <td className="px-4 py-8 text-slate-500" colSpan={3}>
                          No monthly data yet.
                        </td>
                      </tr>
                    ) : (
                      chartMetrics.monthlyReport.map((row) => (
                        <tr
                          key={row.monthKey}
                          className="border-b border-slate-100 bg-white/80 transition last:border-0 hover:bg-emerald-50/40"
                        >
                          <td className="px-4 py-3 text-slate-800">{row.monthKey}</td>
                          <td className="px-4 py-3 text-slate-800">{row.donationCount}</td>
                          <td className="px-4 py-3 font-semibold text-emerald-700">
                            ${row.totalAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </AdminTableShell>
            </AdminCard>
          </div>
        </div>
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "profile"}>
        <DashboardProfileSection
          key={`${user.id}:${user.name}:${user.major ?? ""}:${user.profileImage ?? ""}`}
          initialName={user.name}
          initialEmail={user.email}
          initialMajor={user.major}
          initialProfileImage={user.profileImage}
          embedded
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>
    </DashboardLayout>
  );
}
