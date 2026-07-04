"use client";

import type { ElementType, ReactNode } from "react";
import { useLanguage } from "@/components/language-provider";
import type { Locale } from "@/lib/i18n";

export function sectionTitleClass(locale: Locale, className?: string) {
  const fontClass =
    locale === "km"
      ? "font-[family-name:var(--font-khmer)] font-bold normal-case tracking-normal"
      : "font-[family-name:var(--font-section-title)] font-normal uppercase tracking-wide";

  return [fontClass, className].filter(Boolean).join(" ");
}

type SectionTitleProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
};

export function SectionTitle({ as: Tag = "h2", children, className }: SectionTitleProps) {
  const { locale } = useLanguage();

  return <Tag className={sectionTitleClass(locale, className)}>{children}</Tag>;
}
