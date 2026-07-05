"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  AdminCard,
  AdminSectionHeader,
  adminInputClass,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
  adminTextareaClass,
  adminGhostActionClass,
} from "@/components/admin/admin-ui";
import { FlashBanner } from "@/components/flash-banner";
import type { Locale } from "@/lib/i18n/types";
import {
  buildDefaultSiteContent,
  getSiteContentSection,
  type SiteContentByLocale,
  type SiteContentData,
  type SiteContentSectionId,
} from "@/lib/site-content";

type SiteContentPanelProps = {
  section: SiteContentSectionId;
  contentByLocale: SiteContentByLocale;
  onContentChange: (content: SiteContentByLocale) => void;
};

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className={adminTextareaClass}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={adminInputClass}
        />
      )}
    </label>
  );
}

function ImageField({
  label,
  value,
  onChange,
  previewClassName = "aspect-video max-h-56",
  uploadId,
  uploadingId,
  setUploadingId,
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  previewClassName?: string;
  uploadId: string;
  uploadingId: string | null;
  setUploadingId: (id: string | null) => void;
  onUploadError: (message: string) => void;
}) {
  const [previewBroken, setPreviewBroken] = useState(false);
  const trimmed = value.trim();
  const uploading = uploadingId === uploadId;

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.set("file", file);
    setUploadingId(uploadId);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    setUploadingId(null);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      onUploadError(data?.error ?? "Could not upload image.");
      return;
    }

    const data = (await res.json()) as { url: string };
    setPreviewBroken(false);
    onChange(data.url);
  };

  return (
    <div className="grid gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>

      {trimmed && !previewBroken ? (
        <div
          className={`relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${previewClassName}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trimmed}
            alt=""
            className="h-full w-full object-cover"
            onError={() => setPreviewBroken(true)}
          />
        </div>
      ) : (
        <div
          className={`flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs text-slate-500 ${previewClassName}`}
        >
          {trimmed && previewBroken ? "Image URL could not be loaded" : "No image yet — paste a URL or upload"}
        </div>
      )}

      <input
        type="text"
        value={value}
        onChange={(event) => {
          setPreviewBroken(false);
          onChange(event.target.value);
        }}
        placeholder="https://… or /uploads/…"
        className={adminInputClass}
      />

      <div className="flex flex-wrap items-center gap-2">
        <label
          className={`${adminSecondaryBtnClass} cursor-pointer ${uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
        {trimmed ? (
          <button
            type="button"
            onClick={() => {
              setPreviewBroken(false);
              onChange("");
            }}
            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
          >
            Remove
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function SiteContentPanel({
  section,
  contentByLocale,
  onContentChange,
}: SiteContentPanelProps) {
  const sectionMeta = getSiteContentSection(section);
  const [locale, setLocale] = useState<Locale>("en");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);

  const draft = contentByLocale[locale];

  const handleUploadError = (text: string) => {
    setMessage("");
    setError(text);
  };

  const updateDraft = (updater: (current: SiteContentData) => SiteContentData) => {
    onContentChange({
      ...contentByLocale,
      [locale]: updater(contentByLocale[locale]),
    });
  };

  const sectionForm = useMemo(() => {
    switch (section) {
      case "hero":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.hero.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, hero: { ...c.hero, eyebrow: value } }))} />
            <Field label="Title" value={draft.hero.title} onChange={(value) => updateDraft((c) => ({ ...c, hero: { ...c.hero, title: value } }))} />
            <Field label="Description" value={draft.hero.description} onChange={(value) => updateDraft((c) => ({ ...c, hero: { ...c.hero, description: value } }))} multiline />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Donate button" value={draft.hero.donateNow} onChange={(value) => updateDraft((c) => ({ ...c, hero: { ...c.hero, donateNow: value } }))} />
              <Field label="Learn more button" value={draft.hero.learnMore} onChange={(value) => updateDraft((c) => ({ ...c, hero: { ...c.hero, learnMore: value } }))} />
            </div>
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hero slides</p>
              {draft.hero.slides.map((slide, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <p className="text-sm font-semibold text-slate-700">Slide {index + 1}</p>
                  <ImageField
                    label="Image"
                    value={slide.src}
                    uploadId={`hero-slide-${index}`}
                    uploadingId={uploadingImageId}
                    setUploadingId={setUploadingImageId}
                    onUploadError={handleUploadError}
                    previewClassName="aspect-[16/9] max-h-52 w-full"
                    onChange={(value) =>
                      updateDraft((c) => ({
                        ...c,
                        hero: {
                          ...c.hero,
                          slides: c.hero.slides.map((item, i) =>
                            i === index ? { ...item, src: value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <Field
                    label="Alt text"
                    value={slide.alt}
                    onChange={(value) =>
                      updateDraft((c) => ({
                        ...c,
                        hero: {
                          ...c.hero,
                          slides: c.hero.slides.map((item, i) =>
                            i === index ? { ...item, alt: value } : item,
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        );
      case "causes":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.causes.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, causes: { ...c.causes, eyebrow: value } }))} />
            <Field label="Title" value={draft.causes.title} onChange={(value) => updateDraft((c) => ({ ...c, causes: { ...c.causes, title: value } }))} />
            <Field label="Description" value={draft.causes.description} onChange={(value) => updateDraft((c) => ({ ...c, causes: { ...c.causes, description: value } }))} multiline />
            {draft.causes.cards.map((card, index) => (
              <div key={index} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="text-sm font-semibold text-slate-700">Card {index + 1}</p>
                <Field label="Title" value={card.title} onChange={(value) => updateDraft((c) => ({ ...c, causes: { ...c.causes, cards: c.causes.cards.map((item, i) => i === index ? { ...item, title: value } : item) } }))} />
                <Field label="Body" value={card.body} onChange={(value) => updateDraft((c) => ({ ...c, causes: { ...c.causes, cards: c.causes.cards.map((item, i) => i === index ? { ...item, body: value } : item) } }))} multiline />
              </div>
            ))}
          </div>
        );
      case "aboutUs":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.aboutUs.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, eyebrow: value } }))} />
            <Field label="Title" value={draft.aboutUs.title} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, title: value } }))} />
            <Field label="Subtitle" value={draft.aboutUs.subtitle} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, subtitle: value } }))} />
            <Field label="Paragraph 1" value={draft.aboutUs.paragraph1} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, paragraph1: value } }))} multiline />
            <Field label="Paragraph 2" value={draft.aboutUs.paragraph2} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, paragraph2: value } }))} multiline />
            <ImageField
              label="Image"
              value={draft.aboutUs.imageSrc}
              uploadId="about-us"
              uploadingId={uploadingImageId}
              setUploadingId={setUploadingImageId}
              onUploadError={handleUploadError}
              previewClassName="aspect-[4/5] max-h-72 w-full max-w-xs"
              onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, imageSrc: value } }))}
            />
            <Field label="Image alt" value={draft.aboutUs.imageAlt} onChange={(value) => updateDraft((c) => ({ ...c, aboutUs: { ...c.aboutUs, imageAlt: value } }))} />
          </div>
        );
      case "donors":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.donors.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, donors: { ...c.donors, eyebrow: value } }))} />
            <Field label="Title" value={draft.donors.title} onChange={(value) => updateDraft((c) => ({ ...c, donors: { ...c.donors, title: value } }))} />
            <Field label="Description" value={draft.donors.description} onChange={(value) => updateDraft((c) => ({ ...c, donors: { ...c.donors, description: value } }))} multiline />
            <Field label="Empty state" value={draft.donors.empty} onChange={(value) => updateDraft((c) => ({ ...c, donors: { ...c.donors, empty: value } }))} multiline />
            <Field label="Register link text" value={draft.donors.registerLink} onChange={(value) => updateDraft((c) => ({ ...c, donors: { ...c.donors, registerLink: value } }))} />
          </div>
        );
      case "hopeBanner":
        return (
          <div className="grid gap-4">
            <Field label="Aria label" value={draft.hopeBanner.ariaLabel} onChange={(value) => updateDraft((c) => ({ ...c, hopeBanner: { ...c.hopeBanner, ariaLabel: value } }))} />
            <Field label="Title (use line break in text)" value={draft.hopeBanner.title} onChange={(value) => updateDraft((c) => ({ ...c, hopeBanner: { ...c.hopeBanner, title: value } }))} multiline />
            <Field label="Quote" value={draft.hopeBanner.quote} onChange={(value) => updateDraft((c) => ({ ...c, hopeBanner: { ...c.hopeBanner, quote: value } }))} multiline />
            <ImageField
              label="Image"
              value={draft.hopeBanner.imageSrc}
              uploadId="hope-banner"
              uploadingId={uploadingImageId}
              setUploadingId={setUploadingImageId}
              onUploadError={handleUploadError}
              previewClassName="aspect-[4/3] max-h-56 w-full"
              onChange={(value) => updateDraft((c) => ({ ...c, hopeBanner: { ...c.hopeBanner, imageSrc: value } }))}
            />
            <Field label="Image alt" value={draft.hopeBanner.imageAlt} onChange={(value) => updateDraft((c) => ({ ...c, hopeBanner: { ...c.hopeBanner, imageAlt: value } }))} />
          </div>
        );
      case "ourTeam":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.ourTeam.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, ourTeam: { ...c.ourTeam, eyebrow: value } }))} />
            <Field label="Title" value={draft.ourTeam.title} onChange={(value) => updateDraft((c) => ({ ...c, ourTeam: { ...c.ourTeam, title: value } }))} />
            <Field label="Description" value={draft.ourTeam.description} onChange={(value) => updateDraft((c) => ({ ...c, ourTeam: { ...c.ourTeam, description: value } }))} multiline />
            <Field label="Empty state" value={draft.ourTeam.empty} onChange={(value) => updateDraft((c) => ({ ...c, ourTeam: { ...c.ourTeam, empty: value } }))} multiline />
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Add or edit individual team profiles in the admin <strong>Team → Members</strong> panel.
            </p>
          </div>
        );
      case "cheerWall":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.cheerWall.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, cheerWall: { ...c.cheerWall, eyebrow: value } }))} />
            <Field label="Title" value={draft.cheerWall.title} onChange={(value) => updateDraft((c) => ({ ...c, cheerWall: { ...c.cheerWall, title: value } }))} />
            <Field label="Description" value={draft.cheerWall.description} onChange={(value) => updateDraft((c) => ({ ...c, cheerWall: { ...c.cheerWall, description: value } }))} multiline />
            <Field label="Empty state" value={draft.cheerWall.empty} onChange={(value) => updateDraft((c) => ({ ...c, cheerWall: { ...c.cheerWall, empty: value } }))} multiline />
          </div>
        );
      case "communityPosts":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.communityPosts.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, eyebrow: value } }))} />
            <Field label="Title" value={draft.communityPosts.title} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, title: value } }))} />
            <Field label="Description" value={draft.communityPosts.description} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, description: value } }))} multiline />
            <Field label="Empty state" value={draft.communityPosts.empty} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, empty: value } }))} multiline />
            <Field label="CTA label" value={draft.communityPosts.cta} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, cta: value } }))} />
            <Field label="Login link text" value={draft.communityPosts.loginLink} onChange={(value) => updateDraft((c) => ({ ...c, communityPosts: { ...c.communityPosts, loginLink: value } }))} />
          </div>
        );
      case "activity":
        return (
          <div className="grid gap-4">
            <Field label="Eyebrow" value={draft.activity.eyebrow} onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, eyebrow: value } }))} />
            <Field label="Title" value={draft.activity.title} onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, title: value } }))} />
            <Field label="Description" value={draft.activity.description} onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, description: value } }))} multiline />
            {draft.activity.cards.map((card, index) => (
              <div key={index} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="text-sm font-semibold text-slate-700">Activity {index + 1}</p>
                <Field label="Title" value={card.title} onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, cards: c.activity.cards.map((item, i) => i === index ? { ...item, title: value } : item) } }))} />
                <Field label="Body" value={card.body} onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, cards: c.activity.cards.map((item, i) => i === index ? { ...item, body: value } : item) } }))} multiline />
                <ImageField
                  label="Image"
                  value={card.imageSrc}
                  uploadId={`activity-${index}`}
                  uploadingId={uploadingImageId}
                  setUploadingId={setUploadingImageId}
                  onUploadError={handleUploadError}
                  previewClassName="aspect-square max-h-48 w-full max-w-xs"
                  onChange={(value) => updateDraft((c) => ({ ...c, activity: { ...c.activity, cards: c.activity.cards.map((item, i) => i === index ? { ...item, imageSrc: value } : item) } }))}
                />
              </div>
            ))}
          </div>
        );
      case "footer":
        return (
          <div className="grid gap-4">
            <Field label="Title" value={draft.footer.title} onChange={(value) => updateDraft((c) => ({ ...c, footer: { ...c.footer, title: value } }))} />
            <Field label="Description" value={draft.footer.description} onChange={(value) => updateDraft((c) => ({ ...c, footer: { ...c.footer, description: value } }))} multiline />
            <Field label="Register button" value={draft.footer.register} onChange={(value) => updateDraft((c) => ({ ...c, footer: { ...c.footer, register: value } }))} />
            <Field label="Login button" value={draft.footer.login} onChange={(value) => updateDraft((c) => ({ ...c, footer: { ...c.footer, login: value } }))} />
          </div>
        );
      default:
        return null;
    }
  }, [section, draft, uploadingImageId]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/admin/site-content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale, data: draft }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Could not save website content.");
      return;
    }

    const saved = await res.json();
    if (saved?.data) {
      onContentChange({
        ...contentByLocale,
        [locale]: saved.data,
      });
    }

    setMessage(`${locale.toUpperCase()} ${sectionMeta.label} content saved. Refresh the home page to preview.`);
  };

  const handleReset = () => {
    const defaults = buildDefaultSiteContent(locale);
    onContentChange({
      ...contentByLocale,
      [locale]: {
        ...contentByLocale[locale],
        [section]: defaults[section],
      },
    });
    setMessage(`Reset ${locale.toUpperCase()} ${sectionMeta.label} to defaults. Save to apply.`);
    setError("");
  };

  return (
    <AdminCard padding="lg">
      <AdminSectionHeader
        title={sectionMeta.label}
        description={sectionMeta.description}
      />

      {message ? (
        <FlashBanner variant="success" onDismiss={() => setMessage("")} className="mb-4 rounded-xl">
          {message}
        </FlashBanner>
      ) : null}
      {error ? (
        <FlashBanner variant="error" onDismiss={() => setError("")} className="mb-4 rounded-xl">
          {error}
        </FlashBanner>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
          {(["en", "km"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLocale(item)}
              className={`rounded-full px-4 py-1.5 transition ${
                locale === item ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item === "en" ? "English" : "Khmer"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleReset} className={adminSecondaryBtnClass}>
            Reset {sectionMeta.label}
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className={adminPrimaryBtnClass}>
            {saving ? "Saving…" : `Save ${locale.toUpperCase()}`}
          </button>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
        {sectionForm}
      </div>
    </AdminCard>
  );
}
