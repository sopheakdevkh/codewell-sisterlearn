"use client";

import { useLanguage } from "@/components/language-provider";

type LanguageSwitcherProps = {
  variant?: "dark" | "light";
  className?: string;
};

export function LanguageSwitcher({ variant = "light", className = "" }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();

  const shellClass =
    variant === "dark"
      ? "border-white/20 bg-white/10 text-white"
      : "border-slate-200 bg-slate-100/90 text-slate-700";

  const activeClass =
    variant === "dark"
      ? "bg-gold-300 text-brand-950 shadow-sm"
      : "bg-white text-brand-800 shadow-sm";

  const inactiveClass =
    variant === "dark"
      ? "text-white/80 hover:text-white"
      : "text-slate-500 hover:text-slate-800";

  return (
    <div
      className={`inline-flex items-center rounded-full border p-0.5 text-xs font-semibold ${shellClass} ${className}`.trim()}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2.5 py-1 transition ${locale === "en" ? activeClass : inactiveClass}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("km")}
        className={`rounded-full px-2.5 py-1 transition ${locale === "km" ? activeClass : inactiveClass}`}
      >
        ខ្មែរ
      </button>
    </div>
  );
}

