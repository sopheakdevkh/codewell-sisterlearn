"use client";

import { createContext, useContext, useMemo } from "react";
import { useLanguage } from "@/components/language-provider";
import type { SiteContentByLocale, SiteContentData } from "@/lib/site-content";
import { buildDefaultSiteContentByLocale } from "@/lib/site-content";

type SiteContentContextValue = {
  content: SiteContentData;
  allContent: SiteContentByLocale;
};

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({
  initialContent,
  children,
}: {
  initialContent: SiteContentByLocale;
  children: React.ReactNode;
}) {
  const { locale } = useLanguage();

  const value = useMemo(
    () => ({
      content: initialContent[locale] ?? initialContent.en,
      allContent: initialContent,
    }),
    [initialContent, locale],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    const defaults = buildDefaultSiteContentByLocale();
    return {
      content: defaults.en,
      allContent: defaults,
    };
  }
  return ctx;
}
