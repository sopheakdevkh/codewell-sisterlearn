"use client";

import { formatWarmWishTime, type WarmWishItem } from "@/components/warm-wishes-grid";
import { useTranslation } from "@/components/language-provider";
import {
  homeCardAvatarClass,
  homeCardAvatarPlaceholderClass,
  homeCardClass,
  homeCardMediaClass,
} from "@/lib/home-card-styles";

function getArcOffset(index: number, total: number): number {
  if (total <= 1) return 0;

  const center = (total - 1) / 2;
  const distanceFromCenter = Math.abs(index - center);
  const maxDistance = Math.max(center, 1);
  const depth = distanceFromCenter / maxDistance;
  const maxDrop = total >= 5 ? 48 : total >= 3 ? 36 : 20;

  return Math.round((1 - depth) * maxDrop);
}

type WarmWishSliderCardProps = {
  wish: WarmWishItem;
  index: number;
  totalOnPage: number;
};

export function WarmWishSliderCard({ wish, index, totalOnPage }: WarmWishSliderCardProps) {
  const t = useTranslation();
  const arcOffset = getArcOffset(index, totalOnPage);
  const roleLine = [wish.user.major ?? t.warmWishes.member, formatWarmWishTime(wish.createdAt)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className={`${homeCardClass} flex w-[220px] shrink-0 flex-col items-center px-5 pb-6 pt-5 sm:w-[240px]`}
      style={{ transform: `translateY(${arcOffset}px)` }}
    >
      <div className={`h-28 w-28 sm:h-32 sm:w-32 ${homeCardMediaClass}`}>
        {wish.user.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={wish.user.profileImage}
            alt=""
            className="h-full w-full border-4 border-white object-cover shadow-md ring-2 ring-emerald-100"
          />
        ) : (
          <div
            className={`h-full w-full border-4 border-white text-3xl shadow-md ring-2 ring-emerald-100 ${homeCardAvatarPlaceholderClass}`}
          >
            {wish.user.name.slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>

      <p className="mt-4 line-clamp-2 text-center text-[11px] font-bold uppercase leading-snug tracking-wide text-slate-900">
        {wish.user.name}
      </p>
      <p className="mt-1 text-center text-[10px] text-slate-500">{roleLine}</p>
      <p className="mt-3 line-clamp-4 break-words text-center font-[family-name:var(--font-display)] text-sm italic leading-relaxed text-slate-700">
        {wish.message}
      </p>
    </article>
  );
}
