"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthPageLayout } from "@/components/auth-page-layout";
import { BackToHomeLink } from "@/components/back-to-home-link";
import { FlashBanner } from "@/components/flash-banner";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { useTranslation } from "@/components/language-provider";

export default function RegisterPage() {
  const t = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [major, setMajor] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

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
      setError(data?.error ?? t.auth.register.error);
      return;
    }

    if (data?.user?.role === "ADMIN") {
      window.location.href = "/admin";
      return;
    }
    window.location.href = "/dashboard";
  };

  return (
    <AuthPageLayout>
      <PublicSiteFontScope />
      <div className="mb-5">
        <BackToHomeLink variant="text" />
      </div>
      <p className="text-sm font-medium text-emerald-700">{t.auth.register.eyebrow}</p>
      <h1 className="mt-1 text-2xl font-bold text-gray-900">{t.auth.register.title}</h1>
      <p className="mt-1 text-sm text-gray-500">{t.auth.register.description}</p>

      <form className="mt-5 space-y-3" onSubmit={handleRegister}>
        <input
          className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-neutral-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          type="text"
          placeholder={t.auth.register.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />
        <input
          className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-neutral-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          type="email"
          placeholder={t.auth.register.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <input
          className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-neutral-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          type="password"
          placeholder={t.auth.register.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          minLength={6}
        />
        <input
          className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-neutral-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          type="text"
          placeholder={t.auth.register.major}
          value={major}
          onChange={(e) => setMajor(e.target.value)}
          autoComplete="organization-title"
        />

        <button
          type="submit"
          className="w-full rounded-bl-xl rounded-tr-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? t.auth.register.submitting : t.auth.register.submit}
        </button>
      </form>

      {error ? (
        <FlashBanner variant="error" onDismiss={() => setError("")} className="mt-3 rounded-lg">
          {error}
        </FlashBanner>
      ) : null}
      <p className="mt-4 text-center text-sm text-neutral-600">
        {t.auth.register.hasAccount}{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-700 underline-offset-2 hover:underline"
        >
          {t.auth.register.login}
        </Link>
      </p>
    </AuthPageLayout>
  );
}
