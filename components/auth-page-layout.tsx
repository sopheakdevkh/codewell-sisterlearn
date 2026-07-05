"use client";

import { LanguageSwitcher } from "@/components/language-switcher";
import { AUTH_PAGE_BACKGROUND } from "@/lib/home-images";

type AuthPageLayoutProps = {
  children: React.ReactNode;
};

export function AuthPageLayout({ children }: AuthPageLayoutProps) {
  return (
    <main className="relative min-h-svh w-full max-w-full overflow-x-hidden">
      <div className="absolute inset-0" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={AUTH_PAGE_BACKGROUND.src}
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/55 via-emerald-900/82 to-emerald-900" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/35 via-transparent to-emerald-900/25" />
      </div>

      <div className="absolute right-4 top-4 z-20 md:right-6 md:top-6">
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 grid min-h-svh w-full lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="hidden min-h-svh lg:block" aria-hidden />

        <div className="flex min-h-svh items-center justify-center px-6 py-10 lg:justify-start lg:px-10 lg:py-12 xl:px-14">
          <div className="w-full max-w-md rounded-bl-[2.75rem] rounded-tr-2xl border border-white/20 bg-white/95 p-6 shadow-2xl shadow-emerald-950/30 backdrop-blur-sm sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
