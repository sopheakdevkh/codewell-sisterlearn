"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FlashBanner } from "@/components/flash-banner";
import type { ActionFlashHandler } from "@/lib/action-flash";
import { pushActionFlash } from "@/lib/action-flash";
import { runBottomSheetEnter } from "@/lib/bottom-sheet";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { LogoutButton } from "@/components/logout-button";

type Props = {
  initialName: string;
  initialEmail?: string;
  initialMajor: string | null;
  initialProfileImage: string | null;
  embedded?: boolean;
  description?: string;
  onProfileUpdated?: (profile: {
    name: string;
    major: string | null;
    profileImage: string | null;
  }) => void;
  onActionFlash?: ActionFlashHandler;
};

/* ── SVG icons (inline, no dep) ─────────────────────────────────── */

function IconCamera({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="14" r="3" />
    </svg>
  );
}

function IconEdit({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconMail({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M22 7l-10 7L2 7" />
    </svg>
  );
}

function IconBook({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconCheck({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function IconX({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/* ── Avatar ─────────────────────────────────────────────────────── */

function ProfileAvatar({
  profileImage,
  name,
  size = "lg",
}: {
  profileImage: string | null;
  name: string;
  size?: "md" | "lg";
}) {
  const px = size === "lg" ? "h-28 w-28 text-3xl" : "h-20 w-20 text-xl";
  const ring = size === "lg" ? "ring-4 ring-white" : "ring-2 ring-white";

  if (profileImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profileImage}
        alt="Profile"
        className={`${px} ${ring} rounded-full border-2 border-brand-200 object-cover shadow-lg`}
      />
    );
  }

  return (
    <div
      className={`flex ${px} ${ring} items-center justify-center rounded-full border-2 border-brand-200 bg-gradient-to-br from-brand-400 to-brand-600 font-bold text-white shadow-lg`}
    >
      {name.trim() ? name.trim().slice(0, 1).toUpperCase() : "?"}
    </div>
  );
}

/* ── Info row ───────────────────────────────────────────────────── */

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function IconGlobe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function LanguageRow() {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <IconGlobe className="h-4 w-4" />
      </span>
      <p className="min-w-0 flex-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        {t.language.label}
      </p>
      <LanguageSwitcher className="shrink-0" />
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────── */

export function DashboardProfileSection({
  initialName,
  initialEmail = "",
  initialMajor,
  initialProfileImage,
  embedded = false,
  description = "Update your display name, Grade 9 class/track, and profile photo.",
  onProfileUpdated,
  onActionFlash,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editEntered, setEditEntered] = useState(false);

  const [name, setName] = useState(initialName);
  const [major, setMajor] = useState(initialMajor ?? "");
  const [profileImage, setProfileImage] = useState(initialProfileImage ?? "");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const flash = (variant: "success" | "error", text: string) => {
    pushActionFlash(onActionFlash, variant, text, setMessage, setError);
  };

  useEffect(() => {
    if (!editOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [editOpen]);

  const openEdit = () => {
    setError("");
    setMessage("");
    setName(initialName);
    setMajor(initialMajor ?? "");
    setProfileImage(initialProfileImage ?? "");
    setEditOpen(true);
    runBottomSheetEnter(setEditEntered);
  };

  const closeEdit = () => {
    if (saving || uploading) return;
    setEditEntered(false);
    setEditOpen(false);
  };

  /* Upload */
  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    setMessage("");
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    setUploading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      flash("error", data?.error ?? "Upload failed.");
      return;
    }

    const data = await res.json();
    setProfileImage(data.url);

    const saveRes = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim() || initialName,
        major: major.trim() || null,
        profileImage: data.url,
      }),
    });

    if (saveRes.ok) {
      const updated = await saveRes.json();
      if (typeof updated?.name === "string") setName(updated.name);
      if (updated?.profileImage !== undefined)
        setProfileImage(updated.profileImage ?? "");
      onProfileUpdated?.({
        name: updated.name ?? name.trim(),
        major: updated.major ?? null,
        profileImage: updated.profileImage ?? null,
      });
      flash("success", "Profile photo updated.");
      router.refresh();
    }
  };

  /* Save */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!name.trim()) {
      flash("error", "Name is required.");
      return;
    }
    setSaving(true);

    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        major: major.trim() || null,
        profileImage: profileImage.trim() || null,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      flash("error", data?.error ?? "Could not save profile.");
      return;
    }

    const updated = await res.json();
    if (typeof updated?.name === "string") setName(updated.name);
    if (updated?.profileImage !== undefined)
      setProfileImage(updated.profileImage ?? "");
    onProfileUpdated?.({
      name: updated.name ?? name.trim(),
      major: updated.major ?? null,
      profileImage: updated.profileImage ?? null,
    });
    flash("success", "Profile saved.");
    closeEdit();
    router.refresh();
  };

  /* Hidden file input */
  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={handleUpload}
      disabled={uploading || saving}
    />
  );

  /* ── Visual profile card ───────────────────────────────────────── */

  const displayName = name.trim() || initialName;
  const displayEmail = initialEmail;
  const displayMajor = major.trim() || initialMajor || "";

  const profileCard = (
    <div className="overflow-hidden rounded-[1.5rem] border border-slate-200/60 bg-white shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
      {/* Hero header with brand gradient */}
      <div className="relative h-36 bg-gradient-to-br from-brand-500 via-brand-600 to-brandblue-700 sm:h-44">
        {/* Decorative circles */}
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
        <div className="absolute -bottom-4 left-10 h-20 w-20 rounded-full bg-white/5" />
        <div className="absolute right-16 top-8 h-10 w-10 rounded-full bg-white/8" />

        {/* Wave separator */}
        <svg className="absolute inset-x-0 -bottom-px h-8 w-full text-white" viewBox="0 0 400 32" preserveAspectRatio="none" aria-hidden>
          <path fill="currentColor" d="M0 20 C80 32 160 8 240 20 C320 32 360 16 400 22 L400 32 L0 32 Z" />
        </svg>
      </div>

      {/* Avatar overlap */}
      <div className="relative px-5 sm:px-6">
        <div className="-mt-16 flex flex-col items-center sm:-mt-18 sm:flex-row sm:items-end sm:gap-5">
          <div className="relative shrink-0">
            <ProfileAvatar profileImage={profileImage || null} name={displayName} size="lg" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg ring-3 ring-white transition hover:bg-brand-700"
              aria-label="Change photo"
              disabled={uploading}
            >
              {uploading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <IconCamera className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="mt-3 min-w-0 flex-1 text-center sm:mt-0 sm:pb-1 sm:text-left">
            <h2 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
              {displayName}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">SisterLearn · Grade 9</p>
            <p className="mt-1 text-xs text-slate-400">{description}</p>
          </div>

          <button
            type="button"
            onClick={openEdit}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 sm:mt-0 sm:mb-1"
          >
            <IconEdit className="h-4 w-4" />
            Edit Profile
          </button>
        </div>
      </div>

      {/* Info section */}
      <div className="mt-4 px-5 pb-6 sm:px-6">
        <div className="divide-y divide-slate-100">
          <InfoRow
            icon={<IconMail className="h-4 w-4" />}
            label="Email"
            value={displayEmail}
          />
          <InfoRow
            icon={<IconBook className="h-4 w-4" />}
            label="Major"
            value={displayMajor}
          />
          <LanguageRow />
        </div>

        {/* Status badge */}
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50/80 px-4 py-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
            <IconCheck className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-emerald-800">Verified Member</p>
            <p className="text-xs text-emerald-600">Your account is active and in good standing</p>
          </div>
        </div>

        {/* Sign out */}
        <LogoutButton className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 disabled:opacity-60" />
      </div>
    </div>
  );

  /* ── Edit sheet ────────────────────────────────────────────────── */

  const editSheet = editOpen ? (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:items-center sm:justify-center" role="dialog" aria-modal="true">
      <button
        type="button"
        className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-300 ${editEntered ? "opacity-100" : "opacity-0"}`}
        onClick={closeEdit}
        aria-label="Close"
      />
      <div
        className={`relative w-full max-h-[min(92dvh,640px)] overflow-y-auto rounded-t-[1.75rem] bg-white shadow-[0_-8px_40px_rgba(0,0,0,0.14)] transition-transform duration-300 ease-out sm:mx-auto sm:max-w-lg sm:rounded-[1.5rem] ${
          editEntered ? "translate-y-0 sm:scale-100" : "translate-y-full sm:translate-y-0 sm:scale-95 sm:opacity-0"
        }`}
      >
        {/* Sheet header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 pb-4 pt-5 backdrop-blur-sm sm:px-6">
          <div>
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
            <h3 className="text-lg font-bold text-slate-900">Edit Profile</h3>
            <p className="mt-0.5 text-xs text-slate-500">Update your information</p>
          </div>
          <button
            type="button"
            onClick={closeEdit}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
            aria-label="Close"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <form className="px-5 pb-8 pt-5 sm:px-6" onSubmit={handleSave}>
          {/* Avatar editor */}
          <div className="mb-6 flex flex-col items-center">
            <div className="relative">
              <ProfileAvatar profileImage={profileImage || null} name={name} size="lg" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg ring-3 ring-white transition hover:bg-brand-700"
                aria-label="Change photo"
                disabled={uploading}
              >
                {uploading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <IconCamera className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Tap camera to upload</p>
          </div>

          {error ? (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                Display name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your display name"
                disabled={saving}
                autoComplete="name"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                Email
              </span>
              <input
                type="email"
                value={initialEmail}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
              />
              <span className="mt-1 block text-[11px] text-slate-400">Email cannot be changed</span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                Major
              </span>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science"
                disabled={saving}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                Photo URL
              </span>
              <input
                type="text"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="https://... or /uploads/..."
                disabled={saving}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </label>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={closeEdit}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;

  /* ── Render ────────────────────────────────────────────────────── */

  const wrapClass = embedded ? "" : "mx-auto w-full max-w-7xl px-6 pb-6";

  return (
    <section className={wrapClass}>
      {hiddenFileInput}

      {!onActionFlash && message ? (
        <FlashBanner variant="success" onDismiss={() => setMessage("")} className="mb-4 rounded-xl">
          {message}
        </FlashBanner>
      ) : null}
      {!onActionFlash && error && !editOpen ? (
        <FlashBanner variant="error" onDismiss={() => setError("")} className="mb-4 rounded-xl">
          {error}
        </FlashBanner>
      ) : null}

      {profileCard}
      {editSheet}
    </section>
  );
}
