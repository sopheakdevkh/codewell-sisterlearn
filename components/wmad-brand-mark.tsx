import Image from "next/image";
import Link from "next/link";

type WmadBrandMarkProps = {
  href?: string;
  /** Light text for dark/photo backgrounds; dark for light pages. */
  tone?: "light" | "dark";
  className?: string;
  showTagline?: boolean;
};

export function WmadBrandMark({
  href = "/",
  tone = "light",
  className = "",
  showTagline = true,
}: WmadBrandMarkProps) {
  const titleClass =
    tone === "light"
      ? "text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]"
      : "text-slate-900";
  const taglineClass =
    tone === "light" ? "text-emerald-100/90" : "text-emerald-700";

  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 transition hover:opacity-90 ${className}`.trim()}
      aria-label="WMAD Alumni"
    >
      <Image
        src="/logo.png"
        alt=""
        width={56}
        height={56}
        priority
        className="h-14 w-14 shrink-0 object-contain drop-shadow-sm transition group-hover:opacity-90"
      />
      <span className="min-w-0">
        <span
          className={`block font-[family-name:var(--font-display)] text-xl font-bold leading-none ${titleClass}`}
        >
          WMAD DONATE
        </span>
        {showTagline ? (
          <span
            className={`mt-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] ${taglineClass}`}
          >
            1st generation
          </span>
        ) : null}
      </span>
    </Link>
  );
}
