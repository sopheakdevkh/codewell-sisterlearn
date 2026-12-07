"use client";

import { useState, type FormEvent } from "react";
import {
  AdminCard,
  AdminEmptyState,
  AdminSectionHeader,
  adminGhostActionClass,
  adminInputClass,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
} from "@/components/admin/admin-ui";
import { Dropdown } from "@/components/ui/dropdown";
import { useLanguage } from "@/components/language-provider";
import { pickLocalizedText } from "@/lib/video-learning";
import type { SubjectDTO } from "@/lib/video-learning-db";

type AdminSubjectsPanelProps = {
  subjects: SubjectDTO[];
  onRefreshData: () => Promise<void>;
  onFlash: (type: "success" | "error", text: string) => void;
};

export function AdminSubjectsPanel({
  subjects,
  onRefreshData,
  onFlash,
}: AdminSubjectsPanelProps) {
  const { locale } = useLanguage();
  const [submittingSubject, setSubmittingSubject] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<number | null>(null);
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectTitleEn, setSubjectTitleEn] = useState("");
  const [subjectTitleKm, setSubjectTitleKm] = useState("");
  const [subjectDescEn, setSubjectDescEn] = useState("");
  const [subjectDescKm, setSubjectDescKm] = useState("");
  const [subjectSortOrder, setSubjectSortOrder] = useState("0");

  const [submittingChapter, setSubmittingChapter] = useState(false);
  const [editingChapterId, setEditingChapterId] = useState<number | null>(null);
  const [chapterSubjectId, setChapterSubjectId] = useState(
    subjects[0]?.id ? String(subjects[0].id) : "",
  );
  const [chapterTitleEn, setChapterTitleEn] = useState("");
  const [chapterTitleKm, setChapterTitleKm] = useState("");
  const [chapterDescEn, setChapterDescEn] = useState("");
  const [chapterDescKm, setChapterDescKm] = useState("");
  const [chapterSortOrder, setChapterSortOrder] = useState("0");
  const [busyId, setBusyId] = useState<string | null>(null);

  const effectiveChapterSubjectId =
    subjects.some((s) => String(s.id) === chapterSubjectId)
      ? chapterSubjectId
      : subjects[0]?.id
        ? String(subjects[0].id)
        : "";

  const resetSubjectForm = () => {
    setEditingSubjectId(null);
    setSubjectCode("");
    setSubjectTitleEn("");
    setSubjectTitleKm("");
    setSubjectDescEn("");
    setSubjectDescKm("");
    setSubjectSortOrder(String(subjects.length));
  };

  const resetChapterForm = () => {
    setEditingChapterId(null);
    setChapterTitleEn("");
    setChapterTitleKm("");
    setChapterDescEn("");
    setChapterDescKm("");
    setChapterSortOrder("0");
  };

  const handleSaveSubject = async (e: FormEvent) => {
    e.preventDefault();
    if (!subjectTitleEn.trim() && !subjectTitleKm.trim()) {
      onFlash("error", "Enter a subject title in English or Khmer.");
      return;
    }

    setSubmittingSubject(true);
    try {
      const endpoint = editingSubjectId
        ? `/api/admin/subjects/${editingSubjectId}`
        : "/api/admin/subjects";
      const method = editingSubjectId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: subjectCode.trim(),
          titleEn: subjectTitleEn.trim(),
          titleKm: subjectTitleKm.trim(),
          descriptionEn: subjectDescEn.trim(),
          descriptionKm: subjectDescKm.trim(),
          sortOrder: Number(subjectSortOrder) || 0,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not save subject.");
        return;
      }

      onFlash("success", editingSubjectId ? "Subject updated." : "Subject created.");
      resetSubjectForm();
      await onRefreshData();
    } finally {
      setSubmittingSubject(false);
    }
  };

  const handleSaveChapter = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectiveChapterSubjectId) {
      onFlash("error", "Create or select a subject first.");
      return;
    }
    if (!chapterTitleEn.trim() && !chapterTitleKm.trim()) {
      onFlash("error", "Enter a chapter title in English or Khmer.");
      return;
    }

    setSubmittingChapter(true);
    try {
      const endpoint = editingChapterId
        ? `/api/admin/chapters/${editingChapterId}`
        : "/api/admin/chapters";
      const method = editingChapterId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: Number(effectiveChapterSubjectId),
          titleEn: chapterTitleEn.trim(),
          titleKm: chapterTitleKm.trim(),
          descriptionEn: chapterDescEn.trim(),
          descriptionKm: chapterDescKm.trim(),
          sortOrder: Number(chapterSortOrder) || 0,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not save chapter.");
        return;
      }

      onFlash("success", editingChapterId ? "Chapter updated." : "Chapter created.");
      resetChapterForm();
      await onRefreshData();
    } finally {
      setSubmittingChapter(false);
    }
  };

  const handleDeleteSubject = async (subjectId: number) => {
    setBusyId(`subject-${subjectId}`);
    try {
      const res = await fetch(`/api/admin/subjects/${subjectId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not delete subject.");
        return;
      }
      onFlash("success", "Subject deleted.");
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteChapter = async (chapterId: number) => {
    setBusyId(`chapter-${chapterId}`);
    try {
      const res = await fetch(`/api/admin/chapters/${chapterId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not delete chapter.");
        return;
      }
      onFlash("success", "Chapter deleted.");
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <AdminCard>
          <AdminSectionHeader
            title={editingSubjectId ? "Edit Grade 9 Subject" : "Create Grade 9 Subject"}
            description="Organize Grade 9 video lessons by subject with English and Khmer titles."
          />
          <form onSubmit={handleSaveSubject} className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Subject Code
              </span>
              <input
                type="text"
                value={subjectCode}
                disabled={Boolean(editingSubjectId)}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="e.g. MATH-9"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sort Order
              </span>
              <input
                type="number"
                value={subjectSortOrder}
                onChange={(e) => setSubjectSortOrder(e.target.value)}
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Title (English)
              </span>
              <input
                type="text"
                value={subjectTitleEn}
                onChange={(e) => setSubjectTitleEn(e.target.value)}
                placeholder="Mathematics Grade 9"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Title (Khmer)
              </span>
              <input
                type="text"
                value={subjectTitleKm}
                onChange={(e) => setSubjectTitleKm(e.target.value)}
                placeholder="គណិតវិទ្យា ថ្នាក់ទី៩"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description (English)
              </span>
              <input
                type="text"
                value={subjectDescEn}
                onChange={(e) => setSubjectDescEn(e.target.value)}
                placeholder="Algebra & Geometry core topics"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description (Khmer)
              </span>
              <input
                type="text"
                value={subjectDescKm}
                onChange={(e) => setSubjectDescKm(e.target.value)}
                placeholder="ពិជគណិត និងធរណីមាត្រ"
                className={adminInputClass}
              />
            </label>
            <div className="flex flex-wrap gap-2 pt-1 sm:col-span-2">
              <button type="submit" disabled={submittingSubject} className={adminPrimaryBtnClass}>
                {submittingSubject
                  ? "Saving…"
                  : editingSubjectId
                    ? "Save Subject"
                    : "Create Subject"}
              </button>
              {editingSubjectId ? (
                <button
                  type="button"
                  onClick={resetSubjectForm}
                  className={adminSecondaryBtnClass}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </AdminCard>

        <AdminCard>
          <AdminSectionHeader
            title={editingChapterId ? "Edit Chapter" : "Create Chapter"}
            description="Group video lessons into ordered chapters under each subject."
          />
          <form onSubmit={handleSaveChapter} className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1 sm:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Subject
              </span>
              <Dropdown
                value={effectiveChapterSubjectId}
                disabled={Boolean(editingChapterId)}
                onChange={setChapterSubjectId}
                placeholder={subjects.length === 0 ? "Create a subject first" : "Select subject"}
                emptyMessage="Create a subject first"
                options={subjects.map((subject) => ({
                  value: String(subject.id),
                  label: `${pickLocalizedText(subject.titleEn, subject.titleKm, locale)} (${subject.code})`,
                }))}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Chapter Title (English)
              </span>
              <input
                type="text"
                value={chapterTitleEn}
                onChange={(e) => setChapterTitleEn(e.target.value)}
                placeholder="Chapter 1: Quadratic Equations"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Chapter Title (Khmer)
              </span>
              <input
                type="text"
                value={chapterTitleKm}
                onChange={(e) => setChapterTitleKm(e.target.value)}
                placeholder="ជំពូកទី១៖ សមីការដឺក្រេទី២"
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description (English)
              </span>
              <input
                type="text"
                value={chapterDescEn}
                onChange={(e) => setChapterDescEn(e.target.value)}
                className={adminInputClass}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sort Order
              </span>
              <input
                type="number"
                value={chapterSortOrder}
                onChange={(e) => setChapterSortOrder(e.target.value)}
                className={adminInputClass}
              />
            </label>
            <div className="flex flex-wrap gap-2 pt-1 sm:col-span-2">
              <button
                type="submit"
                disabled={submittingChapter || subjects.length === 0}
                className={adminPrimaryBtnClass}
              >
                {submittingChapter
                  ? "Saving…"
                  : editingChapterId
                    ? "Save Chapter"
                    : "Create Chapter"}
              </button>
              {editingChapterId ? (
                <button
                  type="button"
                  onClick={resetChapterForm}
                  className={adminSecondaryBtnClass}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </AdminCard>
      </div>

      <AdminCard>
        <AdminSectionHeader
          title="Grade 9 Curriculum Structure"
          description="All configured subjects and chapters."
        />
        {subjects.length === 0 ? (
          <AdminEmptyState message="No subjects yet. Create your first Grade 9 subject above." />
        ) : (
          <div className="space-y-4">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                      {subject.code}
                    </span>
                    <h3 className="mt-1.5 font-semibold text-slate-900">
                      {subject.titleEn}
                      {subject.titleKm && subject.titleKm !== subject.titleEn
                        ? ` / ${subject.titleKm}`
                        : ""}
                    </h3>
                    {subject.descriptionEn ? (
                      <p className="mt-0.5 text-xs text-slate-500">{subject.descriptionEn}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSubjectId(subject.id);
                        setSubjectCode(subject.code);
                        setSubjectTitleEn(subject.titleEn);
                        setSubjectTitleKm(subject.titleKm);
                        setSubjectDescEn(subject.descriptionEn);
                        setSubjectDescKm(subject.descriptionKm);
                        setSubjectSortOrder(String(subject.sortOrder));
                      }}
                      className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === `subject-${subject.id}`}
                      onClick={() => handleDeleteSubject(subject.id)}
                      className={`${adminGhostActionClass} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {subject.chapters.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No chapters in this subject yet.</p>
                ) : (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {subject.chapters.map((chapter) => (
                      <li
                        key={chapter.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {chapter.titleEn}
                          </p>
                          {chapter.titleKm && chapter.titleKm !== chapter.titleEn ? (
                            <p className="truncate text-xs text-slate-500">{chapter.titleKm}</p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingChapterId(chapter.id);
                              setChapterSubjectId(String(subject.id));
                              setChapterTitleEn(chapter.titleEn);
                              setChapterTitleKm(chapter.titleKm);
                              setChapterDescEn(chapter.descriptionEn);
                              setChapterDescKm(chapter.descriptionKm);
                              setChapterSortOrder(String(chapter.sortOrder));
                            }}
                            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === `chapter-${chapter.id}`}
                            onClick={() => handleDeleteChapter(chapter.id)}
                            className={`${adminGhostActionClass} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}

