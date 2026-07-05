"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  IconBell,
  IconHome,
  IconLogout,
  IconMenu,
  IconPlus,
  IconPost,
  IconRefresh,
  IconSearch,
  IconTable,
  IconUsers,
} from "@/components/admin/admin-icons";
import { LogoutButton } from "@/components/logout-button";
import { FlashBanner } from "@/components/flash-banner";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import type { DashboardSearchResult } from "@/lib/dashboard-search";

type NavItem = {
  id: DashboardPanel;
  label: string;
  icon: ReactNode;
  badgeKey?: "pending";
};

const MENU_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: <IconHome className="h-[18px] w-[18px]" /> },
  { id: "donate", label: "Submit Donation", icon: <IconPlus className="h-[18px] w-[18px]" /> },
  {
    id: "history",
    label: "Donation History",
    icon: <IconTable className="h-[18px] w-[18px]" />,
    badgeKey: "pending",
  },
  { id: "profile", label: "My Profile", icon: <IconUsers className="h-[18px] w-[18px]" /> },
];

const COMMUNITY_ITEMS: NavItem[] = [
  { id: "posts", label: "Posts", icon: <IconPost className="h-[18px] w-[18px]" /> },
  { id: "cheerWall", label: "Cheer Wall", icon: <IconRefresh className="h-[18px] w-[18px]" /> },
];

type DashboardLayoutProps = {
  userName: string;
  userEmail: string;
  profileImage: string | null;
  activePanel: DashboardPanel;
  onPanelChange: (panel: DashboardPanel) => void;
  pendingDonationCount: number;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchResults: DashboardSearchResult[];
  onSearchResultSelect: (result: DashboardSearchResult) => void;
  notifications: DashboardNotification[];
  unreadNotificationCount: number;
  onNotificationsOpened: () => void;
  onNotificationSelect: (notification: DashboardNotification) => void;
  onNotificationToggleRead?: (notification: DashboardNotification) => void;
  actionMessage?: string;
  actionError?: string;
  onDismissActionMessage?: () => void;
  onDismissActionError?: () => void;
  children: ReactNode;
};

function NotificationAvatar({
  name,
  profileImage,
}: {
  name: string;
  profileImage: string | null;
}) {
  if (profileImage) {
    return (
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profileImage} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 text-sm font-bold text-emerald-800">
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

function formatNotificationTime(value?: string) {
  if (!value) return null;
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function NavButton({
  item,
  active,
  badge,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  badge: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-bl-xl rounded-tr-lg px-3 py-2.5 text-left text-sm font-medium transition duration-200 ${
        active
          ? "bg-white text-emerald-800 shadow-md shadow-black/10"
          : "text-emerald-50 hover:bg-emerald-700/70 hover:text-white"
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            active ? "bg-emerald-100 text-emerald-700" : "bg-emerald-700/50 text-emerald-100"
          }`}
        >
          {item.icon}
        </span>
        <span className="truncate">{item.label}</span>
      </span>
      {badge > 0 ? (
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            active ? "bg-emerald-100 text-emerald-800" : "bg-amber-300 text-amber-950"
          }`}
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}

export function DashboardLayout({
  userName,
  userEmail,
  profileImage,
  activePanel,
  onPanelChange,
  pendingDonationCount,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  onSearchResultSelect,
  notifications,
  unreadNotificationCount,
  onNotificationsOpened,
  onNotificationSelect,
  onNotificationToggleRead,
  actionMessage = "",
  actionError = "",
  onDismissActionMessage,
  onDismissActionError,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePanel]);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen && !notificationsOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen, notificationsOpen]);

  useEffect(() => {
    if (!searchOpen && !notificationsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [searchOpen, notificationsOpen]);

  const badges = { pending: pendingDonationCount };

  const sidebarInner = (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <Link
        href="/"
        className="flex shrink-0 items-center gap-3 px-2 py-1 transition hover:opacity-90"
        onClick={() => setMobileOpen(false)}
      >
        <Image src="/logo-mobile.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
        <div>
          <p className="font-[family-name:var(--font-display)] text-base font-bold text-white">
            WMAD Donate
          </p>
          <p className="text-[11px] font-medium text-emerald-200">Donor Portal</p>
        </div>
      </Link>

      <div className="mt-6 min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1 [scrollbar-color:rgb(5_150_105/0.55)_transparent] [scrollbar-width:thin]">
        <div className="space-y-6 pb-4">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
              Menu
            </p>
          <nav className="space-y-1">
            {MENU_ITEMS.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={activePanel === item.id}
                badge={item.badgeKey ? badges[item.badgeKey] : 0}
                onClick={() => {
                  onPanelChange(item.id);
                  setMobileOpen(false);
                }}
              />
            ))}
          </nav>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
            Community
          </p>
          <nav className="space-y-1">
            {COMMUNITY_ITEMS.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={activePanel === item.id}
                badge={0}
                onClick={() => {
                  onPanelChange(item.id);
                  setMobileOpen(false);
                }}
              />
            ))}
          </nav>
        </div>
        </div>
      </div>

      <div className="mt-4 shrink-0 border-t border-emerald-700/80 pt-4">
        <LogoutButton className="w-full border-emerald-600/40 bg-white/10 text-white hover:border-red-300 hover:bg-white/15 hover:text-red-100" />
        <Link
          href="/"
          className="mt-2 flex w-full items-center gap-3 rounded-bl-xl rounded-tr-lg px-3 py-2.5 text-sm font-medium text-emerald-100 transition hover:bg-emerald-700/70 hover:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700/50 text-emerald-100">
            <IconLogout className="h-[18px] w-[18px]" />
          </span>
          Back to site
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f4f6f8]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/10 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[260px] shrink-0 flex-col overflow-hidden border-r border-emerald-900/50 bg-gradient-to-b from-emerald-800 to-emerald-900 px-4 py-5 shadow-xl transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {sidebarInner}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-30 shrink-0 border-b border-slate-200/80 bg-white px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:items-start sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:items-start sm:gap-3">
              <button
                type="button"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <IconMenu />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
                  Hello, {userName.split(" ")[0]}
                </h1>
                <p className="mt-0.5 hidden truncate text-sm text-slate-500 sm:mt-1 sm:block">
                  {userEmail}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700 sm:h-10 sm:w-10"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => {
                  setNotificationsOpen(false);
                  setSearchOpen((open) => !open);
                }}
              >
                <IconSearch className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700 sm:h-10 sm:w-10"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setSearchOpen(false);
                  const willOpen = !notificationsOpen;
                  setNotificationsOpen(willOpen);
                  if (willOpen) {
                    onNotificationsOpened();
                  }
                }}
              >
                <IconBell className="h-[18px] w-[18px]" />
                {unreadNotificationCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                  </span>
                ) : notifications.length > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-slate-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {notifications.length > 99 ? "99+" : notifications.length}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("donate")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-bl-xl rounded-tr-lg bg-emerald-600 text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 sm:h-10 sm:w-auto sm:gap-1.5 sm:px-3"
                aria-label="Donate"
              >
                <IconPlus className="h-4 w-4" />
                <span className="hidden sm:inline text-xs font-semibold">Donate</span>
              </button>
              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-gradient-to-br from-emerald-500 to-emerald-600 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition hover:ring-2 hover:ring-emerald-200 sm:h-10 sm:w-10"
                aria-label="My profile"
              >
                {profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profileImage}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  userName.slice(0, 1).toUpperCase()
                )}
              </button>
            </div>
          </div>
        </header>

        {(actionMessage || actionError) && (onDismissActionMessage || onDismissActionError) ? (
          <div className="shrink-0 border-b border-slate-200/80 bg-white px-4 py-3 sm:px-6 lg:px-8">
            <div className="space-y-2">
              {actionMessage && onDismissActionMessage ? (
                <FlashBanner
                  variant="success"
                  onDismiss={onDismissActionMessage}
                  className="rounded-xl px-4 py-2.5"
                >
                  {actionMessage}
                </FlashBanner>
              ) : null}
              {actionError && onDismissActionError ? (
                <FlashBanner
                  variant="error"
                  onDismiss={onDismissActionError}
                  className="rounded-xl px-4 py-2.5"
                >
                  {actionError}
                </FlashBanner>
              ) : null}
            </div>
          </div>
        ) : null}

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>

      {searchOpen ? (
        <div className="fixed inset-0 z-[120] flex flex-col justify-end sm:items-end sm:justify-start sm:p-4 sm:pt-[4.75rem]">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/10"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-search-title"
            className="relative z-10 flex max-h-[min(85dvh,32rem)] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[28rem] sm:w-[22rem] sm:rounded-2xl"
          >
            <div className="mx-auto mb-3 mt-3 h-1 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <h2 id="dashboard-search-title" className="text-base font-semibold text-slate-900">
                Search
              </h2>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <div className="px-4 pb-4">
            <label className="sr-only" htmlFor="dashboard-search-input">
              Search donations and posts
            </label>
            <input
              ref={searchInputRef}
              id="dashboard-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              placeholder="Search donations, posts, cheer wall…"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            <div className="mt-3 min-h-0 max-h-64 overflow-y-auto">
              {searchQuery.trim() ? (
                searchResults.length > 0 ? (
                  <ul className="space-y-1">
                    {searchResults.map((result) => (
                      <li key={result.key}>
                        <button
                          type="button"
                          className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-emerald-50"
                          onClick={() => {
                            onSearchResultSelect(result);
                            setSearchOpen(false);
                            onSearchQueryChange("");
                          }}
                        >
                          <p className="text-sm font-semibold text-slate-900">{result.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{result.subtitle}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 py-3 text-sm text-slate-500">No results found.</p>
                )
              ) : (
                <p className="px-2 py-3 text-sm text-slate-500">
                  Type an amount, status, or message.
                </p>
              )}
            </div>
            </div>
          </div>
        </div>
      ) : null}

      {notificationsOpen ? (
        <div className="fixed inset-0 z-[120] flex flex-col justify-end sm:items-end sm:justify-start sm:p-4 sm:pt-[4.75rem]">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/10"
            aria-label="Close notifications"
            onClick={() => setNotificationsOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-notifications-title"
            className="relative z-10 flex max-h-[min(85dvh,36rem)] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[32rem] sm:w-[24rem] sm:rounded-2xl"
          >
            <div className="mx-auto mb-3 mt-3 h-1 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 id="dashboard-notifications-title" className="text-base font-semibold text-slate-900">
                  Notifications
                </h2>
                {notifications.length > 0 ? (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {notifications.length}
                  </span>
                ) : null}
                {unreadNotificationCount > 0 ? (
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-600">
                    {unreadNotificationCount} new
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
              {notifications.length > 0 ? (
                <ul className="space-y-2">
                  {notifications.map((notification) => {
                    const senderName = notification.senderName ?? "WMAD Admin";
                    const sentAt = formatNotificationTime(notification.createdAt);

                    return (
                      <li
                        key={notification.id}
                        className={`rounded-xl border ${
                          notification.isUnread
                            ? "border-emerald-200 bg-emerald-50/70"
                            : "border-slate-100 bg-white"
                        }`}
                      >
                        <div className="flex items-start gap-2 px-3 py-3">
                          <button
                            type="button"
                            className="min-w-0 flex-1 text-left transition hover:opacity-90"
                            onClick={() => {
                              onNotificationSelect(notification);
                              setNotificationsOpen(false);
                            }}
                          >
                            <div className="flex gap-3">
                              <NotificationAvatar
                                name={senderName}
                                profileImage={notification.senderProfileImage ?? null}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-slate-700">
                                      {senderName}
                                    </p>
                                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                      {notification.title}
                                    </p>
                                  </div>
                                  {notification.isUnread ? (
                                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                                  ) : null}
                                </div>
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                  {notification.message}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  {notification.kind === "news" || notification.kind === "message" ? (
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                      {notification.kind === "news" ? "News" : "Message"}
                                    </span>
                                  ) : null}
                                  {notification.kind === "approved" ? (
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                      Approved
                                    </span>
                                  ) : null}
                                  {notification.kind === "pending" ? (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                                      Pending
                                    </span>
                                  ) : null}
                                  {sentAt ? (
                                    <span className="text-[10px] text-slate-400">{sentAt}</span>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </button>
                          {notification.serverId && onNotificationToggleRead ? (
                            <button
                              type="button"
                              onClick={() => onNotificationToggleRead(notification)}
                              className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[6px] font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              {notification.isUnread ? "Mark read" : "Mark unread"}
                            </button>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-2 py-6 text-center text-sm text-slate-500">No notifications yet.</p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
