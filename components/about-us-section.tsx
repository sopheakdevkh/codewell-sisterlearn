"use client";

import { useTranslation } from "@/components/language-provider";
import { useSiteContent } from "@/components/site-content-provider";
import { SectionTitle } from "@/components/section-title";
import { homeCardMediaClass } from "@/lib/home-card-styles";

export type AboutUsStats = {
  donationCount: number;
  donorCount: number;
  memberCount: number;
};

function formatStat(value: number): string {
  return value > 0 ? `${value.toLocaleString()}+` : "0";
}

function DonationIcon() {
  return (
    <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="16" cy="14" r="1.25" fill="currentColor" />
    </svg>
  );
}

function HandsIcon() {
  return (
    <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 11V8.5a1.5 1.5 0 0 1 3 0V11M11 11V7a1.5 1.5 0 0 1 3 0v6M14 13V9.5a1.5 1.5 0 0 1 3 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-2.5a1.5 1.5 0 0 1 3 0V13"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20.5s-7-4.35-7-9.25A4.25 4.25 0 0 1 12 7.5a4.25 4.25 0 0 1 7 3.75c0 4.9-7 9.25-7 9.25Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STAT_ICONS = [DonationIcon, HandsIcon, HeartIcon] as const;

type AboutUsSectionProps = {
  stats: AboutUsStats;
};

export function AboutUsSection({ stats }: AboutUsSectionProps) {
  const t = useTranslation();
  const { content } = useSiteContent();
  const { aboutUs } = content;

  const statValues = [
    formatStat(stats.donationCount),
    formatStat(stats.donorCount),
    formatStat(stats.memberCount),
  ];

  return (
    <section
      id="about"
      className="scroll-mt-24 w-full max-w-full overflow-x-hidden border-t border-neutral-100 bg-white px-4 py-16 md:px-6 md:py-20"
    >
      <div className="mx-auto grid w-full min-w-0 max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div
          className={`relative aspect-[4/5] w-full shadow-sm sm:aspect-[5/6] md:aspect-auto md:min-h-[480px] lg:min-h-[520px] ${homeCardMediaClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={aboutUs.imageSrc}
            alt={aboutUs.imageAlt}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </div>

        <div className="flex flex-col justify-center md:py-4 lg:py-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-500">
            {aboutUs.eyebrow}
          </p>
          <SectionTitle className="mt-3 text-3xl leading-tight text-slate-900 md:text-4xl lg:text-[2.75rem]">
            {aboutUs.title}
          </SectionTitle>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
            {aboutUs.subtitle}
          </p>
          <p className="mt-6 text-sm leading-7 text-neutral-600 md:text-[15px]">
            {aboutUs.paragraph1}
          </p>
          <p className="mt-4 text-sm leading-7 text-neutral-600 md:text-[15px]">
            {aboutUs.paragraph2}
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-neutral-100 pt-8 sm:gap-6">
            {t.aboutUs.stats.map((stat, index) => {
              const Icon = STAT_ICONS[index];
              return (
                <div key={stat.label} className="min-w-0 text-center sm:text-left">
                  <span className="inline-flex text-emerald-500">
                    <Icon />
                  </span>
                  <p className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-slate-900 sm:text-3xl">
                    {statValues[index]}
                  </p>
                  <p className="mt-1 text-xs font-medium text-neutral-500 sm:text-sm">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
