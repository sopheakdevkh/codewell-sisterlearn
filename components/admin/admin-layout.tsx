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
  IconLogout,
  IconMenu,
  IconPlus,
  IconPost,
  IconRefresh,
  IconSearch,
  IconSiteAbout,
  IconSiteActivity,
  IconSiteCauses,
  IconSiteCheer,
  IconSiteDonors,
  IconSiteFooter,
  IconSiteHero,
  IconSiteHope,
  IconSiteOurTeam,
  IconTable,
  IconUsers,
} from "@/components/admin/admin-icons";
import type { AdminPanel } from "@/components/admin/admin-sidebar";
import { FlashBanner } from "@/components/flash-banner";
import type { AdminSearchResult } from "@/lib/admin-search";
import { SITE_CONTENT_SECTIONS, type SiteContentSectionId } from "@/lib/site-content";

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
    id: "communityPosts",
    label: "Posts",
    icon: <IconPost className="h-[18px] w-[18px]" />,
  },
  {
    id: "memberMessaging",
    label: "Messages",
    icon: <IconBell className="h-[18px] w-[18px]" />,
  },
];

const SITE_CONTENT_ICONS: Record<SiteContentSectionId, ReactNode> = {
  hero: <IconSiteHero className="h-[18px] w-[18px]" />,
  causes: <IconSiteCauses className="h-[18px] w-[18px]" />,
  aboutUs: <IconSiteAbout className="h-[18px] w-[18px]" />,
  donors: <IconSiteDonors className="h-[18px] w-[18px]" />,
  hopeBanner: <IconSiteHope className="h-[18px] w-[18px]" />,
  ourTeam: <IconSiteOurTeam className="h-[18px] w-[18px]" />,
  cheerWall: <IconSiteCheer className="h-[18px] w-[18px]" />,
  communityPosts: <IconPost className="h-[18px] w-[18px]" />,
  activity: <IconSiteActivity className="h-[18px] w-[18px]" />,
  footer: <IconSiteFooter className="h-[18px] w-[18px]" />,
};

const WEBSITE_ITEMS: NavItem[] = SITE_CONTENT_SECTIONS.map((section) => ({
  id: section.panel,
  label: section.label,
  icon: SITE_CONTENT_ICONS[section.id],
}));

const TEAM_ITEMS: NavItem[] = [
  {
    id: "teamManagement",
    label: "Members",
    icon: <IconUsers className="h-[18px] w-[18px]" />,
  },
];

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
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const badges = {
    pendingDonations: pendingDonationCount,
    pendingMembers: pendingMemberCount,
  };

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePanel]);

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyBackground = document.body.style.backgroundColor;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.backgroundColor = "#f4f6f8";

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

    const onPointerDown = (event: MouseEvent) => {
      if (!searchWrapRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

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
          <p className="text-[11px] font-medium text-emerald-200">Admin Console</p>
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
            Reports
          </p>
          <nav className="space-y-1">
            {REPORT_ITEMS.map((item) => (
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

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
            Website
          </p>
          <nav className="space-y-1">
            {WEBSITE_ITEMS.map((item) => (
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

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300/90">
            Team
          </p>
          <nav className="space-y-1">
            {TEAM_ITEMS.map((item) => (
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
    <div className="flex h-full min-h-0 w-full overflow-hidden bg-[#f4f6f8]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/10 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[260px] shrink-0 flex-col overflow-hidden border-r border-emerald-900/50 bg-gradient-to-b from-emerald-800 to-emerald-900 px-4 py-5 shadow-xl transition-transform duration-300 lg:static lg:z-auto lg:h-full lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {sidebarInner}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-30 shrink-0 border-b border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <button
                type="button"
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <IconMenu />
              </button>
              <div className="min-w-0">
                <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-slate-900 sm:text-3xl">
                  Hello, {adminName}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Here is your donation overview and member activity.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div ref={searchWrapRef} className="relative">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700"
                  aria-label="Search"
                  aria-expanded={searchOpen}
                  onClick={() => setSearchOpen((open) => !open)}
                >
                  <IconSearch className="h-[18px] w-[18px]" />
                </button>

                {searchOpen ? (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[min(92vw,22rem)] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/60">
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
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <div className="mt-2 max-h-64 overflow-y-auto">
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
                                  <p className="text-sm font-semibold text-slate-900">
                                    {result.title}
                                  </p>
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
                ) : null}
              </div>

              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700"
                aria-label="Notifications"
                onClick={() => onPanelChange("pendingDonations")}
              >
                <IconBell className="h-[18px] w-[18px]" />
                {pendingDonationCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {pendingDonationCount}
                  </span>
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-gradient-to-br from-emerald-500 to-emerald-600 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition hover:ring-2 hover:ring-emerald-200"
                aria-label="My profile"
              >
                {adminProfileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={adminProfileImage}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  adminName.slice(0, 1).toUpperCase()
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
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain bg-[#f4f6f8] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
