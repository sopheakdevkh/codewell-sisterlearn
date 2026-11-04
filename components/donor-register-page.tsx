"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { PsePolicyModal } from "@/components/pse-policy-modal";

type DonorItem = {
  id: number;
  name: string;
  profileImage: string | null;
  initial?: string;
};

// High-resolution fallback avatars matching user's reference
const FALLBACK_HEADER_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&h=120&q=80",
];

// Fallback donor list matching user's reference
const DEFAULT_DONORS: DonorItem[] = [
  {
    id: 101,
    name: "Kimhuy Lyna",
    profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
    initial: "K",
  },
  {
    id: 102,
    name: "Ngat Seavmey",
    profileImage: null,
    initial: "N",
  },
  {
    id: 103,
    name: "Trrithhay Mong",
    profileImage: null,
    initial: "T",
  },
  {
    id: 104,
    name: "Thorn Thavann",
    profileImage: null,
    initial: "T",
  },
  {
    id: 105,
    name: "Sopheak Khoeun",
    profileImage: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=120&h=120&q=80",
    initial: "S",
  },
  {
    id: 106,
    name: "Seng Kimin",
    profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80",
    initial: "S",
  },
  {
    id: 107,
    name: "Beer",
    profileImage: null,
    initial: "B",
  },
];

export function DonorRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [major, setMajor] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);

  // Live API donors and header avatars
  const [donors, setDonors] = useState<DonorItem[]>(DEFAULT_DONORS);
  const [headerAvatars, setHeaderAvatars] = useState<string[]>(FALLBACK_HEADER_AVATARS);

  // Fetch real live API profiles from /api/donors
  useEffect(() => {
    let active = true;

    const fetchLiveDonors = async () => {
      try {
        const res = await fetch("/api/donors", { cache: "no-store" });
        if (!res.ok) return;

        const data = (await res.json()) as {
          donors?: Array<{ id: number; name: string; profileImage: string | null }>;
          headerAvatars?: string[];
        };

        if (!active) return;

        if (Array.isArray(data.donors) && data.donors.length > 0) {
          const mapped: DonorItem[] = data.donors.map((d) => ({
            id: d.id,
            name: d.name,
            profileImage: d.profileImage,
            initial: d.name.trim().slice(0, 1).toUpperCase() || "D",
          }));
          setDonors(mapped);

          // Extract top 3 live profile photos for the header badge
          const livePhotos = mapped
            .filter((d) => d.profileImage && typeof d.profileImage === "string" && d.profileImage.trim().length > 0)
            .map((d) => d.profileImage as string);

          if (livePhotos.length >= 3) {
            setHeaderAvatars(livePhotos.slice(0, 3));
          } else if (livePhotos.length > 0) {
            const blended = [...livePhotos, ...FALLBACK_HEADER_AVATARS.slice(livePhotos.length, 3)];
            setHeaderAvatars(blended);
          }
        }
      } catch {
        // keep fallback donors gracefully
      }
    };

    void fetchLiveDonors();

    const timer = setInterval(() => {
      void fetchLiveDonors();
    }, 30000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          major: major.trim() || null,
          profileImage: null,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data?.error ?? "Registration failed. Please check your details.");
        return;
      }

      if (data?.user?.role === "ADMIN") {
        window.location.href = "/admin";
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setLoading(false);
      setError("Unable to connect to server. Please try again later.");
    }
  };

  const baseList = donors.length > 0 ? donors : DEFAULT_DONORS;
  const loopList = baseList.length < 5 ? [...baseList, ...baseList, ...baseList] : baseList;

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#FAFAFA] text-slate-800">
      {/* =========================================================================
          LEFT SIDE (60% width on desktop)
          ========================================================================= */}
      <div className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 lg:w-[60%] lg:flex-[0_0_60%] lg:h-screen lg:p-12 xl:p-14 min-h-[600px] lg:min-h-screen">
        {/* Full-height background photo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/auth-bg.jpg"
          alt="Cheerful group of Southeast Asian university students indoors in a bright modern campus lounge"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Smooth dark green gradient overlay (deep forest green #0B3B24 at 55% opacity) */}
        <div
          className="absolute inset-0 bg-[#0B3B24]/55 mix-blend-multiply transition-opacity duration-300"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B3B24]/85 via-[#0B3B24]/50 to-[#0B3B24]/40"
          aria-hidden="true"
        />

        {/* Top-left: Official WMAD logo (24x24) + 'WMAD DONATE - 1st Generation' */}
        <div className="relative z-10 flex items-center">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 transition-opacity hover:opacity-90 focus:outline-none"
            aria-label="WMAD DONATE - 1st Generation"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="WMAD Logo"
              width={24}
              height={24}
              className="h-24 w-24 shrink-0 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
            />

            <div className="flex flex-col text-left">
              <span className="font-bold tracking-[0.08em] text-white text-[15px] sm:text-base [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                WMAD DONATE
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-100/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.3)]">
                1st Generation
              </span>
            </div>
          </Link>
        </div>

        {/* Centered over the photo: Bold modern sans-serif white title */}
        <div className="relative z-10 my-auto py-12 lg:py-0 text-left">
          <h1 className="text-4xl font-bold tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-[46px] xl:text-[52px] leading-[1.12]">
            WMAD Donate Portal
          </h1>
          <p className="mt-3.5 max-w-lg text-base font-normal leading-relaxed text-white/90 drop-shadow-sm sm:text-lg">
            Join WMAD DONATE and start giving. Empowering the first generation.
          </p>
        </div>

        {/* Docked at bottom-left: Frosted glass donor scrolling ticker badge */}
        <div className="relative z-10 w-full max-w-2xl">
          <div className="rounded-2xl border border-white/20 bg-white/15 p-4 shadow-[0_16px_36px_rgba(0,0,0,0.35)] backdrop-blur-md backdrop-saturate-150 transition hover:bg-white/[0.18] overflow-hidden">
            <div className="mb-3.5 flex items-center gap-2.5">
              <div className="flex -space-x-2 overflow-hidden py-0.5">
                {headerAvatars.map((avatarUrl, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`header-avatar-${idx}`}
                    src={avatarUrl}
                    alt=""
                    className="inline-block h-6 w-6 rounded-full border border-white/90 object-cover ring-1 ring-black/20"
                  />
                ))}
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.3)]">
                THANK YOU TO OUR DONORS
              </span>
            </div>

            {/* Auto-sliding donor pills */}
            <div className="relative w-full overflow-hidden py-0.5">
              <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-4 bg-gradient-to-r from-emerald-950/20 to-transparent" />
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-4 bg-gradient-to-l from-emerald-950/20 to-transparent" />

              <div
                className="auth-donor-marquee flex w-max items-center gap-3 cursor-grab active:cursor-grabbing select-none"
                style={{ animationDuration: `${Math.max(24, loopList.length * 4.5)}s` }}
              >
                {loopList.map((donor, idx) => (
                  <div
                    key={`track1-${donor.id}-${idx}`}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-white/50 bg-white/95 py-1.5 pl-1.5 pr-3.5 shadow-sm transition-transform duration-200 hover:scale-[1.03] hover:bg-white"
                  >
                    {donor.profileImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={donor.profileImage}
                        alt={donor.name}
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-emerald-500/20"
                      />
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-300">
                        {donor.initial ?? donor.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="whitespace-nowrap text-xs font-semibold text-slate-800">
                      {donor.name}
                    </span>
                  </div>
                ))}

                {loopList.map((donor, idx) => (
                  <div
                    key={`track2-${donor.id}-${idx}`}
                    aria-hidden="true"
                    className="flex shrink-0 items-center gap-2 rounded-full border border-white/50 bg-white/95 py-1.5 pl-1.5 pr-3.5 shadow-sm transition-transform duration-200 hover:scale-[1.03] hover:bg-white"
                  >
                    {donor.profileImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={donor.profileImage}
                        alt={donor.name}
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-emerald-500/20"
                      />
                    ) : (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-300">
                        {donor.initial ?? donor.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="whitespace-nowrap text-xs font-semibold text-slate-800">
                      {donor.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          RIGHT SIDE (40% width on desktop)
          Clean, spacious off-white (#FAFAFA) authentication panel + PSE trust block
          ========================================================================= */}
      <div className="flex w-full flex-col justify-between bg-[#FAFAFA] p-6 sm:p-10 lg:w-[40%] lg:flex-[0_0_40%] lg:p-10 xl:p-12 min-h-screen">
        {/* Top-right corner: Link back to login */}
        <div className="flex w-full items-center justify-end text-right">
          <span className="text-xs sm:text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href="/"
              className="font-semibold text-slate-900 underline underline-offset-4 transition hover:text-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/30 rounded-xs"
            >
              Sign In
            </Link>
          </span>
        </div>

        {/* Centered vertically: Modern sign-up card */}
        <div className="my-auto w-full max-w-[400px] mx-auto py-4">
          {/* Header */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-sm sm:text-[15px] font-medium text-slate-700">
              <span>Let&apos;s get you started!</span>
              <span className="text-base" role="img" aria-label="Sparkles">
                ✨
              </span>
            </div>
            <h2 className="mt-1 font-bold text-3xl sm:text-[38px] leading-tight tracking-tight text-[#0B3B24]">
              Sign Up
            </h2>
          </div>

          {/* Error alert slot */}
          {error ? (
            <div
              className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/90 p-3.5 text-xs text-red-800 shadow-2xs"
              role="alert"
            >
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1 font-medium">{error}</div>
              <button
                type="button"
                onClick={() => setError("")}
                className="text-red-600 hover:text-red-800"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          ) : null}

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-3" noValidate>
            {/* Field 1: Full Name */}
            <div>
              <label htmlFor="register-name" className="sr-only">
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                autoComplete="name"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition hover:border-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/15"
              />
            </div>

            {/* Field 2: Email Address */}
            <div>
              <label htmlFor="register-email" className="sr-only">
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition hover:border-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/15"
              />
            </div>

            {/* Field 3: Password */}
            <div>
              <label htmlFor="register-password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min. 6 characters)"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition hover:border-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Field 4: Major / Department */}
            <div>
              <label htmlFor="register-major" className="sr-only">
                Major or Field of Study
              </label>
              <input
                id="register-major"
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Major / Department (Optional)"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition hover:border-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/15"
              />
            </div>

            {/* Primary button in vibrant emerald green (#059669) */}
            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-[#059669]/25 transition-all duration-200 hover:bg-[#047857] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#059669] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <svg
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Divider 'or sign up with' */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#FAFAFA] px-3 font-normal text-slate-400">
                or sign up with
              </span>
            </div>
          </div>

          {/* Social login icons: Google and GitHub */}
          <div className="flex items-center justify-center gap-3 mb-5">
            {/* Google */}
            <button
              type="button"
              onClick={() =>
                setInfoModal({
                  title: "Google Registration",
                  content:
                    "Single Sign-On with Google is available for pre-registered university members. If your university email is registered, you can log in directly.",
                })
              }
              aria-label="Sign up with Google"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-2xs transition duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 cursor-pointer"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </button>

            {/* GitHub */}
            <button
              type="button"
              onClick={() =>
                setInfoModal({
                  title: "GitHub Registration",
                  content:
                    "GitHub authentication is open for registered alumni and developer partners. Please use standard account registration or contact administration.",
                })
              }
              aria-label="Sign up with GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-2xs transition duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 cursor-pointer"
            >
              <svg className="h-5 w-5 text-[#24292F]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            </button>
          </div>

          {/* =========================================================================
              4. NEW BOTTOM SUB-MENU (Privacy, Terms & PSE Mission)
              ========================================================================= */}
          <div className="border-t border-slate-200/80 pt-3.5 text-center">
            {/* Dedicated Text-Link Navigation */}
            <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-700">
              <button
                type="button"
                onClick={() => setPolicyModalOpen(true)}
                className="underline underline-offset-2 hover:text-[#0B3B24] transition cursor-pointer"
              >
                100% Direct to PSE
              </button>
              <span className="text-slate-300 font-normal">|</span>
              <button
                type="button"
                onClick={() => setPolicyModalOpen(true)}
                className="underline underline-offset-2 hover:text-[#0B3B24] transition cursor-pointer"
              >
                Donor Privacy
              </button>
              <span className="text-slate-300 font-normal">|</span>
              <button
                type="button"
                onClick={() => setPolicyModalOpen(true)}
                className="underline underline-offset-2 hover:text-[#0B3B24] transition cursor-pointer"
              >
                Donation Terms
              </button>
            </div>

            {/* Trust Summary Container: 12px rounded, thin highlight border, warm pale-green (#F0FDF4) */}
            <div className="mt-3 rounded-xl border border-emerald-200/90 bg-[#F0FDF4] p-3 text-left shadow-2xs">
              <p className="text-[11px] leading-relaxed text-slate-700">
                <strong className="font-semibold text-emerald-950">
                  Partnering with PSE (Pour un Sourire d&apos;Enfant):
                </strong>{" "}
                100% of your contributions go straight to funding education and vocational
                training for first-generation students through PSE Cambodia. We secure your donor
                privacy (opt-out on tickers) and ensure bank-grade transaction encryption.
              </p>
              <div className="mt-1.5 text-right">
                <button
                  type="button"
                  onClick={() => setPolicyModalOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B3B24] underline underline-offset-2 hover:text-[#059669] transition cursor-pointer"
                >
                  <span>Read Full Policy</span>
                  <span className="text-xs">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom spacing helper */}
        <div className="h-2" aria-hidden="true" />
      </div>

      {/* Info / Policy Dialog Modal */}
      {infoModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900">{infoModal.title}</h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600">{infoModal.content}</p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#047857]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* PSE Partnership & Trust Policy Modal */}
      <PsePolicyModal
        isOpen={policyModalOpen}
        onClose={() => setPolicyModalOpen(false)}
      />
    </div>
  );
}
