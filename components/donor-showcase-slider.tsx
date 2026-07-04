"use client";

import {
  SectionPageSlider,
  useResponsiveItemsPerPage,
} from "@/components/section-page-slider";
import { useTranslation } from "@/components/language-provider";
import {
  homeCardAvatarClass,
  homeCardAvatarPlaceholderClass,
  homeCardClass,
} from "@/lib/home-card-styles";

type DonorMember = {
  id: number;
  name: string;
  major: string | null;
  profileImage: string | null;
};

type DonorShowcaseSliderProps = {
  donors: DonorMember[];
};

export function DonorShowcaseSlider({ donors }: DonorShowcaseSliderProps) {
  const t = useTranslation();
  const itemsPerPage = useResponsiveItemsPerPage(
    [
      { minWidth: 1024, count: 10 },
      { minWidth: 768, count: 8 },
      { minWidth: 640, count: 6 },
    ],
    4,
  );

  return (
    <SectionPageSlider
      items={donors}
      itemsPerPage={itemsPerPage}
      getItemKey={(donor) => donor.id}
      ariaLabel="Donor members"
      pageClassName="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 md:gap-6 lg:grid-cols-5"
      renderItem={(donor, _index, _pageLength) => (
        <article className="flex w-full flex-col items-center text-center">
          <div
            className={`${homeCardClass} flex aspect-[5/4] w-full items-center justify-center p-3 sm:p-4`}
          >
            <div className={`relative h-16 w-16 shrink-0 sm:h-20 sm:w-20 ${homeCardAvatarClass}`}>
              {donor.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={donor.profileImage}
                  alt=""
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div
                  className={`h-full w-full text-2xl ${homeCardAvatarPlaceholderClass}`}
                >
                  {donor.name.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 min-h-[2.5rem] w-full line-clamp-2 text-xs font-semibold text-neutral-800">
            {donor.name}
          </p>
          <p className="mt-0.5 w-full truncate text-[11px] text-neutral-400">
            {donor.major?.trim() || t.warmWishes.member}
          </p>
        </article>
      )}
    />
  );
}
