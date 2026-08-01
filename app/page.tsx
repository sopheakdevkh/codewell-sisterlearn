import Link from "next/link";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { WmadBrandMark } from "@/components/wmad-brand-mark";

type PageCard = {
  href: string;
  tag: string;
  title: string;
  description: string;
  icon: "about" | "donors" | "community" | "login" | "register" | "admin";
};

const PAGE_CARDS: PageCard[] = [
  {
    href: "/about",
    tag: "Public",
    title: "About Us",
    description: "Who we are, our mission, and community impact stats.",
    icon: "about",
  },
  {
    href: "/donors",
    tag: "Public",
    title: "Our Donors",
    description: "Members who stepped up with recorded donations.",
    icon: "donors",
  },
  {
    href: "/community",
    tag: "Public",
    title: "Community Feed",
    description: "Latest posts, updates, and photos from members.",
    icon: "community",
  },
  {
    href: "/login",
    tag: "Auth",
    title: "Sign In",
    description: "Member and admin login with email and password.",
    icon: "login",
  },
  {
    href: "/register",
    tag: "Auth",
    title: "Sign Up",
    description: "Create a donor account and join the WMAD community.",
    icon: "register",
  },
  {
    href: "/admin",
    tag: "Admin",
    title: "Admin Portal",
    description: "Manage donations, members, and website content.",
    icon: "admin",
  },
];

function CardIcon({ type }: { type: PageCard["icon"] }) {
  const className = "h-10 w-10 text-emerald-700";
  switch (type) {
    case "about":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="8" r="3.25" />
          <path d="M5.5 19c1.2-3 3.5-4.5 6.5-4.5s5.3 1.5 6.5 4.5" strokeLinecap="round" />
        </svg>
      );
    case "donors":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M8 11V8.5a1.5 1.5 0 0 1 3 0V11M11 11V7a1.5 1.5 0 0 1 3 0v6M14 13V9.5a1.5 1.5 0 0 1 3 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-2.5a1.5 1.5 0 0 1 3 0V13" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "community":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 9h10M7 13h6" strokeLinecap="round" />
        </svg>
      );
    case "login":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" strokeLinecap="round" />
          <path d="M15 12H3m0 0 3-3m-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "register":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <circle cx="12" cy="8" r="3.25" />
          <path d="M5.5 19c1.2-3 3.5-4.5 6.5-4.5s5.3 1.5 6.5 4.5" strokeLinecap="round" />
          <path d="M18 8h3M19.5 6.5v3" strokeLinecap="round" />
        </svg>
      );
    case "admin":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
          <path d="M12 3 4.5 6.5v4.2c0 4.7 3.1 8.9 7.5 10.3 4.4-1.4 7.5-5.6 7.5-10.3V6.5L12 3Z" strokeLinejoin="round" />
          <path d="M9.5 12.2 11.2 14l3.5-3.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default function PageHub() {
  return (
    <>
      <PublicSiteFontScope />
      <main className="relative h-svh w-full max-w-full overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(16,185,129,0.18), transparent 42%), radial-gradient(circle at 82% 78%, rgba(13,148,136,0.14), transparent 40%)",
          }}
        />

        <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8 md:px-8">
          <div className="flex shrink-0 items-center justify-between gap-3">
            <WmadBrandMark tone="dark" />
          </div>

          <header className="mt-6 shrink-0 sm:mt-8">
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Choose a page
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-500 sm:text-base">
              Open any screen below. Each card goes straight to that page.
            </p>
          </header>

          <div className="mt-6 grid min-h-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto pb-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:content-center lg:overflow-visible">
            {PAGE_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group relative block rounded-bl-[1.75rem] rounded-tr-2xl border border-emerald-100/80 bg-white p-5 shadow-[0_12px_40px_-24px_rgba(6,78,59,0.45)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_20px_50px_-24px_rgba(6,78,59,0.55)] sm:p-6"
              >
                <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                  {card.tag}
                </span>

                <div className="mt-5">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-bl-xl rounded-tr-lg bg-emerald-50 ring-1 ring-emerald-100 transition duration-300 group-hover:bg-emerald-100">
                    <CardIcon type={card.icon} />
                  </span>
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {card.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition group-hover:gap-2.5">
                  Open
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white transition group-hover:bg-emerald-700">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
                      <path d="M7 17 17 7M10 7h7v7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
