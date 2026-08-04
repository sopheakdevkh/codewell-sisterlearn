"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/components/language-provider";

type Donor = {
  id: number;
  name: string;
  profileImage: string | null;
};

/** Same avatar treatment as admin member list. */
function DonorAvatar({
  name,
  profileImage,
}: {
  name: string;
  profileImage: string | null;
}) {
  const initial = name.trim().slice(0, 1).toUpperCase() || "?";

  if (profileImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profileImage}
        alt=""
        className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover ring-2 ring-white"
      />
    );
  }

  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 text-xs font-bold text-emerald-800 ring-2 ring-white">
      {initial}
    </span>
  );
}

function DonorChip({ name, profileImage }: { name: string; profileImage: string | null }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <DonorAvatar name={name} profileImage={profileImage} />
      <span className="text-[12px] font-medium tracking-wide text-slate-800 sm:text-[13px]">
        {name}
      </span>
    </span>
  );
}

/**
 * News-style lower-third crawl: fixed bottom bar with scrolling donor names + photos.
 */
export function AuthDonorTicker() {
  const t = useTranslation();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const res = await fetch("/api/donors", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { donors?: Donor[] };
        if (!cancelled && Array.isArray(data.donors)) {
          setDonors(
            data.donors
              .filter((d) => d.name?.trim())
              .map((d) => ({
                id: d.id,
                name: d.name.trim(),
                profileImage:
                  typeof d.profileImage === "string" && d.profileImage.trim()
                    ? d.profileImage.trim()
                    : null,
              })),
          );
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

  const items: Array<{ key: string; name: string; profileImage: string | null }> =
    donors.length > 0
      ? donors.map((d) => ({
          key: String(d.id),
          name: d.name,
          profileImage: d.profileImage,
        }))
      : [
          {
            key: "fallback",
            name: loaded ? t.auth.ticker.empty : t.auth.ticker.loading,
            profileImage: null,
          },
        ];

  const withPhotos = items.filter((item) => item.profileImage);

  const renderTrack = (prefix: string, hidden?: boolean) => (
    <div
      className="flex items-center gap-5 px-3 sm:gap-6"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, index) => (
        <span
          key={`${prefix}-${item.key}-${index}`}
          className="inline-flex items-center gap-5 sm:gap-6"
        >
          <DonorChip name={item.name} profileImage={item.profileImage} />
          <span className="text-slate-300" aria-hidden>
            ·
          </span>
        </span>
      ))}
    </div>
  );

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
          <div className="flex h-9 items-center bg-emerald-950 px-3 sm:h-10 sm:px-4">
            <span className="font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.14em] text-white sm:text-xs">
              WMAD
            </span>
          </div>
          <div className="flex h-10 items-center justify-center bg-emerald-600 px-3 sm:h-11 sm:px-4">
            <span className="text-[10px] font-bold tracking-[0.18em] text-white sm:text-[11px]">
              {t.auth.ticker.badge}
            </span>
          </div>
        </div>

        {/* Two-tier crawl */}
        <div className="min-w-0 flex-1">
          <div className="flex h-9 items-center gap-2 overflow-hidden bg-emerald-900/95 px-3 sm:h-10 sm:px-4">
            {withPhotos.length > 0 ? (
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex shrink-0 -space-x-2">
                  {withPhotos.slice(0, 5).map((item) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={`top-${item.key}`}
                      src={item.profileImage!}
                      alt=""
                      className="h-6 w-6 rounded-full border border-emerald-700 object-cover ring-1 ring-emerald-950 sm:h-7 sm:w-7"
                    />
                  ))}
                </div>
                <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-emerald-100 sm:text-xs">
                  {t.auth.ticker.headline}
                </span>
              </div>
            ) : (
              <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-emerald-100 sm:text-xs">
                {t.auth.ticker.headline}
              </span>
            )}
          </div>
          <div className="relative h-10 overflow-hidden bg-white sm:h-11">
            <div className="auth-donor-marquee absolute inset-y-0 left-0 flex items-center">
              {renderTrack("a")}
              {renderTrack("b", true)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
