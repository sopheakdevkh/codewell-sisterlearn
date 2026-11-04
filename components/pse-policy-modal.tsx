"use client";

import { useEffect } from "react";

type PsePolicyModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function PsePolicyModal({ isOpen, onClose }: PsePolicyModalProps) {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 sm:p-6 backdrop-blur-md transition-opacity duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pse-modal-title"
    >
      {/* Modal Card Structure:
          Clean white card (#FFFFFF) with rounded corners (border-radius: 20px),
          subtle slate outline (#E2E8F0), and smooth ambient drop shadow */}
      <div
        className="relative w-full max-w-[580px] rounded-[20px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] transition-all transform animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-4">
          {/* Top-left: Pill badge in light mint green (#ECFDF5) with a green checkmark icon reading 'VERIFIED PARTNERSHIP' in dark emerald text (#065F46) */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-[#ECFDF5] px-3 py-1 shadow-2xs">
            <svg
              className="h-3.5 w-3.5 text-[#065F46]"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase text-[#065F46]">
              VERIFIED PARTNERSHIP
            </span>
          </div>

          {/* Top-right: Clean circular dismiss button with subtle slate gray '✕' close icon */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 cursor-pointer"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Title & Co-Branding Row */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <h2
            id="pse-modal-title"
            className="font-bold text-lg sm:text-[22px] tracking-tight text-[#0F172A] leading-snug"
          >
            PSE Partnership &amp; Trust Policy
          </h2>

          {/* Right-aligned dual co-branding lockup: WMAD logo × PSE logo */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto bg-slate-50/80 border border-slate-200/90 rounded-xl px-2.5 py-1.5 shadow-2xs">
            {/* WMAD Logo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="WMAD"
              width={24}
              height={24}
              className="h-6 w-6 object-contain shrink-0"
            />
            {/* Subtle multiplication symbol */}
            <span className="text-slate-400 font-medium text-xs select-none">×</span>
            {/* PSE (Pour un Sourire d'Enfant) Lockup */}
            <div className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0284C7] text-white font-extrabold text-[9px] shadow-2xs">
                PSE
              </span>
              <span className="text-[11px] font-bold text-slate-700 tracking-tight leading-none">
                Pour un Sourire d&apos;Enfant
              </span>
            </div>
          </div>
        </div>

        {/* Content Area (3 Scannable Feature Rows) */}
        <div className="my-6 space-y-4 sm:space-y-4.5">
          {/* Row 1: 100% Direct Education Funding */}
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] shadow-2xs border border-emerald-100">
              {/* Circular soft-green icon badge with a graduation cap symbol */}
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm sm:text-[15px] font-bold text-[#0F172A]">
                100% Direct Education Funding
              </h3>
              <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#475569]">
                Every donation directly sponsors vocational training and school fees for
                1st-generation Cambodian students through PSE (Pour un Sourire d&apos;Enfant).
              </p>
            </div>
          </div>

          {/* Row 2: Privacy & Security Assured */}
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] shadow-2xs border border-emerald-100">
              {/* Circular soft-green icon badge with a lock/shield symbol */}
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm sm:text-[15px] font-bold text-[#0F172A]">
                Privacy &amp; Security Assured
              </h3>
              <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#475569]">
                All transactions utilize bank-grade encryption. You retain complete control over
                your public donor visibility and can opt out of the ticker anytime.
              </p>
            </div>
          </div>

          {/* Row 3: Audited Transparency */}
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] shadow-2xs border border-emerald-100">
              {/* Circular soft-green icon badge with an audit/analytics bar chart symbol */}
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
                <line x1="2" y1="20" x2="22" y2="20" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm sm:text-[15px] font-bold text-[#0F172A]">
                Audited Transparency
              </h3>
              <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#475569]">
                Verified donors receive detailed annual graduation impact stories and comprehensive
                financial audits.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Row */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
          {/* Left side: Clean text link with an external arrow: 'Visit PSE Cambodia ↗' in high-contrast dark green */}
          <a
            href="https://pse.ngo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0B3B24] underline underline-offset-4 hover:text-[#059669] transition cursor-pointer"
          >
            <span>Visit PSE</span>
            <span className="text-xs">↗</span>
          </a>

          {/* Right side: Solid, rounded emerald green action button (#059669) with bold white text reading 'Got it' */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#059669] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#059669]/25 transition-all duration-200 hover:bg-[#047857] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#059669] focus:ring-offset-2 cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
