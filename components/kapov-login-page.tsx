"use client";

import { FormEvent, useState } from "react";
import {
  AuthField,
  AuthFooterLink,
  AuthPasswordField,
  AuthShell,
  authPrimaryButtonClass,
} from "@/components/auth-shell";
import { useLanguage } from "@/components/language-provider";

export function KaPovLoginPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError(t.auth.login.emailRequired);
      return;
    }

    if (!password) {
      setError(t.auth.login.passwordRequired);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || t.auth.login.error);
        setLoading(false);
        return;
      }

      const role = data?.user?.role;
      window.location.href = role === "ADMIN" ? "/admin" : "/dashboard";
    } catch {
      setError(t.auth.login.error);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={`${t.brand.name} — ${t.auth.login.signIn}`}
      subtitle={t.auth.login.brand}
      error={error}
      footer={<AuthFooterLink href="/register">{t.auth.login.register}</AuthFooterLink>}
    >
      <form onSubmit={handleLogin} className="space-y-4" noValidate>
        <AuthField
          label={t.auth.login.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="student@sisterlearn.edu.kh"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthPasswordField
          label={t.auth.login.password}
          autoComplete="current-password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading} className={authPrimaryButtonClass}>
          {loading ? t.auth.login.submitting : t.auth.login.submit}
        </button>
      </form>
    </AuthShell>
  );
}
