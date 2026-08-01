"use client";

import { SectionTitle } from "@/components/section-title";
import { useSiteContent } from "@/components/site-content-provider";
import type { WarmWishItem } from "@/components/warm-wishes-grid";
import { WarmWishesSlider } from "@/components/warm-wishes-slider";

export function CheerWallSection({ warmWishes }: { warmWishes: WarmWishItem[] }) {
  const { content } = useSiteContent();
  const { cheerWall } = content;

  return (
    <section className="w-full max-w-full overflow-x-hidden bg-gradient-to-b from-emerald-50/40 via-white to-white px-4 py-16 md:px-6 md:py-20">
      <div className="mx-auto w-full min-w-0 max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
            {cheerWall.eyebrow}
          </p>
          <SectionTitle className="mt-3 text-3xl text-neutral-900 md:text-4xl">
            {cheerWall.title}
          </SectionTitle>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-600">{cheerWall.description}</p>
        </div>

        <div className="mt-12 w-full min-w-0">
          <WarmWishesSlider wishes={warmWishes} emptyHint={cheerWall.empty} />
        </div>
      </div>
    </section>
  );
}
