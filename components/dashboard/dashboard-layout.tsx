"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  IconBell,
  IconChart,
  IconHome,
  IconMenu,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTable,
  IconUser,
} from "@/components/admin/admin-icons";
import { LogoutButton } from "@/components/logout-button";
import { FlashBanner } from "@/components/flash-banner";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import type { DashboardSearchResult } from "@/lib/dashboard-search";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";

const CANVAS = "#eef1f6";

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
  { id: "profile", label: "My Profile", icon: <IconUser className="h-[18px] w-[18px]" /> },
];

const REPORT_ITEMS: NavItem[] = [
  { id: "recent", label: "Recent", icon: <IconRefresh className="h-[18px] w-[18px]" /> },
  { id: "monthly", label: "Monthly Report", icon: <IconChart className="h-[18px] w-[18px]" /> },
];

const PANEL_TITLES: Record<DashboardPanel, string> = {
  overview: "Dashboard",
  donate: "Donate",
  history: "History",
  profile: "Profile",
  recent: "Recent",
  monthly: "Monthly Report",
};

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

/** Soft leaf motif at the foot of the sidebar (Smart-style decoration). */
function SidebarDecor() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden opacity-40" aria-hidden>
      <svg viewBox="0 0 260 180" className="absolute -bottom-6 -left-8 h-52 w-[120%] text-emerald-500/50" fill="currentColor">
        <path d="M40 180c20-70 70-110 140-130-10 55-40 95-90 130H40z" />
        <path d="M90 180c15-45 45-75 95-95-5 40-25 70-65 95H90z" className="opacity-70" />
        <path d="M20 120c35-20 55-10 70 25-30 5-55 15-70 35V120z" className="opacity-50" />
        <ellipse cx="180" cy="40" rx="28" ry="14" transform="rotate(-35 180 40)" className="opacity-60" />
        <ellipse cx="210" cy="70" rx="22" ry="11" transform="rotate(20 210 70)" className="opacity-45" />
        <ellipse cx="150" cy="55" rx="18" ry="9" transform="rotate(-10 150 55)" className="opacity-40" />
      </svg>
    </div>
  );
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
      className={`relative mx-3 flex w-[calc(100%-1.5rem)] items-center justify-between gap-2 py-3 pl-4 pr-4 text-left text-sm font-medium transition duration-200 ${
        active
          ? "rounded-full bg-lime-300 text-emerald-950 shadow-md shadow-lime-300/25"
          : "rounded-full text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className={`shrink-0 ${active ? "text-emerald-950" : "text-white/70"}`}>
          {item.icon}
        </span>
        <span className={`truncate ${active ? "font-semibold text-emerald-950" : ""}`}>
          {item.label}
        </span>
      </span>
      {badge > 0 ? (
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            active ? "bg-emerald-950/15 text-emerald-950" : "bg-amber-300 text-amber-950"
          }`}
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function NavSection({
  title,
  items,
  activePanel,
  badges,
  onSelect,
}: {
  title: string;
  items: NavItem[];
  activePanel: DashboardPanel;
  badges: { pending: number };
  onSelect: (id: DashboardPanel) => void;
}) {
  return (
    <div>
      <p className="mb-1 px-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200/70">
        {title}
      </p>
      <nav className="space-y-0.5">
        {items.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            active={activePanel === item.id}
            badge={item.badgeKey ? badges[item.badgeKey] : 0}
            onClick={() => onSelect(item.id)}
          />
        ))}
      </nav>
    </div>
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
  const [headerSearchFocused, setHeaderSearchFocused] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerSearchRef = useRef<HTMLInputElement>(null);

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
        setHeaderSearchFocused(false);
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
  const firstName = userName.split(" ")[0] || userName;
  const showHeaderResults = headerSearchFocused && searchQuery.trim().length > 0;

  const sidebarInner = (
    <div className="relative z-10 flex h-full min-h-0 flex-1 flex-col">
      <Link
        href="/"
        className="flex shrink-0 items-center gap-3 px-4 py-1 transition hover:opacity-90"
        onClick={() => setMobileOpen(false)}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
          <Image src="/logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
        </div>
        <div>
          <p className="font-[family-name:var(--font-display)] text-base font-bold leading-tight text-white">
            WMAD DONATE
          </p>
          <p className="text-[11px] font-medium text-emerald-200/90">Donor Portal</p>
        </div>
      </Link>

      <div className="mt-8 min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-color:rgb(5_150_105/0.45)_transparent] [scrollbar-width:thin]">
        <div className="space-y-5 pb-8">
          <NavSection
            title="Menu"
            items={MENU_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={(id) => {
              onPanelChange(id);
              setMobileOpen(false);
            }}
          />
          <NavSection
            title="Reports"
            items={REPORT_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={(id) => {
              onPanelChange(id);
              setMobileOpen(false);
            }}
          />
        </div>
      </div>

      <div className="relative z-10 mt-auto shrink-0 space-y-2 px-4 pb-3 pt-3">
        <LogoutButton />
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          Back to site
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ backgroundColor: CANVAS }}>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/20 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[250px] shrink-0 flex-col overflow-hidden bg-emerald-900 py-6 pl-2 pr-0 shadow-2xl shadow-emerald-950/30 transition-transform duration-300 lg:static lg:z-auto lg:my-3 lg:ml-3 lg:h-[calc(100vh-1.5rem)] lg:translate-x-0 lg:rounded-r-[1.75rem] lg:rounded-l-2xl lg:shadow-xl ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <SidebarDecor />
        {sidebarInner}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile app-bar */}
        <header className="relative z-30 shrink-0 lg:hidden">
          {/* Gradient background */}
          <div className="bg-gradient-to-b from-emerald-900 to-emerald-800 px-4 pb-6 pt-[max(env(safe-area-inset-top),0.75rem)]">
            {/* Top row: hamburger, greeting, notification, avatar */}
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm"
              >
                <Image src="/logo.png" alt="WMAD" width={24} height={24} className="h-6 w-6 object-contain" />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  Hello, {firstName} 👋
                </p>
                <p className="truncate text-[11px] text-emerald-200/80">
                  {userEmail}
                </p>
              </div>

              <button
                type="button"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setSearchOpen(false);
                  const willOpen = !notificationsOpen;
                  setNotificationsOpen(willOpen);
                  if (willOpen) onNotificationsOpened();
                }}
              >
                <IconBell className="h-5 w-5" />
                {unreadNotificationCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-emerald-900">
                    {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-950 text-white ring-2 ring-white/20"
                aria-label="My profile"
              >
                {profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profileImage} alt="" className="h-full w-full object-cover rounded-full" />
                ) : (
                  <IconUser className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Search pill */}
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                setSearchOpen(true);
              }}
              className="mt-3 flex h-11 w-full items-center gap-3 rounded-xl bg-white/10 px-4 text-left backdrop-blur-sm ring-1 ring-white/10"
            >
              <IconSearch className="h-4 w-4 shrink-0 text-white/60" />
              <span className="min-w-0 flex-1 truncate text-sm text-white/50">
                Search donations, posts…
              </span>
            </button>
          </div>

          {/* Curved separator */}
          <svg
            className="block h-5 w-full text-[#eef1f6]"
            viewBox="0 0 400 20"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0 8 C100 20 300 0 400 12 L400 20 L0 20 Z"
            />
          </svg>
        </header>

        {/* Desktop header */}
        <header className="z-30 hidden shrink-0 px-3 py-4 sm:px-6 lg:block lg:px-8 lg:py-5">
          <div className="flex items-center gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(16rem,28rem)_auto] lg:items-center lg:gap-6">
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-bold text-slate-800 sm:text-2xl">
                Welcome to WMAD
              </h1>
              <p className="mt-0.5 truncate text-sm text-slate-500">
                Hello, {firstName} · {userEmail}
              </p>
            </div>

            <div className="relative w-full">
              <div className="flex h-12 items-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-slate-200/70">
                <label className="sr-only" htmlFor="dashboard-header-search">
                  Search donations and posts
                </label>
                <input
                  ref={headerSearchRef}
                  id="dashboard-header-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange(event.target.value)}
                  onFocus={() => {
                    setNotificationsOpen(false);
                    setHeaderSearchFocused(true);
                  }}
                  onBlur={() => {
                    window.setTimeout(() => setHeaderSearchFocused(false), 150);
                  }}
                  placeholder="Search donations, posts, cheer wall…"
                  className="h-full min-w-0 flex-1 bg-transparent px-5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  className="mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition hover:bg-emerald-700"
                  aria-label="Search"
                  onClick={() => headerSearchRef.current?.focus()}
                >
                  <IconSearch className="h-4 w-4" />
                </button>
              </div>

              {showHeaderResults ? (
                <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="max-h-72 overflow-y-auto p-2">
                    {searchResults.length > 0 ? (
                      <ul className="space-y-0.5">
                        {searchResults.map((result) => (
                          <li key={result.key}>
                            <button
                              type="button"
                              className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-emerald-50"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                onSearchResultSelect(result);
                                onSearchQueryChange("");
                                setHeaderSearchFocused(false);
                              }}
                            >
                              <p className="text-sm font-semibold text-slate-900">{result.title}</p>
                              <p className="mt-0.5 text-xs text-slate-500">{result.subtitle}</p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-3 py-4 text-sm text-slate-500">No results found.</p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-200/80 transition hover:text-emerald-700"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setSearchOpen(false);
                  setHeaderSearchFocused(false);
                  const willOpen = !notificationsOpen;
                  setNotificationsOpen(willOpen);
                  if (willOpen) onNotificationsOpened();
                }}
              >
                <IconBell className="h-[18px] w-[18px]" />
                {unreadNotificationCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#eef1f6]">
                    {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                  </span>
                ) : notifications.length > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-slate-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#eef1f6]">
                    {notifications.length > 99 ? "99+" : notifications.length}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("donate")}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700"
                aria-label="Donate"
              >
                <IconPlus className="h-4 w-4" />
                Donate
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-emerald-950 text-white shadow-md shadow-emerald-950/30 ring-2 ring-white transition hover:ring-emerald-200"
                aria-label="My profile"
              >
                {profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profileImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <IconUser className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </header>

        {(actionMessage || actionError) && (onDismissActionMessage || onDismissActionError) ? (
          <div className="shrink-0 px-4 pb-2 sm:px-6 lg:px-8">
            <div className="space-y-2">
              {actionMessage && onDismissActionMessage ? (
                <FlashBanner
                  variant="success"
                  onDismiss={onDismissActionMessage}
                  className="rounded-2xl px-4 py-2.5"
                >
                  {actionMessage}
                </FlashBanner>
              ) : null}
              {actionError && onDismissActionError ? (
                <FlashBanner
                  variant="error"
                  onDismiss={onDismissActionError}
                  className="rounded-2xl px-4 py-2.5"
                >
                  {actionError}
                </FlashBanner>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Mobile panel title + primary CTA */}
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 lg:hidden">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-slate-900">
            {PANEL_TITLES[activePanel]}
          </h2>
          {activePanel !== "donate" ? (
            <button
              type="button"
              onClick={() => onPanelChange("donate")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <IconPlus className="h-3.5 w-3.5" />
              Donate
            </button>
          ) : null}
        </div>

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-24 sm:px-6 lg:px-8 lg:pb-8"
        >
          {children}
        </main>
      </div>

      <MobileBottomNav
        hidden={mobileOpen}
        items={[
          { id: "overview", label: "Overview", icon: <IconHome className="h-5 w-5" /> },
          { id: "donate", label: "Donate", icon: <IconPlus className="h-5 w-5" /> },
          {
            id: "history",
            label: "History",
            icon: <IconTable className="h-5 w-5" />,
            badge: pendingDonationCount,
          },
          { id: "recent", label: "Recent", icon: <IconRefresh className="h-5 w-5" /> },
          {
            id: "profile",
            label: "Profile",
            icon: profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profileImage} alt="" className="h-5 w-5 rounded-full object-cover" />
            ) : (
              <IconUser className="h-5 w-5" />
            ),
          },
        ]}
        activeId={activePanel === "monthly" ? "recent" : activePanel}
        onSelect={(id) => {
          onPanelChange(id);
          setMobileOpen(false);
          setSearchOpen(false);
          setNotificationsOpen(false);
        }}
      />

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
                className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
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
