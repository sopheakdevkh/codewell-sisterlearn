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

export function KaPovRegisterPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [major, setMajor] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError(t.auth.register.nameRequired);
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError(t.auth.register.emailRequired);
      return;
    }

    if (password.length < 6) {
      setError(t.auth.register.passwordRequired);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          major: major.trim() || "Grade 9",
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || t.auth.register.error);
        setLoading(false);
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setError(t.auth.register.error);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t.auth.register.portalTitle}
      subtitle={t.auth.register.brand}
      compactLogo
      error={error}
      footer={<AuthFooterLink href="/login">{t.auth.register.login}</AuthFooterLink>}
    >
      <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
        <AuthField
          label={t.auth.register.name}
          type="text"
          autoComplete="name"
          placeholder="Sokha Dara"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <AuthField
          label={t.auth.register.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="student@sisterlearn.edu.kh"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthField
          label={t.auth.register.gradeSection}
          type="text"
          placeholder="Grade 9A"
          value={major}
          onChange={(e) => setMajor(e.target.value)}
        />
        <AuthPasswordField
          label={t.auth.register.password}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading} className={authPrimaryButtonClass}>
          {loading ? t.auth.register.submitting : t.auth.register.submit}
        </button>
      </form>
    </AuthShell>
  );
}
