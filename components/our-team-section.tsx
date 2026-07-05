"use client";

import { useLanguage } from "@/components/language-provider";
import { useSiteContent } from "@/components/site-content-provider";
import { SectionTitle } from "@/components/section-title";
import { TEAM_ACCENT_STYLES, type TeamMemberItem } from "@/lib/team-members";

type OurTeamSectionProps = {
  members: TeamMemberItem[];
};

export function OurTeamSection({ members }: OurTeamSectionProps) {
  const { locale } = useLanguage();
  const { content } = useSiteContent();
  const { ourTeam } = content;

  return (
    <section
      id="our-team"
      className="scroll-mt-24 w-full max-w-full overflow-x-hidden border-t border-neutral-100 bg-white px-4 py-16 md:px-6 md:py-20"
    >
      <div className="mx-auto w-full min-w-0 max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
            {ourTeam.eyebrow}
          </p>
          <SectionTitle className="mt-3 text-3xl text-neutral-900 md:text-4xl">
            {ourTeam.title}
          </SectionTitle>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-600">{ourTeam.description}</p>
        </div>

        {members.length === 0 ? (
          <p className="mt-12 text-center text-sm text-neutral-500">{ourTeam.empty}</p>
        ) : (
          <ul className="mt-12 grid min-w-0 gap-8 sm:gap-10 md:grid-cols-2 md:gap-x-10 md:gap-y-12">
            {members.map((member) => {
              const accent = TEAM_ACCENT_STYLES[member.accent];
              const name = locale === "km" ? member.nameKm : member.nameEn;
              const role = locale === "km" ? member.roleKm : member.roleEn;
              const headline = locale === "km" ? member.headlineKm : member.headlineEn;
              const badge = locale === "km" ? member.badgeKm : member.badgeEn;
              const status = locale === "km" ? member.statusKm : member.statusEn;

              return (
                <li
                  key={member.id}
                  className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left md:gap-6"
                >
                  <div className="relative shrink-0">
                    <div
                      className={`h-24 w-24 overflow-hidden rounded-full ring-4 sm:h-28 sm:w-28 md:h-32 md:w-32 ${accent.ring}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={member.imageSrc}
                        alt={member.imageAlt || name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {status ? (
                      <span
                        className={`absolute -bottom-1 left-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm ${accent.status}`}
                      >
                        {status}
                      </span>
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1 sm:text-left">
                    {badge ? (
                      <span className="inline-flex max-w-full rounded-full bg-neutral-900 px-3 py-1 text-[11px] font-semibold text-white">
                        {badge}
                      </span>
                    ) : null}
                    {headline ? (
                      <p className="mt-3 text-sm font-bold leading-snug text-neutral-900 sm:text-base md:text-lg">
                        {headline}
                      </p>
                    ) : null}
                    <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-neutral-900 sm:text-xl md:text-2xl">
                      {name}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                      {role}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
