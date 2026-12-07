"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";

/** Shared look for the login and register screens. */

export const authPillInputClass =
  "w-full rounded-full border border-transparent bg-white px-6 py-3.5 text-sm text-slate-800 shadow-[0_6px_20px_-8px_rgba(71,25,121,0.25)] outline-none transition placeholder:text-slate-400 focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10";

export const authPrimaryButtonClass =
  "mt-3 w-full rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(108,51,179,0.6)] transition hover:bg-brand-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

type AuthShellProps = {
  /** Screen-reader page heading. */
  title: string;
  /** Short line under the logo. */
  subtitle: string;
  /** Smaller logo for longer forms. */
  compactLogo?: boolean;
  error?: string;
  /** Link area pinned to the bottom of the screen. */
  footer: ReactNode;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, compactLogo = false, error, footer, children }: AuthShellProps) {
  return (
    <main className="relative flex min-h-svh w-full max-w-full flex-col overflow-x-hidden bg-canvas">
      <header className="flex justify-end px-5 pt-[max(env(safe-area-inset-top),1.25rem)] sm:px-8">
        <LanguageSwitcher />
      </header>

      <div className="auth-card-enter mx-auto flex w-full max-w-sm flex-1 flex-col px-7">
        <div className="flex flex-1 flex-col justify-center py-6">
          <h1 className="sr-only">{title}</h1>

          <Image
            src="/sisterlearn-logo.png"
            alt="SisterLearn"
            width={208}
            height={208}
            priority
            className={`mx-auto object-contain drop-shadow-[0_10px_18px_rgba(71,25,121,0.18)] ${
              compactLogo ? "h-32 w-32 sm:h-36 sm:w-36" : "h-44 w-44 sm:h-52 sm:w-52"
            }`}
          />

          <p className="mt-3 text-center text-sm text-slate-500">{subtitle}</p>

          {error ? (
            <div role="alert" className="mt-5 rounded-2xl bg-red-50 px-5 py-3 text-center text-sm text-red-600">
              {error}
            </div>
          ) : null}

          <div className="mt-6">{children}</div>
        </div>

        <div className="pb-[max(env(safe-area-inset-bottom),2rem)] text-center">{footer}</div>
      </div>
    </main>
  );
}

export function AuthFooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-base font-medium text-brand-600 transition hover:text-brand-800"
    >
      {children}
      <span aria-hidden>›</span>
    </Link>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {open ? null : <path d="M3 3l18 18" />}
    </svg>
  );
}

const authLabelClass = "mb-1.5 block px-4 text-xs font-semibold text-slate-600";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Small grey note after the label, e.g. "optional". */
  hint?: string;
};

function FieldLabel({ label, hint, required }: { label: string; hint?: string; required?: boolean }) {
  return (
    <span className={authLabelClass}>
      {label}
      {required ? (
        <span className="ml-0.5 text-red-500" aria-hidden>
          *
        </span>
      ) : null}
      {hint ? <span className="ml-1 font-normal text-slate-400">({hint})</span> : null}
    </span>
  );
}

/** Pill input with a visible label above it. */
export function AuthField({ label, hint, ...props }: AuthFieldProps) {
  return (
    <label className="block">
      <FieldLabel label={label} hint={hint} required={props.required} />
      <input {...props} className={authPillInputClass} />
    </label>
  );
}

/** Pill password input with a visible label and a show/hide eye toggle. */
export function AuthPasswordField({ label, hint, ...props }: Omit<AuthFieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <FieldLabel label={label} hint={hint} required={props.required} />
      <span className="relative block">
        <input
          {...props}
          type={visible ? "text" : "password"}
          className={`${authPillInputClass} pr-14`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
        >
          <EyeIcon open={visible} />
        </button>
      </span>
    </label>
  );
}
