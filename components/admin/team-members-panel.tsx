"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  AdminCard,
  AdminSectionHeader,
  adminGhostActionClass,
  adminInputClass,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
  adminSelectClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { FlashBanner } from "@/components/flash-banner";
import {
  TEAM_ACCENT_STYLES,
  TEAM_MEMBER_ACCENTS,
  type TeamMemberAccent,
  type TeamMemberItem,
} from "@/lib/team-members";

type TeamMembersPanelProps = {
  initialMembers: TeamMemberItem[];
};

type Draft = {
  nameEn: string;
  nameKm: string;
  roleEn: string;
  roleKm: string;
  headlineEn: string;
  headlineKm: string;
  badgeEn: string;
  badgeKm: string;
  statusEn: string;
  statusKm: string;
  imageSrc: string;
  imageAlt: string;
  accent: TeamMemberAccent;
  sortOrder: string;
  isPublished: boolean;
};

const emptyDraft = (): Draft => ({
  nameEn: "",
  nameKm: "",
  roleEn: "",
  roleKm: "",
  headlineEn: "",
  headlineKm: "",
  badgeEn: "",
  badgeKm: "",
  statusEn: "WMAD",
  statusKm: "WMAD",
  imageSrc: "",
  imageAlt: "",
  accent: "emerald",
  sortOrder: "0",
  isPublished: true,
});

function draftFromMember(member: TeamMemberItem): Draft {
  return {
    nameEn: member.nameEn,
    nameKm: member.nameKm,
    roleEn: member.roleEn,
    roleKm: member.roleKm,
    headlineEn: member.headlineEn,
    headlineKm: member.headlineKm,
    badgeEn: member.badgeEn,
    badgeKm: member.badgeKm,
    statusEn: member.statusEn,
    statusKm: member.statusKm,
    imageSrc: member.imageSrc,
    imageAlt: member.imageAlt,
    accent: member.accent,
    sortOrder: String(member.sortOrder),
    isPublished: member.isPublished,
  };
}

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
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className={adminTextareaClass} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={adminInputClass} />
      )}
    </label>
  );
}

export function TeamMembersPanel({ initialMembers }: TeamMembersPanelProps) {
  const [members, setMembers] = useState(initialMembers);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteSheetId, setDeleteSheetId] = useState<number | null>(null);
  const [deleteSheetEntered, setDeleteSheetEntered] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteSheetError, setDeleteSheetError] = useState("");

  const isEditing = editingId !== null;
  const deleteSheetOpen = deleteSheetId !== null;
  const deleteTarget = deleteSheetId !== null
    ? members.find((member) => member.id === deleteSheetId) ?? null
    : null;
  const sortedMembers = useMemo(
    () => [...members].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    [members],
  );

  const updateDraft = (patch: Partial<Draft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetForm = () => {
    setEditingId(null);
    setDraft(emptyDraft());
  };

  const openDeleteSheet = (id: number) => {
    setDeleteSheetError("");
    setDeleteSheetId(id);
    setDeleteSheetEntered(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setDeleteSheetEntered(true));
    });
  };

  const closeDeleteSheet = () => {
    if (deleteBusy) return;
    setDeleteSheetEntered(false);
    setDeleteSheetId(null);
    setDeleteSheetError("");
  };

  useEffect(() => {
    if (!deleteSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [deleteSheetOpen]);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.set("file", file);
    setUploadingImageId("team-member");
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    setUploadingImageId(null);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Could not upload image.");
      return;
    }

    const data = (await res.json()) as { url: string };
    updateDraft({ imageSrc: data.url });
  };

  const buildPayload = () => ({
    nameEn: draft.nameEn.trim(),
    nameKm: draft.nameKm.trim(),
    roleEn: draft.roleEn.trim(),
    roleKm: draft.roleKm.trim(),
    headlineEn: draft.headlineEn.trim(),
    headlineKm: draft.headlineKm.trim(),
    badgeEn: draft.badgeEn.trim(),
    badgeKm: draft.badgeKm.trim(),
    statusEn: draft.statusEn.trim() || "WMAD",
    statusKm: draft.statusKm.trim() || "WMAD",
    imageSrc: draft.imageSrc.trim(),
    imageAlt: draft.imageAlt.trim(),
    accent: draft.accent,
    sortOrder: Number(draft.sortOrder) || 0,
    isPublished: draft.isPublished,
  });

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    const payload = buildPayload();
    const res = await fetch(
      isEditing ? `/api/admin/team-members/${editingId}` : "/api/admin/team-members",
      {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Could not save team member.");
      return;
    }

    const saved = (await res.json()) as TeamMemberItem;
    setMembers((prev) => {
      if (isEditing) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      return [...prev, saved];
    });
    resetForm();
    setMessage(isEditing ? "Team member updated." : "Team member added.");
  };

  const handleEdit = (member: TeamMemberItem) => {
    setEditingId(member.id);
    setDraft(draftFromMember(member));
    setError("");
    setMessage("");
  };

  const confirmDelete = async () => {
    if (deleteSheetId === null) return;

    setDeleteBusy(true);
    setDeleteSheetError("");

    const res = await fetch(`/api/admin/team-members/${deleteSheetId}`, { method: "DELETE" });
    setDeleteBusy(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setDeleteSheetError(data?.error ?? "Could not delete team member.");
      return;
    }

    setMembers((prev) => prev.filter((item) => item.id !== deleteSheetId));
    if (editingId === deleteSheetId) resetForm();
    setDeleteSheetId(null);
    setDeleteSheetEntered(false);
    setMessage("Team member removed.");
  };

  return (
    <>
    <AdminCard padding="lg" className="!p-4 sm:!p-6 lg:!p-7">
      <AdminSectionHeader
        title="Team Members"
        description="Manage public team profiles shown on the home page after the hope banner."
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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            {isEditing ? `Edit member #${editingId}` : "Add team member"}
          </h3>

          <div className="mt-4 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name (EN)" value={draft.nameEn} onChange={(v) => updateDraft({ nameEn: v })} />
              <Field label="Name (KM)" value={draft.nameKm} onChange={(v) => updateDraft({ nameKm: v })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role (EN)" value={draft.roleEn} onChange={(v) => updateDraft({ roleEn: v })} />
              <Field label="Role (KM)" value={draft.roleKm} onChange={(v) => updateDraft({ roleKm: v })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Headline (EN)" value={draft.headlineEn} onChange={(v) => updateDraft({ headlineEn: v })} multiline />
              <Field label="Headline (KM)" value={draft.headlineKm} onChange={(v) => updateDraft({ headlineKm: v })} multiline />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Badge pill (EN)" value={draft.badgeEn} onChange={(v) => updateDraft({ badgeEn: v })} />
              <Field label="Badge pill (KM)" value={draft.badgeKm} onChange={(v) => updateDraft({ badgeKm: v })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status on photo (EN)" value={draft.statusEn} onChange={(v) => updateDraft({ statusEn: v })} />
              <Field label="Status on photo (KM)" value={draft.statusKm} onChange={(v) => updateDraft({ statusKm: v })} />
            </div>

            <div className="grid gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Photo</span>
              {draft.imageSrc ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className={`h-20 w-20 shrink-0 overflow-hidden rounded-full ring-4 ${TEAM_ACCENT_STYLES[draft.accent].ring}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={draft.imageSrc} alt="" className="h-full w-full object-cover" />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateDraft({ imageSrc: "" })}
                    className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700`}
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              <input
                type="text"
                value={draft.imageSrc}
                onChange={(e) => updateDraft({ imageSrc: e.target.value })}
                placeholder="Image URL or upload below"
                className={adminInputClass}
              />
              <label className={`${adminSecondaryBtnClass} inline-flex w-fit cursor-pointer ${uploadingImageId ? "opacity-60" : ""}`}>
                {uploadingImageId ? "Uploading…" : "Upload image"}
                <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} disabled={!!uploadingImageId} />
              </label>
              <Field label="Image alt" value={draft.imageAlt} onChange={(v) => updateDraft({ imageAlt: v })} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Accent</span>
                <select
                  value={draft.accent}
                  onChange={(e) => updateDraft({ accent: e.target.value as TeamMemberAccent })}
                  className={adminSelectClass}
                >
                  {TEAM_MEMBER_ACCENTS.map((accent) => (
                    <option key={accent} value={accent}>
                      {TEAM_ACCENT_STYLES[accent].label}
                    </option>
                  ))}
                </select>
              </label>
              <Field label="Sort order" value={draft.sortOrder} onChange={(v) => updateDraft({ sortOrder: v })} />
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-1 lg:items-end lg:pb-2">
                <input
                  type="checkbox"
                  checked={draft.isPublished}
                  onChange={(e) => updateDraft({ isPublished: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                Published on home page
              </label>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button type="button" onClick={handleSave} disabled={saving} className={`${adminPrimaryBtnClass} w-full sm:w-auto`}>
                {saving ? "Saving…" : isEditing ? "Save changes" : "Add member"}
              </button>
              {isEditing ? (
                <button type="button" onClick={resetForm} className={`${adminSecondaryBtnClass} w-full sm:w-auto`}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Current members ({sortedMembers.length})</h3>
          {sortedMembers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No team members yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {sortedMembers.map((member) => (
                <li
                  key={member.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ${TEAM_ACCENT_STYLES[member.accent].ring}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={member.imageSrc} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{member.nameEn}</p>
                      <p className="truncate text-xs text-slate-500">
                        {member.roleEn} · order {member.sortOrder}
                        {member.isPublished ? "" : " · hidden"}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(member)}
                      className={`${adminGhostActionClass} w-full border-slate-200 bg-white px-3 py-2 text-slate-800 sm:w-auto sm:px-2.5 sm:py-1`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteSheet(member.id)}
                      disabled={deleteBusy}
                      className={`${adminGhostActionClass} w-full border-red-200 bg-red-50 px-3 py-2 text-red-800 sm:w-auto sm:px-2.5 sm:py-1`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminCard>

    {deleteSheetOpen && deleteTarget ? (
      <div
        className="fixed inset-0 z-[100] flex flex-col justify-end"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-team-member-sheet-title"
      >
        <button
          type="button"
          className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
            deleteSheetEntered ? "opacity-100" : "opacity-0"
          }`}
          onClick={closeDeleteSheet}
          aria-label="Close panel"
        />
        <div
          className={`relative max-h-[min(90dvh,520px)] w-full overflow-y-auto rounded-t-[1.75rem] border border-slate-200 border-b-0 bg-white px-5 pb-8 pt-3 shadow-[0_-8px_40px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out ${
            deleteSheetEntered ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-slate-200" />
          <h3 id="delete-team-member-sheet-title" className="text-lg font-semibold text-slate-900">
            Delete this team member?
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            This removes the profile from the home page. This cannot be undone.
          </p>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <div className={`h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ${TEAM_ACCENT_STYLES[deleteTarget.accent].ring}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={deleteTarget.imageSrc} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{deleteTarget.nameEn}</p>
              <p className="truncate text-xs text-slate-500">{deleteTarget.roleEn}</p>
            </div>
          </div>
          {deleteSheetError ? (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {deleteSheetError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              disabled={deleteBusy}
              onClick={confirmDelete}
              className="w-full rounded-bl-xl rounded-tr-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 disabled:opacity-50 sm:w-auto"
            >
              {deleteBusy ? "Deleting…" : "Delete member"}
            </button>
            <button
              type="button"
              disabled={deleteBusy}
              onClick={closeDeleteSheet}
              className="w-full rounded-bl-xl rounded-tr-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    ) : null}
    </>
  );
}
