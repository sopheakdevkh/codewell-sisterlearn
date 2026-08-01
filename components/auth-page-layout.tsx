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
    <main className="relative min-h-svh w-full max-w-full overflow-x-hidden">
      <div className="absolute inset-0" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={AUTH_PAGE_BACKGROUND.src}
          alt=""
          className="h-full w-full scale-105 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/70 via-emerald-950/45 to-emerald-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/50 via-transparent to-black/20" />
      </div>

      <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6 md:left-8 md:top-8">
        <WmadBrandMark tone="light" />
      </div>

      {/*
        Welcome copy shares the same left inset as the logo (left-4 / sm:left-6 / md:left-8).
        Card stays toward the right. Fixed positions — no centered max-width column.
      */}
      <div className="absolute left-4 top-[7.5rem] z-10 w-[min(28rem,calc(100%-2rem))] text-left sm:left-6 sm:top-[8rem] sm:w-[min(30rem,calc(100%-3rem))] md:left-8 lg:top-1/2 lg:w-[min(32rem,42vw)] lg:-translate-y-1/2">
        <p className="block font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] sm:text-3xl lg:text-4xl xl:text-5xl">
          {portalTitle}
        </p>
        <p className="mt-2 block text-sm text-emerald-50/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.35)] sm:mt-3 sm:text-base lg:text-lg">
          {welcomeText}
        </p>
      </div>

      <div className="absolute bottom-10 left-1/2 z-10 w-[min(360px,calc(100%-2rem))] -translate-x-1/2 sm:bottom-12 lg:bottom-auto lg:left-[58%] lg:top-1/2 lg:w-[360px] lg:-translate-x-0 lg:-translate-y-1/2 xl:left-[60%] xl:w-[380px]">
        {children}
      </div>
    </main>
  );
}
