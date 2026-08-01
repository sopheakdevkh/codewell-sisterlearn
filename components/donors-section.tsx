"use client";

import Link from "next/link";
import { DonorShowcaseSlider } from "@/components/donor-showcase-slider";
import { SectionTitle } from "@/components/section-title";
import { useSiteContent } from "@/components/site-content-provider";

type DonorMember = {
  id: number;
  name: string;
  major: string | null;
  profileImage: string | null;
};

export function DonorsSection({ donorMembers }: { donorMembers: DonorMember[] }) {
  const { content } = useSiteContent();
  const { donors } = content;

  return (
    <section className="w-full max-w-full overflow-x-hidden bg-gradient-to-b from-neutral-50 to-white px-4 py-16 md:px-6 md:py-20">
      <div className="mx-auto w-full min-w-0 max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
            {donors.eyebrow}
          </p>
          <SectionTitle className="mt-3 text-3xl text-neutral-900 md:text-4xl">
            {donors.title}
          </SectionTitle>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-600">{donors.description}</p>
        </div>

        {donorMembers.length === 0 ? (
          <p className="mt-12 text-center text-sm text-neutral-500">
            {donors.empty}{" "}
            <Link href="/register" className="font-semibold text-emerald-700 underline">
              {donors.registerLink}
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
  );
}
