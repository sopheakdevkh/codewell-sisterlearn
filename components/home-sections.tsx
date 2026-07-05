"use client";

import Link from "next/link";
import { AboutUsSection, type AboutUsStats } from "@/components/about-us-section";
import { DonorShowcaseSlider } from "@/components/donor-showcase-slider";
import { HopeBannerSection } from "@/components/hope-banner-section";
import { OurTeamSection } from "@/components/our-team-section";
import { HomeCommunityPostsSection } from "@/components/home-community-posts-section";
import { SectionTitle } from "@/components/section-title";
import { useTranslation } from "@/components/language-provider";
import { useSiteContent } from "@/components/site-content-provider";
import type { CommunityPostItem } from "@/components/community-posts-types";
import type { TeamMemberItem } from "@/lib/team-members";
import type { WarmWishItem } from "@/components/warm-wishes-grid";
import { WarmWishesSlider } from "@/components/warm-wishes-slider";
import { homeCardClass, homeCardIconWrapClass, homeCardMediaClass } from "@/lib/home-card-styles";

const CAUSE_ICONS = [
  "https://png.pngtree.com/png-clipart/20250801/original/pngtree-hands-holding-floating-hearts-vector-png-image_21457648.png",
  "https://cdn-icons-png.flaticon.com/512/5455/5455944.png",
  "https://cdn.sanity.io/images/g3jm82pm/production/8d7f85c20a75235e618b35f982f05f343f022363-550x550.png?w=1200&q=75&fit=clip&auto=format",
] as const;

type DonorMember = {
  id: number;
  name: string;
  major: string | null;
  profileImage: string | null;
};

type HomeSectionsProps = {
  aboutStats: AboutUsStats;
  donorMembers: DonorMember[];
  warmWishes: WarmWishItem[];
  communityPosts: CommunityPostItem[];
  teamMembers: TeamMemberItem[];
};

export function HomeSections({ aboutStats, donorMembers, warmWishes, communityPosts, teamMembers }: HomeSectionsProps) {
  const t = useTranslation();
  const { content } = useSiteContent();

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden">
      <section id="causes" className="scroll-mt-24 w-full max-w-full overflow-x-hidden bg-white px-4 py-16 md:px-6 md:py-20">
        <div className="mx-auto w-full min-w-0 max-w-6xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-500">
            {content.causes.eyebrow}
          </p>
          <SectionTitle className="mt-3 text-3xl text-slate-900 md:text-5xl">
            {content.causes.title}
          </SectionTitle>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-500">{content.causes.description}</p>

          <div className="mt-12 grid min-w-0 gap-6 md:grid-cols-3">
            {content.causes.cards.map((card, index) => (
              <article
                key={card.title}
                className={`${homeCardClass} p-8 text-center`}
              >
                <span className={`mx-auto h-12 w-12 p-2 transition duration-300 group-hover:scale-110 group-hover:bg-emerald-200 ${homeCardIconWrapClass}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={CAUSE_ICONS[index]}
                    alt=""
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-110"
                  />
                </span>
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{card.body}</p>
                <Link
                  href="/register"
                  className="mt-4 inline-flex items-center text-sm font-semibold text-emerald-500 transition duration-300 hover:gap-2 hover:text-emerald-600"
                >
                  {t.causes.readMore} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AboutUsSection stats={aboutStats} />

      <section
        id="donors"
        className="scroll-mt-24 w-full max-w-full overflow-x-hidden border-t border-neutral-100 bg-gradient-to-b from-neutral-50 to-white px-4 py-16 md:px-6 md:py-20"
      >
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              {content.donors.eyebrow}
            </p>
            <SectionTitle className="mt-3 text-3xl text-neutral-900 md:text-4xl">
              {content.donors.title}
            </SectionTitle>
            <p className="mx-auto mt-3 max-w-2xl text-neutral-600">{content.donors.description}</p>
          </div>

          {donorMembers.length === 0 ? (
            <p className="mt-12 text-center text-sm text-neutral-500">
              {content.donors.empty}{" "}
              <Link href="/register" className="font-semibold text-emerald-700 underline">
                {content.donors.registerLink}
              </Link>
              .
            </p>
          ) : (
            <div className="mt-12">
              <DonorShowcaseSlider donors={donorMembers} />
            </div>
          )}
        </div>
      </section>

      <HopeBannerSection />

      <OurTeamSection members={teamMembers} />

      <section
        id="cheer-wall"
        className="scroll-mt-24 w-full max-w-full overflow-x-hidden border-t border-emerald-100/80 bg-gradient-to-b from-emerald-50/40 via-white to-white px-4 py-16 md:px-6 md:py-20"
      >
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              {content.cheerWall.eyebrow}
            </p>
            <SectionTitle className="mt-3 text-3xl text-neutral-900 md:text-4xl">
              {content.cheerWall.title}
            </SectionTitle>
            <p className="mx-auto mt-3 max-w-2xl text-neutral-600">{content.cheerWall.description}</p>
          </div>

          <div className="mt-12 w-full min-w-0">
            <WarmWishesSlider wishes={warmWishes} emptyHint={content.cheerWall.empty} />
          </div>
        </div>
      </section>

      <HomeCommunityPostsSection posts={communityPosts} />

      <section
        id="activity"
        className="scroll-mt-24 w-full max-w-full overflow-x-hidden border-t border-neutral-100 bg-white px-4 py-16 md:px-6 md:py-20"
      >
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-500">
              {content.activity.eyebrow}
            </p>
            <SectionTitle className="mt-3 text-3xl text-slate-900 md:text-5xl">
              {content.activity.title}
            </SectionTitle>
            <p className="mx-auto mt-3 max-w-2xl text-slate-500">{content.activity.description}</p>
          </div>

          <div className="mt-12 grid min-w-0 gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
            {content.activity.cards.map((activity) => (
              <article
                key={activity.title}
                className={`${homeCardClass} flex flex-col overflow-hidden text-left`}
              >
                <div className={`${homeCardMediaClass} m-4 mb-0 aspect-square sm:m-5 sm:mb-0`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activity.imageSrc}
                    alt={activity.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 pt-4 sm:p-6">
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold leading-snug text-slate-900 transition duration-300 group-hover:text-emerald-800 sm:text-2xl">
                    {activity.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-[15px]">
                    {activity.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="w-full max-w-full overflow-x-hidden border-t border-neutral-200 bg-emerald-700 px-4 py-12 text-white md:px-6">
        <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <SectionTitle as="p" className="text-2xl text-white">
              {content.footer.title}
            </SectionTitle>
            <p className="mt-1 text-sm text-emerald-100">{content.footer.description}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="rounded-bl-xl rounded-tr-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              {content.footer.register}
            </Link>
            <Link
              href="/login"
              className="rounded-bl-xl rounded-tr-lg border-2 border-white/80 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              {content.footer.login}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
