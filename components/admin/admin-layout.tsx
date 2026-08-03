"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/logout-button";
import {
  IconBell,
  IconChart,
  IconClock,
  IconHome,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTable,
  IconUsers,
} from "@/components/admin/admin-icons";
import type { AdminPanel } from "@/components/admin/admin-sidebar";
import { FlashBanner } from "@/components/flash-banner";
import type { AdminSearchResult } from "@/lib/admin-search";

const CANVAS = "#eef1f6";

type NavItem = {
  id: AdminPanel;
  label: string;
  icon: ReactNode;
  badgeKey?: "pendingDonations" | "pendingMembers";
};

const MENU_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: <IconHome className="h-[18px] w-[18px]" /> },
  {
    id: "pendingDonations",
    label: "Pending",
    icon: <IconClock className="h-[18px] w-[18px]" />,
    badgeKey: "pendingDonations",
  },
  {
    id: "donationManagement",
    label: "Donations",
    icon: <IconTable className="h-[18px] w-[18px]" />,
  },
  {
    id: "memberManagement",
    label: "Members",
    icon: <IconUsers className="h-[18px] w-[18px]" />,
    badgeKey: "pendingMembers",
  },
  { id: "add", label: "Add Donation", icon: <IconPlus className="h-[18px] w-[18px]" /> },
  { id: "profile", label: "My Profile", icon: <IconUsers className="h-[18px] w-[18px]" /> },
];

const REPORT_ITEMS: NavItem[] = [
  { id: "recent", label: "Recent", icon: <IconRefresh className="h-[18px] w-[18px]" /> },
  { id: "monthly", label: "Monthly Report", icon: <IconChart className="h-[18px] w-[18px]" /> },
];

const COMMUNITY_ITEMS: NavItem[] = [
  {
    id: "memberMessaging",
    label: "Messages",
    icon: <IconBell className="h-[18px] w-[18px]" />,
  },
];

const BOTTOM_NAV: Array<{
  id: AdminPanel;
  label: string;
  short: string;
  icon: ReactNode;
  badgeKey?: "pendingDonations" | "pendingMembers";
}> = [
  { id: "overview", label: "Overview", short: "Home", icon: <IconHome className="h-5 w-5" /> },
  {
    id: "pendingDonations",
    label: "Pending",
    short: "Pending",
    icon: <IconClock className="h-5 w-5" />,
    badgeKey: "pendingDonations",
  },
  {
    id: "donationManagement",
    label: "Donations",
    short: "Gifts",
    icon: <IconTable className="h-5 w-5" />,
  },
  {
    id: "memberManagement",
    label: "Members",
    short: "Members",
    icon: <IconUsers className="h-5 w-5" />,
    badgeKey: "pendingMembers",
  },
];

const PANEL_TITLES: Record<AdminPanel, string> = {
  overview: "Dashboard",
  pendingDonations: "Pending",
  donationManagement: "Donations",
  memberManagement: "Members",
  add: "Add Donation",
  profile: "Profile",
  recent: "Recent",
  monthly: "Monthly Report",
  memberMessaging: "Messages",
};

type AdminLayoutProps = {
  adminName: string;
  adminProfileImage: string | null;
  activePanel: AdminPanel;
  onPanelChange: (panel: AdminPanel) => void;
  pendingDonationCount: number;
  pendingMemberCount: number;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchResults: AdminSearchResult[];
  onSearchResultSelect: (result: AdminSearchResult) => void;
  actionMessage?: string;
  actionError?: string;
  onDismissActionMessage?: () => void;
  onDismissActionError?: () => void;
  children: ReactNode;
};

function SidebarDecor() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden opacity-40" aria-hidden>
      <svg
        viewBox="0 0 260 180"
        className="absolute -bottom-6 -left-8 h-52 w-[120%] text-emerald-500/50"
        fill="currentColor"
      >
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
  activePanel: AdminPanel;
  badges: { pendingDonations: number; pendingMembers: number };
  onSelect: (id: AdminPanel) => void;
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

export function AdminLayout({
  adminName,
  adminProfileImage,
  activePanel,
  onPanelChange,
  pendingDonationCount,
  pendingMemberCount,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  onSearchResultSelect,
  actionMessage = "",
  actionError = "",
  onDismissActionMessage,
  onDismissActionError,
  children,
}: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerSearchFocused, setHeaderSearchFocused] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerSearchRef = useRef<HTMLInputElement>(null);

  const badges = {
    pendingDonations: pendingDonationCount,
    pendingMembers: pendingMemberCount,
  };

  const firstName = adminName.split(" ")[0] || adminName;
  const showHeaderResults = headerSearchFocused && searchQuery.trim().length > 0;

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePanel]);

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyBackground = document.body.style.backgroundColor;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.backgroundColor = CANVAS;

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.backgroundColor = prevBodyBackground;
    };
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  const selectPanel = (id: AdminPanel) => {
    onPanelChange(id);
    setMobileOpen(false);
  };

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
          <p className="text-[11px] font-medium text-emerald-200/90">Admin Console</p>
        </div>
      </Link>

      <div className="mt-8 min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-color:rgb(5_150_105/0.45)_transparent] [scrollbar-width:thin]">
        <div className="space-y-5 pb-28">
          <NavSection
            title="Menu"
            items={MENU_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={selectPanel}
          />
          <NavSection
            title="Reports"
            items={REPORT_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={selectPanel}
          />
          <NavSection
            title="Community"
            items={COMMUNITY_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={selectPanel}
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
    <div className="flex h-full min-h-0 w-full overflow-hidden" style={{ backgroundColor: CANVAS }}>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/20 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[250px] shrink-0 flex-col overflow-visible bg-emerald-900 py-6 pl-0 pr-0 shadow-2xl shadow-emerald-950/30 transition-transform duration-300 lg:static lg:z-auto lg:my-3 lg:ml-3 lg:h-[calc(100%-1.5rem)] lg:translate-x-0 lg:rounded-l-2xl lg:rounded-r-[1.75rem] lg:shadow-xl ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <SidebarDecor />
        {sidebarInner}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile wavy header */}
        <header className="relative z-30 shrink-0 bg-emerald-900 lg:hidden">
          <div className="flex items-center gap-2.5 px-4 pb-5 pt-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lime-300 shadow-md shadow-lime-300/30"
              aria-label="Open menu"
            >
              <Image src="/logo.png" alt="" width={26} height={26} className="h-6 w-6 object-contain" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-emerald-950/45 px-4 text-left ring-1 ring-white/10"
            >
              <span className="min-w-0 flex-1 truncate text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                Search
              </span>
              <IconSearch className="h-4 w-4 shrink-0 text-white" />
            </button>

            <button
              type="button"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lime-300"
              aria-label="Pending donations"
              onClick={() => onPanelChange("pendingDonations")}
            >
              <IconBell className="h-6 w-6" />
              {pendingDonationCount > 0 ? (
                <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-emerald-900" />
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => onPanelChange("profile")}
              className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lime-300 text-sm font-bold text-emerald-950 ring-2 ring-white/30"
              aria-label="My profile"
            >
              {adminProfileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={adminProfileImage} alt="" className="h-full w-full object-cover" />
              ) : (
                adminName.slice(0, 1).toUpperCase()
              )}
            </button>
          </div>
          <svg
            className="block h-7 w-full text-[#eef1f6]"
            viewBox="0 0 400 28"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0 12 C70 28 130 0 200 14 C270 28 330 2 400 16 L400 28 L0 28 Z"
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
                Hello, {firstName} · Admin overview
              </p>
            </div>

            <div className="relative w-full">
              <div className="flex h-12 items-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-slate-200/70">
                <label className="sr-only" htmlFor="admin-header-search">
                  Search members and donations
                </label>
                <input
                  ref={headerSearchRef}
                  id="admin-header-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange(event.target.value)}
                  onFocus={() => setHeaderSearchFocused(true)}
                  onBlur={() => {
                    window.setTimeout(() => setHeaderSearchFocused(false), 150);
                  }}
                  placeholder="Search members, emails, donations…"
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
                aria-label="Pending donations"
                onClick={() => onPanelChange("pendingDonations")}
              >
                <IconBell className="h-[18px] w-[18px]" />
                {pendingDonationCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#eef1f6]">
                    {pendingDonationCount > 99 ? "99+" : pendingDonationCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("add")}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700"
                aria-label="Add donation"
              >
                <IconPlus className="h-4 w-4" />
                Add
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-sm font-bold text-white shadow-md shadow-emerald-600/30 ring-2 ring-white transition hover:ring-emerald-200"
                aria-label="My profile"
              >
                {adminProfileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminProfileImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  adminName.slice(0, 1).toUpperCase()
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

        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-1 lg:hidden">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-emerald-950">
            {PANEL_TITLES[activePanel]}
          </h2>
          {activePanel !== "add" ? (
            <button
              type="button"
              onClick={() => onPanelChange("add")}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-900 px-4 text-xs font-semibold text-white shadow-md shadow-emerald-900/25"
            >
              <IconPlus className="h-4 w-4" />
              Add
            </button>
          ) : null}
        </div>

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-4 pb-28 sm:px-6 lg:px-8 lg:pb-8"
        >
          {children}
        </main>
      </div>

      {/* Mobile floating bottom nav */}
      <nav
        className="fixed inset-x-3 bottom-4 z-40 flex h-[4.25rem] items-center justify-between gap-1 rounded-full bg-emerald-950 px-2 shadow-[0_16px_40px_-12px_rgba(6,78,59,0.55)] lg:hidden"
        aria-label="Primary"
      >
        {BOTTOM_NAV.map((item) => {
          const active = activePanel === item.id;
          const badge = item.badgeKey ? badges[item.badgeKey] : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPanelChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 transition ${
                active
                  ? "bg-lime-300 text-emerald-950 shadow-md shadow-lime-300/30"
                  : "text-white/75 hover:text-white"
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {active ? (
                <span className="truncate text-[10px] font-bold uppercase tracking-[0.08em]">
                  {item.short}
                </span>
              ) : (
                <span className="sr-only">{item.label}</span>
              )}
              {!active && badge > 0 ? (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-emerald-950" />
              ) : null}
            </button>
          );
        })}
      </nav>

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
            aria-labelledby="admin-search-title"
            className="relative z-10 flex max-h-[min(85dvh,32rem)] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[28rem] sm:w-[22rem] sm:rounded-2xl"
          >
            <div className="mx-auto mb-3 mt-3 h-1 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              <h2 id="admin-search-title" className="text-base font-semibold text-slate-900">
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
              <label className="sr-only" htmlFor="admin-search-input">
                Search members and donations
              </label>
              <input
                ref={searchInputRef}
                id="admin-search-input"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                placeholder="Search members, emails, donations…"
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
                    Type a name, email, amount, or status.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
