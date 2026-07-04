"use client";

import { HOPE_BANNER_IMAGE } from "@/lib/home-images";
import { useTranslation } from "@/components/language-provider";
import { SectionTitle } from "@/components/section-title";

export function HopeBannerSection() {
  const t = useTranslation();

  return (
    <section
      aria-label={t.hopeBanner.ariaLabel}
      className="relative w-full max-w-full overflow-hidden bg-emerald-900"
    >
      <div className="grid w-full md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:min-h-[360px] lg:min-h-[400px]">
        <div className="relative min-h-[240px] sm:min-h-[300px] md:min-h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HOPE_BANNER_IMAGE.src}
            alt={HOPE_BANNER_IMAGE.alt}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-emerald-900/55 mix-blend-multiply" aria-hidden />
          <div
            className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-emerald-900/50 to-emerald-900"
            aria-hidden
          />
        </div>

        <div className="flex items-center justify-center bg-emerald-900 px-6 py-12 sm:px-10 md:py-14 lg:px-16 lg:py-16">
          <div className="w-full max-w-xl text-center">
            <SectionTitle className="whitespace-pre-line text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">
              {t.hopeBanner.title}
            </SectionTitle>

            <blockquote className="relative mx-auto mt-8 max-w-md px-6 sm:mt-10 sm:px-8">
              <span
                className="pointer-events-none absolute -left-1 -top-3 font-[family-name:var(--font-display)] text-5xl leading-none text-emerald-400 sm:-left-2 sm:-top-4 sm:text-6xl"
                aria-hidden
              >
                &ldquo;
              </span>
              <p className="font-[family-name:var(--font-display)] text-base italic leading-relaxed text-emerald-50 sm:text-lg sm:leading-8">
                {t.hopeBanner.quote}
              </p>
              <span
                className="pointer-events-none absolute -bottom-6 right-0 font-[family-name:var(--font-display)] text-5xl leading-none text-emerald-400 sm:-bottom-7 sm:text-6xl"
                aria-hidden
              >
                &rdquo;
              </span>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
