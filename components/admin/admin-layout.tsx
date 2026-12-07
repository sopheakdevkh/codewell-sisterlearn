"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/logout-button";
import { useLanguage } from "@/components/language-provider";
import {
  IconBell,
  IconBook,
  IconChart,
  IconHome,
  IconPlus,
  IconSearch,
  IconUser,
  IconUsers,
  IconVideo,
} from "@/components/admin/admin-icons";
import type { AdminPanel } from "@/components/admin/admin-sidebar";
import { FlashBanner } from "@/components/flash-banner";
import type { AdminSearchResult } from "@/lib/admin-search";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";

const CANVAS = "var(--color-canvas)";

type NavItem = {
  id: AdminPanel;
  label: string;
  icon: ReactNode;
  badgeKey?: "manualRequests" | "pendingStudents";
};

type AdminLayoutProps = {
  adminName: string;
  adminProfileImage: string | null;
  activePanel: AdminPanel;
  onPanelChange: (panel: AdminPanel) => void;
  onCreateLessonShortcut: () => void;
  manualRequestCount: number;
  pendingStudentCount: number;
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
        className="absolute -bottom-6 -left-8 h-52 w-[120%] text-brand-500/50"
        fill="currentColor"
      >
        <path d="M40 180c20-70 70-110 140-130-10 55-40 95-90 130H40z" />
        <path d="M90 180c15-45 45-75 95-95-5 40-25 70-65 95H90z" className="opacity-70" />
        <path d="M20 120c35-20 55-10 70 25-30 5-55 15-70 35V120z" className="opacity-50" />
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
          ? "rounded-full bg-gold-300 text-brand-950 shadow-md shadow-gold-300/25"
          : "rounded-full text-white/75 hover:bg-white/10 hover:text-white"
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className={`shrink-0 ${active ? "text-brand-950" : "text-white/70"}`}>
          {item.icon}
        </span>
        <span className={`truncate ${active ? "font-semibold text-brand-950" : ""}`}>
          {item.label}
        </span>
      </span>
      {badge > 0 ? (
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            active ? "bg-brand-950/15 text-brand-950" : "bg-amber-300 text-amber-950"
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
  badges: { manualRequests: number; pendingStudents: number };
  onSelect: (id: AdminPanel) => void;
}) {
  return (
    <div>
      <p className="mb-1 px-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-200/70">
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
  onCreateLessonShortcut,
  manualRequestCount,
  pendingStudentCount,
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
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerSearchFocused, setHeaderSearchFocused] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerSearchRef = useRef<HTMLInputElement>(null);

  const MENU_ITEMS: NavItem[] = [
    { id: "overview", label: t.admin.nav.overview, icon: <IconHome className="h-[18px] w-[18px]" /> },
    { id: "lessons", label: t.admin.nav.lessons, icon: <IconVideo className="h-[18px] w-[18px]" /> },
    { id: "subjects", label: t.admin.nav.subjects, icon: <IconBook className="h-[18px] w-[18px]" /> },
    {
      id: "studentProgress",
      label: t.admin.nav.progress,
      icon: <IconChart className="h-[18px] w-[18px]" />,
      badgeKey: "manualRequests",
    },
  ];

  const MANAGEMENT_ITEMS: NavItem[] = [
    {
      id: "memberManagement",
      label: t.admin.nav.students,
      icon: <IconUsers className="h-[18px] w-[18px]" />,
      badgeKey: "pendingStudents",
    },
    {
      id: "memberMessaging",
      label: t.admin.nav.messages,
      icon: <IconBell className="h-[18px] w-[18px]" />,
    },
    { id: "profile", label: t.admin.nav.profile, icon: <IconUser className="h-[18px] w-[18px]" /> },
  ];

  const PANEL_TITLES: Record<AdminPanel, string> = {
    overview: t.admin.nav.overview,
    lessons: t.admin.nav.lessons,
    subjects: t.admin.nav.subjects,
    studentProgress: t.admin.nav.progress,
    memberManagement: t.admin.nav.students,
    memberMessaging: t.admin.nav.messages,
    profile: t.admin.nav.profile,
  };

  const badges = {
    manualRequests: manualRequestCount,
    pendingStudents: pendingStudentCount,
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
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const selectPanel = (id: AdminPanel) => {
    onPanelChange(id);
    setMobileOpen(false);
  };

  const sidebarInner = (
    <div className="relative z-10 flex h-full min-h-0 flex-1 flex-col">
      <Link
        href="/admin"
        className="flex shrink-0 items-center gap-3 px-4 py-1 transition hover:opacity-90"
        onClick={() => setMobileOpen(false)}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
          <Image src="/sisterlearn-logo.png" alt="SisterLearn" width={28} height={28} className="h-7 w-7 object-contain" />
        </div>
        <div>
          <p className="font-[family-name:var(--font-display)] text-base font-bold leading-tight text-white">
            {t.brand.name}
          </p>
          <p className="text-[11px] font-medium text-brand-200/90">{t.brand.adminConsole}</p>
        </div>
      </Link>

      <div className="mt-8 min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-color:rgb(5_150_105/0.45)_transparent] [scrollbar-width:thin]">
        <div className="space-y-5 pb-8">
          <NavSection
            title="Video Learning"
            items={MENU_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={selectPanel}
          />
          <NavSection
            title="Administration"
            items={MANAGEMENT_ITEMS}
            activePanel={activePanel}
            badges={badges}
            onSelect={selectPanel}
          />
        </div>
      </div>

      <div className="relative z-10 mt-auto shrink-0 space-y-2.5 px-4 pb-3 pt-3">
        <LogoutButton />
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
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[250px] shrink-0 flex-col overflow-visible bg-brand-900 py-6 pl-0 pr-0 shadow-2xl shadow-brand-950/30 transition-transform duration-300 lg:static lg:z-auto lg:my-3 lg:ml-3 lg:h-[calc(100%-1.5rem)] lg:translate-x-0 lg:rounded-l-2xl lg:rounded-r-[1.75rem] lg:shadow-xl ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <SidebarDecor />
        {sidebarInner}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile app-bar */}
        <header className="relative z-30 shrink-0 lg:hidden">
          <div className="bg-gradient-to-b from-brand-900 to-brandblue-800 px-4 pb-6 pt-[max(env(safe-area-inset-top),0.75rem)]">
            <div className="flex items-center gap-2.5">
              <Link
                href="/admin"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-0.5 shadow-md shadow-black/20 ring-1 ring-white/40"
              >
                <Image src="/sisterlearn-logo.png" alt="SisterLearn" width={44} height={44} priority className="h-11 w-11 object-contain" />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-bold leading-tight text-white">Hello, {firstName}</p>
                <p className="truncate text-[11px] text-brand-200/80">{t.brand.adminConsole}</p>
              </div>

              <button
                type="button"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm"
                aria-label="Manual completion requests"
                onClick={() => onPanelChange("studentProgress")}
              >
                <IconBell className="h-5 w-5" />
                {manualRequestCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-amber-950 ring-2 ring-brand-900">
                    {manualRequestCount > 9 ? "9+" : manualRequestCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-950 text-white ring-2 ring-white/20"
                aria-label="My profile"
              >
                {adminProfileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminProfileImage} alt="" className="h-full w-full rounded-full object-cover" />
                ) : (
                  <IconUser className="h-5 w-5" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="mt-3 flex h-11 w-full items-center gap-3 rounded-xl bg-white/10 px-4 text-left ring-1 ring-white/10 backdrop-blur-sm"
            >
              <IconSearch className="h-4 w-4 shrink-0 text-white/60" />
              <span className="min-w-0 flex-1 truncate text-sm text-white/50">
                Search lessons, subjects, students…
              </span>
            </button>
          </div>

          <svg className="block h-5 w-full text-[#eef1f6]" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden>
            <path fill="currentColor" d="M0 8 C100 20 300 0 400 12 L400 20 L0 20 Z" />
          </svg>
        </header>

        {/* Desktop header */}
        <header className="z-30 hidden shrink-0 px-3 py-4 sm:px-6 lg:block lg:px-8 lg:py-5">
          <div className="flex items-center gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(16rem,28rem)_auto] lg:items-center lg:gap-6">
            <div className="min-w-0">
              <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-bold text-slate-800 sm:text-2xl">
                SisterLearn Studio
              </h1>
              <p className="mt-0.5 truncate text-sm text-slate-500">
                Hello, {firstName} · {t.brand.tagline}
              </p>
            </div>

            <div className="relative w-full">
              <div className="flex h-12 items-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-slate-200/70">
                <label className="sr-only" htmlFor="admin-header-search">
                  Search lessons and students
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
                  placeholder="Search lessons, subjects, students…"
                  className="h-full min-w-0 flex-1 bg-transparent px-5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  className="mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700"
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
                              className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-50"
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
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-200/80 transition hover:text-brand-700"
                aria-label="Student manual completion requests"
                onClick={() => onPanelChange("studentProgress")}
              >
                <IconBell className="h-[18px] w-[18px]" />
                {manualRequestCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#eef1f6]">
                    {manualRequestCount > 99 ? "99+" : manualRequestCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={onCreateLessonShortcut}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-xs font-semibold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
              >
                <IconPlus className="h-4 w-4" />
                New Lesson
              </button>

              <button
                type="button"
                onClick={() => onPanelChange("profile")}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-brand-950 text-white shadow-md shadow-brand-950/30 ring-2 ring-white transition hover:ring-brand-200"
                aria-label="My profile"
              >
                {adminProfileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminProfileImage} alt="" className="h-full w-full object-cover" />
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
                <FlashBanner variant="success" onDismiss={onDismissActionMessage} className="rounded-2xl px-4 py-2.5">
                  {actionMessage}
                </FlashBanner>
              ) : null}
              {actionError && onDismissActionError ? (
                <FlashBanner variant="error" onDismiss={onDismissActionError} className="rounded-2xl px-4 py-2.5">
                  {actionError}
                </FlashBanner>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 lg:hidden">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-slate-900">
            {PANEL_TITLES[activePanel]}
          </h2>
          <button
            type="button"
            onClick={onCreateLessonShortcut}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-bold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700"
          >
            <IconPlus className="h-3.5 w-3.5" />
            New Lesson
          </button>
        </div>

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-4 pb-24 sm:px-6 lg:px-8 lg:pb-8"
        >
          {children}
        </main>
      </div>

      <MobileBottomNav
        hidden={mobileOpen}
        items={[
          { id: "overview", label: t.admin.nav.overview, shortLabel: t.admin.tabs.overview, icon: <IconHome className="h-5 w-5" /> },
          { id: "lessons", label: t.admin.nav.lessons, shortLabel: t.admin.tabs.lessons, icon: <IconVideo className="h-5 w-5" /> },
          { id: "subjects", label: t.admin.nav.subjects, shortLabel: t.admin.tabs.subjects, icon: <IconBook className="h-5 w-5" /> },
          {
            id: "studentProgress",
            label: t.admin.nav.progress, shortLabel: t.admin.tabs.progress,
            icon: <IconChart className="h-5 w-5" />,
            badge: manualRequestCount,
          },
          {
            id: "memberManagement",
            label: t.admin.nav.students, shortLabel: t.admin.tabs.students,
            icon: <IconUsers className="h-5 w-5" />,
            badge: pendingStudentCount,
          },
        ]}
        activeId={
          activePanel === "memberMessaging" || activePanel === "profile"
            ? "memberManagement"
            : activePanel
        }
        onSelect={(id) => {
          onPanelChange(id);
          setMobileOpen(false);
          setSearchOpen(false);
          setHeaderSearchFocused(false);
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
            <div className="px-4 pb-4 pt-3">
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                placeholder="Search lessons, subjects, students…"
                className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              <div className="mt-3 max-h-64 min-h-0 overflow-y-auto">
                {searchQuery.trim() ? (
                  searchResults.length > 0 ? (
                    <ul className="space-y-1">
                      {searchResults.map((result) => (
                        <li key={result.key}>
                          <button
                            type="button"
                            className="w-full rounded-xl px-3 py-2.5 text-left transition hover:bg-brand-50"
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
                    Type a lesson title, subject, chapter, or student name.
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
