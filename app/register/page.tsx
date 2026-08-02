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
  AuthFormStack,
  AuthIdentityChip,
  AuthStepTitle,
  AuthUnderlineInput,
} from "@/components/auth-ui";
import { FlashBanner } from "@/components/flash-banner";
import { PublicSiteFontScope } from "@/components/public-site-font-scope";
import { useTranslation } from "@/components/language-provider";

type Step = "email" | "details";

export default function RegisterPage() {
  const t = useTranslation();
  const [step, setStep] = useState<Step>("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const goToDetails = () => {
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError(t.auth.register.emailRequired);
      return;
    }
    setStep("details");
  };

  const handleRegister = async () => {
    setError("");
    if (!name.trim()) {
      setError(t.auth.register.nameRequired);
      return;
    }
    if (password.length < 6) {
      setError(t.auth.register.passwordRequired);
      return;
    }

    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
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

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step === "email") {
      goToDetails();
      return;
    }
    void handleRegister();
  };

  return (
    <AuthPageLayout
      portalTitle={t.auth.register.portalTitle}
      welcomeText={t.auth.register.welcome}
    >
      <PublicSiteFontScope />
      <AuthCard>
        <AuthBrandRow label={t.auth.register.brand} />

        <AuthCardBody>
          {step === "email" ? (
            <div key="email" className="auth-step-enter block w-full">
              <AuthStepTitle>{t.auth.register.signUp}</AuthStepTitle>
              <form className="mt-10 block w-full" onSubmit={onSubmit}>
                <AuthFieldWithAction>
                  <AuthUnderlineInput
                    label={t.auth.register.email}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                    required
                  />
                  <AuthCircleButton label={t.auth.register.continue} />
                </AuthFieldWithAction>
              </form>
            </div>
          ) : (
            <div key="details" className="auth-step-enter block w-full">
              <AuthIdentityChip
                email={email.trim()}
                onBack={() => {
                  setError("");
                  setStep("email");
                }}
                backLabel={t.auth.register.back}
              />
              <AuthStepTitle compact>{t.auth.register.yourDetails}</AuthStepTitle>
              <AuthFormStack>
                <form className="mt-8 block w-full" onSubmit={onSubmit}>
                  <div className="flex flex-col gap-5">
                    <AuthUnderlineInput
                      label={t.auth.register.name}
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      autoFocus
                      required
                    />
                    <AuthFieldWithAction>
                      <AuthUnderlineInput
                        label={t.auth.register.password}
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                        minLength={6}
                      />
                      <AuthCircleButton
                        label={
                          loading
                            ? t.auth.register.submitting
                            : t.auth.register.submit
                        }
                        disabled={loading}
                      />
                    </AuthFieldWithAction>
                  </div>
                </form>
              </AuthFormStack>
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

        <AuthFooterLink href="/">{t.auth.register.hasAccount}</AuthFooterLink>
      </AuthCard>
    </AuthPageLayout>
  );
}
