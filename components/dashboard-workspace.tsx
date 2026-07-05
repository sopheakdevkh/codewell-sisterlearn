"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminPanelSection } from "@/components/admin/admin-ui";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import {
  DashboardDonationHistory,
  type DashboardDonationItem,
} from "@/components/dashboard-donation-history";
import { DashboardProfileSection } from "@/components/dashboard-profile-section";
import { DashboardWarmWishes } from "@/components/dashboard-warm-wishes";
import { CommunityPostsPanel } from "@/components/community-posts-panel";
import { MemberDonationRequestForm } from "@/components/member-donation-request-form";
import type { WarmWishItem } from "@/components/warm-wishes-grid";
import type { CommunityPostItem } from "@/components/community-posts-types";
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
  warmWishes: WarmWishItem[];
  communityPosts: CommunityPostItem[];
};

export function DashboardWorkspace({ user, donations, warmWishes, communityPosts }: DashboardWorkspaceProps) {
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
    () =>
      buildDashboardSearchResults(searchQuery, liveDonations, warmWishes, communityPosts),
    [searchQuery, liveDonations, warmWishes, communityPosts],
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
  const trendData = approvedDonations.slice(0, 7).reverse();
  const trendMax = Math.max(...trendData.map((d) => d.amount), 1);
  const chartMetrics = useMemo(() => buildDonationChartMetrics(liveDonations), [liveDonations]);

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
          trendData={trendData}
          trendMax={trendMax}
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

      <AdminPanelSection show={activePanel === "cheerWall"}>
        <DashboardWarmWishes
          key={warmWishes.map((w) => `${w.id}:${w.message}`).join("|") || "empty"}
          initialWishes={warmWishes}
          currentUserId={user.id}
          embedded
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "posts"}>
        <CommunityPostsPanel
          key={communityPosts.map((p) => `${p.id}:${p.updatedAt}`).join("|") || "empty"}
          initialPosts={communityPosts}
          currentUser={{
            id: user.id,
            name: user.name,
            profileImage: user.profileImage,
            role: "MEMBER",
          }}
          embedded
          ownPostsOnly
          title="Share a post"
          description="Write updates with text and photos. Your posts appear on the public home page for everyone to see."
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>
    </DashboardLayout>
  );
}
