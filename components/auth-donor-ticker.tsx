"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/components/language-provider";

type Donor = { id: number; name: string };

/**
 * News-style lower-third crawl: fixed bottom bar with scrolling donor names.
 */
export function AuthDonorTicker() {
  const t = useTranslation();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const res = await fetch("/api/donors");
        if (!res.ok) return;
        const data = (await res.json()) as { donors?: Donor[] };
        if (!cancelled && Array.isArray(data.donors)) {
          setDonors(data.donors.filter((d) => d.name?.trim()));
        }
      } catch {
        /* keep empty fallback */
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const names =
    donors.length > 0
      ? donors.map((d) => d.name.trim())
      : loaded
        ? [t.auth.ticker.empty]
        : [t.auth.ticker.loading];

  const crawl = names.join("  ·  ");
  /* Duplicate for seamless CSS marquee loop */
  const loopText = `${crawl}  ·  ${crawl}  ·  `;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30"
      role="status"
      aria-live="polite"
      aria-label={t.auth.ticker.ariaLabel}
    >
      <div className="flex w-full items-stretch shadow-[0_-8px_32px_rgba(0,0,0,0.35)]">
        {/* Left news badge */}
        <div className="flex shrink-0 flex-col">
          <div className="flex h-8 items-center bg-emerald-950 px-3 sm:h-9 sm:px-4">
            <span className="font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.14em] text-white sm:text-xs">
              WMAD
            </span>
          </div>
          <div className="flex h-7 items-center justify-center bg-emerald-600 px-3 sm:h-8 sm:px-4">
            <span className="text-[10px] font-bold tracking-[0.18em] text-white sm:text-[11px]">
              {t.auth.ticker.badge}
            </span>
          </div>
        </div>

        {/* Two-tier crawl */}
        <div className="min-w-0 flex-1">
          <div className="flex h-8 items-center gap-2 bg-emerald-900/95 px-3 sm:h-9 sm:px-4">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-emerald-100 sm:text-xs">
              {t.auth.ticker.headline}
            </span>
          </div>
          <div className="relative h-7 overflow-hidden bg-white sm:h-8">
            <div className="auth-donor-marquee absolute inset-y-0 left-0 flex items-center whitespace-nowrap">
              <span className="px-3 text-[12px] font-medium tracking-wide text-slate-800 sm:text-[13px]">
                {loopText}
              </span>
              <span
                className="px-3 text-[12px] font-medium tracking-wide text-slate-800 sm:text-[13px]"
                aria-hidden
              >
                {loopText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
