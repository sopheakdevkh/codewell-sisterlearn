"use client";

import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { useSiteContent } from "@/components/site-content-provider";

export function PublicFooter() {
  const { content } = useSiteContent();
  const { footer } = content;

  return (
    <footer className="w-full max-w-full overflow-x-hidden border-t border-neutral-200 bg-emerald-700 px-4 py-12 text-white md:px-6">
      <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
        <div>
          <SectionTitle as="p" className="text-2xl text-white">
            {footer.title}
          </SectionTitle>
          <p className="mt-1 text-sm text-emerald-100">{footer.description}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="rounded-bl-xl rounded-tr-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            {footer.register}
          </Link>
          <Link
            href="/login"
            className="rounded-bl-xl rounded-tr-lg border-2 border-white/80 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            {footer.login}
          </Link>
        </div>
      </div>
    </footer>
  );
}
