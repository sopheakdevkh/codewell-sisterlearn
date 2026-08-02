"use client";

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import Link from "next/link";

/**
 * GateSSO-style portrait card: soft blue-white on mobile, solid white from lg up.
 */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="auth-card-enter relative mx-auto h-[min(520px,calc(100dvh-6rem))] w-full max-w-[420px] overflow-visible sm:h-[540px] sm:w-[340px] lg:h-[560px] lg:w-[395px]">
      <div className="relative flex h-full w-full flex-col overflow-visible rounded-md border border-sky-200/60 bg-[#f2f6fb]/95 px-5 pb-8 pt-9 shadow-[0_18px_48px_-20px_rgba(15,23,42,0.35)] backdrop-blur-[2px] sm:px-8 lg:border-slate-200/80 lg:bg-white lg:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.45)] lg:backdrop-blur-none">
        {children}
      </div>
    </div>
  );
}

export function AuthCardBody({ children }: { children: ReactNode }) {
  return <div className="relative w-full shrink-0 overflow-visible">{children}</div>;
}

export function AuthBrandRow({ label = "WMAD Donate" }: { label?: string }) {
  return (
    <div className="relative mb-1 flex h-10 w-full shrink-0 items-center">
      <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-slate-900">
        {label}
      </span>
    </div>
  );
}

type AuthUnderlineInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

/** GateSSO field: soft fill + strong bottom accent line. */
export function AuthUnderlineInput({
  label,
  className = "",
  id,
  ...props
}: AuthUnderlineInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label htmlFor={inputId} className="block w-full">
      <span className="sr-only">{label}</span>
      <input
        id={inputId}
        placeholder={label}
        className={`auth-underline-input box-border block h-12 w-full border-0 border-b-[3px] border-emerald-600 bg-transparent px-3 text-[15px] leading-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:bg-transparent ${className}`}
        {...props}
      />
    </label>
  );
}

type AuthCircleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

/** Circular CTA — centered on the card's right edge (GateSSO hang). */
export function AuthCircleButton({
  label,
  className = "",
  disabled,
  type = "submit",
  ...props
}: AuthCircleButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      disabled={disabled}
      className={`absolute right-0 top-1/2 z-20 flex h-14 w-14 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_10px_28px_rgba(5,150,105,0.45)] transition duration-300 hover:scale-105 hover:bg-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:scale-100 disabled:opacity-55 ${className}`}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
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

/**
 * Input row: wrapper spans full card width so the CTA can sit on the right edge
 * and stay vertically locked to the field (not the card footer).
 */
export function AuthFieldWithAction({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-20 -mx-5 mb-5 block px-5 sm:-mx-8 sm:px-8">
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
      className={`mb-0 block w-full font-[family-name:var(--font-display)] text-[1.85rem] font-bold leading-tight tracking-tight text-slate-800 ${
        compact ? "mt-5" : "mt-8"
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
    <div className="relative mt-6 flex h-9 w-full items-center">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="relative mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-sky-100 hover:text-slate-800"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="relative flex h-9 min-w-0 flex-1 items-center overflow-hidden rounded-full bg-transparent ring-1 ring-slate-300/70">
        <span className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100">
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-emerald-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 19c1.2-3 3.5-4.5 6.5-4.5s5.3 1.5 6.5 4.5" strokeLinecap="round" />
          </svg>
        </span>
        <span className="ml-2 mr-3 min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium text-slate-700">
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
    <p className="relative mt-auto mb-0 w-full shrink-0 pt-6 text-center text-sm text-slate-500">
      <Link
        href={href}
        className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-emerald-700 hover:decoration-emerald-400"
      >
        {children}
      </Link>
    </p>
  );
}

export function AuthFormStack({ children }: { children: ReactNode }) {
  return <div className="mt-8 flex w-full flex-col gap-5">{children}</div>;
}

export function AuthErrorSlot({ children }: { children: ReactNode }) {
  return <div className="relative mt-3 w-full shrink-0">{children}</div>;
}
