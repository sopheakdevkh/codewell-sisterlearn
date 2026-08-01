"use client";

import { FormEvent, useState } from "react";
import { AuthPageLayout } from "@/components/auth-page-layout";
import {
  AuthBrandRow,
  AuthCard,
  AuthCardBody,
  AuthCircleButton,
  AuthErrorSlot,
  AuthFieldWithAction,
  AuthFooterLink,
  AuthIdentityChip,
  AuthStepTitle,
  AuthUnderlineInput,
} from "@/components/auth-ui";
import { FlashBanner } from "@/components/flash-banner";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { useTranslation } from "@/components/language-provider";

type Step = "email" | "password";

export default function HomeLoginPage() {
  const t = useTranslation();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const goToPassword = () => {
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError(t.auth.login.emailRequired);
      return;
    }
    setStep("password");
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data?.error ?? t.auth.login.error);
      return;
    }

    if (data?.user?.role === "ADMIN") {
      window.location.href = "/admin";
      return;
    }

    window.location.href = "/dashboard";
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step === "email") {
      goToPassword();
      return;
    }
    void handleLogin();
  };

  return (
    <AuthPageLayout
      portalTitle={t.auth.login.portalTitle}
      welcomeText={t.auth.login.welcome}
    >
      <PublicSiteFontScope />
      <AuthCard>
        {step === "email" ? (
          <AuthBrandRow label={t.auth.login.brand} />
        ) : (
          <div className="hidden lg:block">
            <AuthBrandRow label={t.auth.login.brand} />
          </div>
        )}

        <AuthCardBody>
          {step === "email" ? (
            <div key="email" className="auth-step-enter block w-full">
              <AuthStepTitle>{t.auth.login.signIn}</AuthStepTitle>
              <form className="mt-10 block w-full" onSubmit={onSubmit}>
                <AuthFieldWithAction>
                  <AuthUnderlineInput
                    label={t.auth.login.email}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                    required
                  />
                  <AuthCircleButton
                    label={t.auth.login.continue}
                    onClick={goToPassword}
                  />
                </AuthFieldWithAction>
              </form>
            </div>
          ) : (
            <div key="password" className="auth-step-enter block w-full">
              <AuthIdentityChip
                email={email.trim()}
                onBack={() => {
                  setPassword("");
                  setError("");
                  setStep("email");
                }}
                backLabel={t.auth.login.back}
              />
              <AuthStepTitle compact>{t.auth.login.enterPassword}</AuthStepTitle>
              <form className="mt-8 block w-full" onSubmit={onSubmit}>
                <AuthFieldWithAction>
                  <AuthUnderlineInput
                    label={t.auth.login.password}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                    required
                  />
                  <AuthCircleButton
                    label={loading ? t.auth.login.submitting : t.auth.login.submit}
                    onClick={() => void handleLogin()}
                    disabled={loading}
                  />
                </AuthFieldWithAction>
              </form>
            </div>
          )}
        </AuthCardBody>

        {error ? (
          <AuthErrorSlot>
            <FlashBanner
              variant="error"
              onDismiss={() => setError("")}
              className="rounded-lg"
            >
              {error}
            </FlashBanner>
          </AuthErrorSlot>
        ) : null}

        {step === "email" ? (
          <AuthFooterLink href="/register">{t.auth.login.newDonor}</AuthFooterLink>
        ) : (
          <div className="mt-auto hidden shrink-0 lg:block">
            <AuthFooterLink href="/register">{t.auth.login.newDonor}</AuthFooterLink>
          </div>
        )}
      </AuthCard>
    </AuthPageLayout>
  );
}
