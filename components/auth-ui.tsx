"use client";

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import Link from "next/link";

/**
 * Desktop: fixed-height white asymmetric card; CTA can hang outside the right edge.
 * Mobile: bordered transparent shell; body scrolls so fields never collide with footer.
 */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="auth-card-enter relative mx-auto h-[min(560px,calc(100dvh-5.5rem))] w-full max-w-[360px] overflow-visible sm:h-[min(560px,calc(100dvh-5rem))] sm:w-[340px] lg:h-[560px] lg:w-[340px] xl:w-[360px]">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-bl-[2.75rem] rounded-tr-2xl rounded-tl-none rounded-br-none border border-white/45 bg-transparent px-6 pb-5 pt-7 shadow-[0_12px_40px_-18px_rgba(0,0,0,0.45)] lg:overflow-visible lg:border-0 lg:bg-white lg:px-8 lg:pb-8 lg:pt-9 lg:shadow-[0_24px_60px_-20px_rgba(6,78,59,0.45)]">
        <div className="absolute inset-x-0 top-0 z-10 h-[3px] rounded-tr-2xl bg-emerald-500" />
        {children}
      </div>
    </div>
  );
}

/** Scrollable on mobile; overflow visible on desktop so the circle CTA can hang off the card. */
export function AuthCardBody({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [-ms-overflow-style:none] [scrollbar-width:none] lg:overflow-visible [&::-webkit-scrollbar]:hidden">
      <div className="pb-2 lg:pb-0">{children}</div>
    </div>
  );
}

export function AuthBrandRow({ label = "WMAD" }: { label?: string }) {
  return (
    <div className="relative mb-2 h-9 w-full shrink-0">
      <span className="absolute left-0 top-0 h-9 w-9 rounded-md bg-white/15 ring-1 ring-white/25 backdrop-blur-sm lg:bg-emerald-50 lg:ring-emerald-100 lg:backdrop-blur-none">
        <svg
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-emerald-200 lg:text-emerald-700"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden
        >
          <path d="M7 11V8a5 5 0 0 1 10 0v3" strokeLinecap="round" />
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <circle cx="12" cy="16" r="1.25" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="absolute left-11 top-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.35)] lg:text-slate-900 lg:[text-shadow:none]">
        {label}
      </span>
    </div>
  );
}

type AuthUnderlineInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function AuthUnderlineInput({
  label,
  className = "",
  id,
  ...props
}: AuthUnderlineInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label htmlFor={inputId} className="mb-5 block w-full last:mb-0">
      <span className="sr-only">{label}</span>
      <input
        id={inputId}
        placeholder={label}
        className={`box-border block h-12 w-full border-0 border-b-2 border-emerald-400 bg-transparent px-0 text-base leading-normal text-white outline-none transition placeholder:text-white/55 focus:border-emerald-300 lg:h-11 lg:border-emerald-500 lg:text-[15px] lg:text-slate-900 lg:placeholder:text-slate-400 lg:focus:border-emerald-600 ${className}`}
        {...props}
      />
    </label>
  );
}

type AuthCircleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

export function AuthCircleButton({
  label,
  className = "",
  disabled,
  ...props
}: AuthCircleButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className={`absolute right-0 top-1/2 z-10 h-12 w-12 -translate-y-1/2 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 transition duration-300 hover:scale-105 hover:bg-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:scale-100 disabled:opacity-55 sm:h-14 sm:w-14 lg:right-[-22px] lg:top-[2px] lg:h-14 lg:w-14 lg:translate-y-0 lg:shadow-emerald-600/35 ${className}`}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        aria-hidden
      >
        <path d="M5 12h12M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function AuthFieldWithAction({ children }: { children: ReactNode }) {
  return (
    <div className="relative mb-1 block w-full pr-16 sm:pr-[4.5rem] lg:pr-2">
      {children}
    </div>
  );
}

export function AuthStepTitle({
  children,
  compact,
}: {
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <h1
      className={`mb-0 block w-full font-[family-name:var(--font-display)] text-[1.7rem] font-bold leading-tight tracking-tight text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.35)] lg:text-[1.75rem] lg:text-slate-900 lg:[text-shadow:none] ${
        compact ? "mt-4" : "mt-6 lg:mt-8"
      }`}
    >
      {children}
    </h1>
  );
}

export function AuthIdentityChip({
  email,
  onBack,
  backLabel,
}: {
  email: string;
  onBack: () => void;
  backLabel: string;
}) {
  return (
    <div className="relative mt-1 h-9 w-full lg:mt-6">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="absolute left-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full text-white/80 transition hover:bg-white/10 hover:text-white lg:text-slate-500 lg:hover:bg-slate-100 lg:hover:text-slate-800"
      >
        <svg
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="absolute left-9 top-0 right-0 h-9 overflow-hidden rounded-full bg-white/12 ring-1 ring-white/20 backdrop-blur-sm lg:bg-slate-50 lg:ring-slate-200/80 lg:backdrop-blur-none">
        <span className="absolute left-2 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-emerald-400/25 lg:bg-emerald-100">
          <svg
            viewBox="0 0 24 24"
            className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 text-emerald-200 lg:text-emerald-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 19c1.2-3 3.5-4.5 6.5-4.5s5.3 1.5 6.5 4.5" strokeLinecap="round" />
          </svg>
        </span>
        <span className="absolute left-10 right-3 top-1/2 -translate-y-1/2 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium leading-none text-white/90 lg:text-slate-700">
          {email}
        </span>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  children,
  href,
}: {
  children: ReactNode;
  href: string;
}) {
  return (
    <p className="relative mt-auto mb-0 w-full shrink-0 border-t border-white/15 pt-4 text-center text-sm text-white/70 lg:border-t-0 lg:pt-6 lg:text-slate-500">
      <Link
        href={href}
        className="font-medium text-white/85 underline decoration-white/35 underline-offset-4 transition hover:text-white hover:decoration-emerald-300 lg:text-slate-500 lg:decoration-slate-300 lg:hover:text-emerald-700 lg:hover:decoration-emerald-400"
      >
        {children}
      </Link>
    </p>
  );
}

export function AuthFormStack({ children }: { children: ReactNode }) {
  return <div className="mt-6 block w-full lg:mt-8">{children}</div>;
}

export function AuthErrorSlot({ children }: { children: ReactNode }) {
  return <div className="relative mt-3 w-full shrink-0">{children}</div>;
}
