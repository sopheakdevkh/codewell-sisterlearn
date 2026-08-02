"use client";

import { AuthDonorTicker } from "@/components/auth-donor-ticker";
import { WmadBrandMark } from "@/components/wmad-brand-mark";
import { AUTH_PAGE_BACKGROUND } from "@/lib/home-images";

type AuthPageLayoutProps = {
  children: React.ReactNode;
  portalTitle: string;
  welcomeText: string;
};

/**
 * GateSSO-style auth shell: full-bleed photo, left welcome copy, right login card.
 */
export function AuthPageLayout({
  children,
  portalTitle,
  welcomeText,
}: AuthPageLayoutProps) {
  return (
    <main className="relative min-h-svh w-full max-w-full overflow-x-hidden pb-16 lg:overflow-x-visible">
      <div className="fixed inset-0 lg:absolute" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={AUTH_PAGE_BACKGROUND.src}
          alt=""
          className="h-full w-full scale-105 object-cover object-center"
        />
        {/* Soft dark veil like GateSSO — keeps photo visible */}
        <div className="absolute inset-0 bg-black/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-black/15 to-black/10" />
      </div>

      <div className="absolute left-5 top-5 z-20 sm:left-8 sm:top-8 lg:left-10 lg:top-10">
        <WmadBrandMark tone="light" />
      </div>

      <div className="absolute left-5 top-[42%] z-10 hidden w-[min(34rem,46vw)] -translate-y-1/2 text-left sm:left-8 lg:block lg:left-10">
        <p className="block font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.1] tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.4)] xl:text-5xl">
          {portalTitle}
        </p>
        <p className="mt-3 block text-base text-white/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] lg:text-lg">
          {welcomeText}
        </p>
      </div>

      {/* Card slot — centered on mobile, right-biased on desktop with CTA overhang room */}
      <div className="relative z-10 flex min-h-dvh items-center justify-center overflow-visible px-8 py-24 pb-28 sm:px-10 lg:absolute lg:inset-auto lg:right-[6%] lg:top-1/2 lg:left-auto lg:block lg:min-h-0 lg:w-[420px] lg:-translate-y-1/2 lg:overflow-visible lg:p-0 xl:right-[8%] xl:w-[440px]">
        {children}
      </div>

      <AuthDonorTicker />
    </main>
  );
}
