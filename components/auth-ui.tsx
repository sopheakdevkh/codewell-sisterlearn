"use client";

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import Link from "next/link";

/** Fixed portrait card — WMAD asymmetric corners, height does not shrink/grow with content. */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="auth-card-enter relative mx-auto h-[520px] w-[320px] max-w-full sm:h-[560px] sm:w-[340px]">
      <div className="relative h-full w-full overflow-visible rounded-bl-[2.75rem] rounded-tr-2xl rounded-tl-none rounded-br-none bg-white shadow-[0_24px_60px_-20px_rgba(6,78,59,0.45)]">
        <div className="absolute inset-x-0 top-0 h-[3px] rounded-tr-2xl bg-emerald-500" />
        <div className="relative h-full w-full px-8 pb-8 pt-9">{children}</div>
      </div>
    </div>
  );
}

export function AuthBrandRow({ label = "WMAD" }: { label?: string }) {
  return (
    <div className="relative h-9 w-full">
      <span className="absolute left-0 top-0 h-9 w-9 rounded-md bg-emerald-50 ring-1 ring-emerald-100">
        <svg
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-emerald-700"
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
      <span className="absolute left-11 top-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-slate-900">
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
        className={`box-border block h-11 w-full border-0 border-b-2 border-emerald-500 bg-transparent px-0 text-[15px] leading-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 ${className}`}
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
      className={`absolute right-[-18px] top-[2px] z-10 h-12 w-12 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-600/35 transition duration-300 hover:scale-105 hover:bg-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:scale-100 disabled:opacity-55 sm:right-[-22px] sm:h-14 sm:w-14 ${className}`}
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
  return <div className="relative block w-full pr-12 sm:pr-14">{children}</div>;
}

export function AuthStepTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="mt-8 mb-0 block w-full font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-tight tracking-tight text-slate-900">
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
    <div className="relative mt-6 h-9 w-full">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="absolute left-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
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
      <div className="absolute left-9 top-0 right-0 h-9 overflow-hidden rounded-full bg-slate-50 ring-1 ring-slate-200/80">
        <span className="absolute left-2 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-emerald-100">
          <svg
            viewBox="0 0 24 24"
            className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 text-emerald-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 19c1.2-3 3.5-4.5 6.5-4.5s5.3 1.5 6.5 4.5" strokeLinecap="round" />
          </svg>
        </span>
        <span className="absolute left-10 right-3 top-1/2 -translate-y-1/2 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium leading-none text-slate-700">
          {email}
        </span>
      </div>
    </div>
  );
}

/** Footer pinned to bottom of the fixed-height card. */
export function AuthFooterLink({
  children,
  href,
}: {
  children: ReactNode;
  href: string;
}) {
  return (
    <p className="absolute bottom-8 left-8 right-8 m-0 block text-center text-sm text-slate-500">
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
  return <div className="mt-8 block w-full">{children}</div>;
}

/** Error banner area that sits above the pinned footer. */
export function AuthErrorSlot({ children }: { children: ReactNode }) {
  return <div className="absolute bottom-16 left-8 right-8">{children}</div>;
}
