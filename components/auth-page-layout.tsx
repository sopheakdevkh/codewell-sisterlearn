"use client";

import { WmadBrandMark } from "@/components/wmad-brand-mark";
import { AUTH_PAGE_BACKGROUND } from "@/lib/home-images";

type AuthPageLayoutProps = {
  children: React.ReactNode;
  portalTitle: string;
  welcomeText: string;
};

export function AuthPageLayout({
  children,
  portalTitle,
  welcomeText,
}: AuthPageLayoutProps) {
  return (
    <main className="relative min-h-svh w-full max-w-full overflow-x-hidden lg:overflow-x-visible">
      <div className="fixed inset-0 lg:absolute" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={AUTH_PAGE_BACKGROUND.src}
          alt=""
          className="h-full w-full scale-105 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/70 via-emerald-950/45 to-emerald-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/50 via-transparent to-black/20" />
        <div className="absolute inset-x-0 bottom-0 h-[75%] bg-gradient-to-t from-emerald-950/80 via-emerald-950/40 to-transparent lg:hidden" />
      </div>

      <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6 md:left-8 md:top-8">
        <WmadBrandMark tone="light" />
      </div>

      <div className="absolute left-8 top-1/2 z-10 hidden w-[min(32rem,42vw)] -translate-y-1/2 text-left lg:block">
        <p className="block font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] xl:text-5xl">
          {portalTitle}
        </p>
        <p className="mt-3 block text-lg text-emerald-50/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]">
          {welcomeText}
        </p>
      </div>

      {/* Mobile: centered. Desktop: right-biased with room for CTA overhang. */}
      <div className="relative z-10 flex min-h-dvh items-center justify-center px-5 py-20 sm:px-6 lg:absolute lg:inset-auto lg:left-[58%] lg:top-1/2 lg:block lg:min-h-0 lg:w-[400px] lg:-translate-y-1/2 lg:overflow-visible lg:p-0 xl:left-[60%] xl:w-[420px]">
        {children}
      </div>
    </main>
  );
}
