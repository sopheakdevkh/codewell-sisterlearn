"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AdminCard,
  AdminEmptyState,
  AdminSectionHeader,
  adminGhostActionClass,
  adminInputClass,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { Dropdown } from "@/components/ui/dropdown";
import { IconArrowDown, IconArrowUp, IconPlus } from "@/components/admin/admin-icons";
import { useLanguage } from "@/components/language-provider";
import {
  MATERIAL_TYPES,
  extractYouTubeVideoId,
  formatDuration,
  getYouTubeThumbnailUrl,
  parseDurationInput,
  pickLocalizedText,
  type MaterialTypeValue,
} from "@/lib/video-learning";
import type { AdminLessonDTO, SubjectDTO } from "@/lib/video-learning-db";

type StudentOption = {
  id: number;
  name: string;
  email: string;
};

type MaterialDraft = {
  titleEn: string;
  titleKm: string;
  materialType: MaterialTypeValue;
  fileUrl: string;
  fileSizeBytes: number | null;
};

type AssignmentDraft = {
  titleEn: string;
  titleKm: string;
  instructionsEn: string;
  instructionsKm: string;
  attachmentUrl: string;
  dueDaysAfterCompletion: string;
};

export type LessonEditorState =
  | { mode: "create"; key: number }
  | { mode: "edit"; lessonId: number; key: number }
  | null;

type AdminLessonsPanelProps = {
  subjects: SubjectDTO[];
  lessons: AdminLessonDTO[];
  students: StudentOption[];
  editorState: LessonEditorState;
  onOpenCreate: () => void;
  onOpenEdit: (lessonId: number) => void;
  onCloseEditor: () => void;
  onRefreshData: () => Promise<void>;
  onGoToSubjects: () => void;
  onFlash: (type: "success" | "error", text: string) => void;
};

function emptyMaterial(): MaterialDraft {
  return {
    titleEn: "",
    titleKm: "",
    materialType: "PDF",
    fileUrl: "",
    fileSizeBytes: null,
  };
}

function emptyAssignment(): AssignmentDraft {
  return {
    titleEn: "",
    titleKm: "",
    instructionsEn: "",
    instructionsKm: "",
    attachmentUrl: "",
    dueDaysAfterCompletion: "",
  };
}

export function AdminLessonsPanel({
  subjects,
  lessons,
  students,
  editorState,
  onOpenCreate,
  onOpenEdit,
  onCloseEditor,
  onRefreshData,
  onGoToSubjects,
  onFlash,
}: AdminLessonsPanelProps) {
  const { locale } = useLanguage();
  const [filterSubjectId, setFilterSubjectId] = useState<string>("all");
  const [filterChapterId, setFilterChapterId] = useState<string>("all");
  const [filterPublish, setFilterPublish] = useState<"all" | "published" | "draft">("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminLessonDTO | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const editingLesson = useMemo(() => {
    if (!editorState || editorState.mode !== "edit") return null;
    return lessons.find((l) => l.id === editorState.lessonId) ?? null;
  }, [editorState, lessons]);

  const filterChapters = useMemo(() => {
    if (filterSubjectId === "all") return [];
    return subjects.find((s) => String(s.id) === filterSubjectId)?.chapters ?? [];
  }, [subjects, filterSubjectId]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((l) => {
      if (filterSubjectId !== "all" && l.subjectId !== Number(filterSubjectId)) return false;
      if (filterChapterId !== "all" && l.chapterId !== Number(filterChapterId)) return false;
      if (filterPublish === "published" && !l.isPublished) return false;
      if (filterPublish === "draft" && l.isPublished) return false;
      return true;
    });
  }, [lessons, filterSubjectId, filterChapterId, filterPublish]);

  const lessonsByChapter = useMemo(() => {
    const map = new Map<number, AdminLessonDTO[]>();
    for (const lesson of filteredLessons) {
      const list = map.get(lesson.chapterId) ?? [];
      list.push(lesson);
      map.set(lesson.chapterId, list);
    }
    return map;
  }, [filteredLessons]);

  const handleTogglePublish = async (lesson: AdminLessonDTO) => {
    setBusyId(lesson.id);
    try {
      const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !lesson.isPublished }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not update publish status.");
        return;
      }
      onFlash(
        "success",
        !lesson.isPublished ? "Lesson published to students." : "Lesson unpublished (draft).",
      );
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleManualCompletion = async (lesson: AdminLessonDTO) => {
    setBusyId(lesson.id);
    try {
      const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowManualCompletion: !lesson.allowManualCompletion }),
      });
      if (!res.ok) {
        onFlash("error", "Could not update manual completion setting.");
        return;
      }
      onFlash(
        "success",
        !lesson.allowManualCompletion
          ? "Admin-approved manual completion enabled for this lesson."
          : "Manual completion disabled for this lesson.",
      );
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  const handleReorderInChapter = async (
    chapterLessons: AdminLessonDTO[],
    index: number,
    direction: "up" | "down",
  ) => {
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= chapterLessons.length) return;

    const allChapterLessons = lessons.filter((l) => l.chapterId === chapterLessons[0].chapterId);
    const reorderedIds = allChapterLessons.map((l) => l.id);
    const currentId = chapterLessons[index].id;
    const targetId = chapterLessons[swapIndex].id;
    const a = reorderedIds.indexOf(currentId);
    const b = reorderedIds.indexOf(targetId);
    if (a === -1 || b === -1) return;
    [reorderedIds[a], reorderedIds[b]] = [reorderedIds[b], reorderedIds[a]];

    setBusyId(currentId);
    try {
      const res = await fetch("/api/admin/lessons/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: chapterLessons[0].chapterId,
          orderedLessonIds: reorderedIds,
        }),
      });
      if (!res.ok) {
        onFlash("error", "Could not reorder lessons.");
        return;
      }
      onFlash("success", "Lesson order updated.");
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(`/api/admin/lessons/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        onFlash("error", "Could not delete lesson.");
        return;
      }
      onFlash("success", "Lesson deleted.");
      setDeleteTarget(null);
      await onRefreshData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {editorState ? (
        <LessonEditorCard
          key={editorState.key}
          subjects={subjects}
          students={students}
          initialLesson={editingLesson}
          onClose={onCloseEditor}
          onRefreshData={onRefreshData}
          onGoToSubjects={onGoToSubjects}
          onFlash={onFlash}
        />
      ) : null}

      <AdminCard>
        <AdminSectionHeader
          title="Video Lessons Manager"
          description="Create, edit, publish/unpublish, assign students, and reorder Grade 9 YouTube video lessons."
          action={
            <button type="button" onClick={onOpenCreate} className={adminPrimaryBtnClass}>
              <IconPlus className="mr-1.5 h-4 w-4" />
              New Lesson
            </button>
          }
        />

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <Dropdown
            aria-label="Filter by subject"
            value={filterSubjectId}
            onChange={(next) => {
              setFilterSubjectId(next);
              setFilterChapterId("all");
            }}
            options={[
              { value: "all", label: "All Subjects" },
              ...subjects.map((s) => ({
                value: String(s.id),
                label: pickLocalizedText(s.titleEn, s.titleKm, locale),
              })),
            ]}
          />

          <Dropdown
            aria-label="Filter by chapter"
            value={filterChapterId}
            onChange={setFilterChapterId}
            disabled={filterSubjectId === "all"}
            options={[
              { value: "all", label: "All Chapters" },
              ...filterChapters.map((c) => ({
                value: String(c.id),
                label: pickLocalizedText(c.titleEn, c.titleKm, locale),
              })),
            ]}
          />

          <Dropdown<"all" | "published" | "draft">
            aria-label="Filter by publish status"
            value={filterPublish}
            onChange={setFilterPublish}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "published", label: "Published Only" },
              { value: "draft", label: "Drafts Only" },
            ]}
          />
        </div>

        {filteredLessons.length === 0 ? (
          <AdminEmptyState message="No video lessons found. Click 'New Lesson' to add your first YouTube lesson." />
        ) : (
          <div className="space-y-5">
            {Array.from(lessonsByChapter.entries()).map(([chapId, chapterLessons]) => {
              const first = chapterLessons[0];
              return (
                <div
                  key={chapId}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                        {pickLocalizedText(first.subjectTitleEn, first.subjectTitleKm, locale)}
                      </p>
                      <h3 className="font-semibold text-slate-900">
                        {pickLocalizedText(first.chapterTitleEn, first.chapterTitleKm, locale)}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                      {chapterLessons.length} lesson{chapterLessons.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {chapterLessons.map((lesson, idx) => (
                      <li
                        key={lesson.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={lesson.thumbnailUrl}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-semibold text-slate-900">
                                {pickLocalizedText(lesson.titleEn, lesson.titleKm, locale)}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  lesson.isPublished
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {lesson.isPublished ? "Published" : "Draft"}
                              </span>
                              {lesson.allowManualCompletion ? (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                  Manual Fallback OK
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              YT: {lesson.youtubeVideoId} · {formatDuration(lesson.durationSeconds)} ·{" "}
                              {lesson.assignToAll
                                ? "All students"
                                : `${lesson.assignedStudentIds.length} assigned`}{" "}
                              · {lesson.materials.length} materials · {lesson.assignments.length} assignments
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0 || busyId !== null}
                            onClick={() => handleReorderInChapter(chapterLessons, idx, "up")}
                            title="Move up"
                            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
                          >
                            <IconArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === chapterLessons.length - 1 || busyId !== null}
                            onClick={() => handleReorderInChapter(chapterLessons, idx, "down")}
                            title="Move down"
                            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
                          >
                            <IconArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === lesson.id}
                            onClick={() => handleTogglePublish(lesson)}
                            className={`${adminGhostActionClass} ${
                              lesson.isPublished
                                ? "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
                                : "border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100"
                            }`}
                          >
                            {lesson.isPublished ? "Unpublish" : "Publish"}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === lesson.id}
                            onClick={() => handleToggleManualCompletion(lesson)}
                            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
                          >
                            {lesson.allowManualCompletion ? "Disable Manual" : "Allow Manual"}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenEdit(lesson.id)}
                            className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-800 hover:bg-slate-50`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lesson)}
                            className={`${adminGhostActionClass} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>

      {deleteTarget ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Delete Video Lesson?</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              This will permanently remove{" "}
              <span className="font-semibold text-slate-900">
                {pickLocalizedText(deleteTarget.titleEn, deleteTarget.titleKm, locale)}
              </span>{" "}
              along with its materials, assignments, and student progress records.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={adminSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleConfirmDelete}
                className="rounded-bl-xl rounded-tr-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busyId === deleteTarget.id ? "Deleting…" : "Delete Lesson"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function LessonEditorCard({
  subjects,
  students,
  initialLesson,
  onClose,
  onRefreshData,
  onGoToSubjects,
  onFlash,
}: {
  subjects: SubjectDTO[];
  students: StudentOption[];
  initialLesson: AdminLessonDTO | null;
  onClose: () => void;
  onRefreshData: () => Promise<void>;
  onGoToSubjects: () => void;
  onFlash: (type: "success" | "error", text: string) => void;
}) {
  const { locale } = useLanguage();
  const editingLessonId = initialLesson?.id ?? null;
  const [savingLesson, setSavingLesson] = useState(false);

  const [subjectId, setSubjectId] = useState(
    initialLesson ? String(initialLesson.subjectId) : subjects[0] ? String(subjects[0].id) : "",
  );
  const [chapterId, setChapterId] = useState(
    initialLesson
      ? String(initialLesson.chapterId)
      : subjects[0]?.chapters[0]
        ? String(subjects[0].chapters[0].id)
        : "",
  );
  const [titleEn, setTitleEn] = useState(initialLesson?.titleEn ?? "");
  const [titleKm, setTitleKm] = useState(initialLesson?.titleKm ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initialLesson?.descriptionEn ?? "");
  const [descriptionKm, setDescriptionKm] = useState(initialLesson?.descriptionKm ?? "");
  const [objectivesEnText, setObjectivesEnText] = useState(
    initialLesson ? initialLesson.objectivesEn.join("\n") : "",
  );
  const [objectivesKmText, setObjectivesKmText] = useState(
    initialLesson ? initialLesson.objectivesKm.join("\n") : "",
  );
  const [youtubeInput, setYoutubeInput] = useState(
    initialLesson ? initialLesson.youtubeInput || initialLesson.youtubeVideoId : "",
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initialLesson?.customThumbnailUrl ?? "");
  const [durationInput, setDurationInput] = useState(
    initialLesson ? String(initialLesson.durationSeconds) : "600",
  );
  const [isPublished, setIsPublished] = useState(initialLesson ? initialLesson.isPublished : true);
  const [assignToAll, setAssignToAll] = useState(initialLesson ? initialLesson.assignToAll : true);
  const [assignedStudentIds, setAssignedStudentIds] = useState<number[]>(
    initialLesson?.assignedStudentIds ?? [],
  );
  const [studentSearch, setStudentSearch] = useState("");
  const [allowManualCompletion, setAllowManualCompletion] = useState(
    initialLesson?.allowManualCompletion ?? false,
  );
  const [materials, setMaterials] = useState<MaterialDraft[]>(
    initialLesson
      ? initialLesson.materials.map((m) => ({
          titleEn: m.titleEn,
          titleKm: m.titleKm,
          materialType: m.materialType,
          fileUrl: m.fileUrl,
          fileSizeBytes: m.fileSizeBytes,
        }))
      : [],
  );
  const [assignments, setAssignments] = useState<AssignmentDraft[]>(
    initialLesson
      ? initialLesson.assignments.map((a) => ({
          titleEn: a.titleEn,
          titleKm: a.titleKm,
          instructionsEn: a.instructionsEn,
          instructionsKm: a.instructionsKm,
          attachmentUrl: a.attachmentUrl ?? "",
          dueDaysAfterCompletion:
            a.dueDaysAfterCompletion !== null && a.dueDaysAfterCompletion !== undefined
              ? String(a.dueDaysAfterCompletion)
              : "",
        }))
      : [],
  );

  const [checkingYoutube, setCheckingYoutube] = useState(false);
  const [youtubeCheckResult, setYoutubeCheckResult] = useState<{
    status: string;
    message?: string;
    embeddable: boolean;
  } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const selectedSubject = useMemo(
    () => subjects.find((s) => String(s.id) === subjectId) ?? subjects[0] ?? null,
    [subjects, subjectId],
  );
  const availableChapters = useMemo(
    () => selectedSubject?.chapters ?? [],
    [selectedSubject],
  );

  const parsedYouTubeId = extractYouTubeVideoId(youtubeInput);
  const parsedDuration = parseDurationInput(durationInput);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    );
  }, [students, studentSearch]);

  const handleVerifyYoutube = async () => {
    if (!youtubeInput.trim()) return;
    setCheckingYoutube(true);
    setYoutubeCheckResult(null);
    try {
      const res = await fetch(`/api/admin/youtube-check?v=${encodeURIComponent(youtubeInput.trim())}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setYoutubeCheckResult({
          status: "INVALID",
          embeddable: false,
          message: data?.error || "Invalid YouTube URL or ID.",
        });
        return;
      }
      setYoutubeCheckResult({
        status: data.status,
        embeddable: Boolean(data.embeddable),
        message: data.message,
      });
      if (!titleEn.trim() && typeof data.title === "string" && data.title.trim()) {
        setTitleEn(data.title.trim());
      }
      if (!thumbnailUrl.trim() && typeof data.thumbnailUrl === "string") {
        setThumbnailUrl(data.thumbnailUrl);
      }
    } finally {
      setCheckingYoutube(false);
    }
  };

  const handleFileUpload = async (
    file: File,
    uploadKey: string,
    onSuccess: (url: string, size: number) => void,
  ) => {
    setUploadingKey(uploadKey);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "File upload failed.");
        return;
      }
      onSuccess(data.url, typeof data.size === "number" ? data.size : file.size);
    } finally {
      setUploadingKey(null);
    }
  };

  const handleThumbnailFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleFileUpload(file, "thumbnail", (url) => setThumbnailUrl(url));
    e.target.value = "";
  };

  const handleSaveLesson = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) {
      onFlash("error", "Create a Grade 9 subject and chapter first.");
      return;
    }

    const effectiveChapterId = availableChapters.some((c) => String(c.id) === chapterId)
      ? Number(chapterId)
      : availableChapters[0]?.id;

    if (!effectiveChapterId) {
      onFlash("error", "Create a chapter inside the selected subject first.");
      return;
    }

    if (!parsedYouTubeId) {
      onFlash("error", "Please enter a valid YouTube URL or 11-character video ID.");
      return;
    }

    if (!parsedDuration) {
      onFlash("error", "Enter a valid duration in seconds or MM:SS format (e.g. 600 or 10:00).");
      return;
    }

    setSavingLesson(true);
    try {
      const payload = {
        subjectId: selectedSubject.id,
        chapterId: effectiveChapterId,
        titleEn: titleEn.trim(),
        titleKm: titleKm.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionKm: descriptionKm.trim(),
        objectivesEn: objectivesEnText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean),
        objectivesKm: objectivesKmText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean),
        youtubeInput: youtubeInput.trim(),
        thumbnailUrl: thumbnailUrl.trim() || null,
        durationSeconds: parsedDuration,
        isPublished,
        assignToAll,
        assignedStudentIds,
        allowManualCompletion,
        materials,
        assignments: assignments.map((a) => ({
          ...a,
          dueDaysAfterCompletion: a.dueDaysAfterCompletion.trim()
            ? Number(a.dueDaysAfterCompletion)
            : null,
        })),
      };

      const endpoint = editingLessonId
        ? `/api/admin/lessons/${editingLessonId}`
        : "/api/admin/lessons";
      const method = editingLessonId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not save lesson.");
        return;
      }

      onFlash(
        "success",
        editingLessonId ? "Video lesson updated." : "Video lesson created.",
      );
      onClose();
      await onRefreshData();
    } finally {
      setSavingLesson(false);
    }
  };

  return (
    <AdminCard padding="lg">
      <AdminSectionHeader
        title={editingLessonId ? "Edit Video Lesson" : "Create Video Lesson"}
        description="Configure Khmer & English content, YouTube video source, duration, materials, assignments, and student access."
        action={
          <button type="button" onClick={onClose} className={adminSecondaryBtnClass}>
            Close Editor
          </button>
        }
      />

      {subjects.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Create a Subject &amp; Chapter first</p>
          <p className="mt-1">
            Grade 9 lessons are organized by Subject and Chapter. Add at least one subject and chapter first.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToSubjects();
            }}
            className={`${adminPrimaryBtnClass} mt-3`}
          >
            Go to Subjects &amp; Chapters
          </button>
        </div>
      ) : (
        <form onSubmit={handleSaveLesson} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Subject
              </span>
              <Dropdown
                value={selectedSubject ? String(selectedSubject.id) : ""}
                onChange={(next) => {
                  const nextSubj = subjects.find((s) => String(s.id) === next);
                  setSubjectId(next);
                  setChapterId(nextSubj?.chapters[0] ? String(nextSubj.chapters[0].id) : "");
                }}
                placeholder="Select subject"
                emptyMessage="No subjects yet — create one first"
                options={subjects.map((s) => ({
                  value: String(s.id),
                  label: pickLocalizedText(s.titleEn, s.titleKm, locale),
                }))}
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Chapter
              </span>
              <Dropdown
                value={
                  availableChapters.some((c) => String(c.id) === chapterId)
                    ? chapterId
                    : availableChapters[0]?.id
                      ? String(availableChapters[0].id)
                      : ""
                }
                onChange={setChapterId}
                placeholder={
                  availableChapters.length === 0
                    ? "No chapters in this subject — create one first"
                    : "Select chapter"
                }
                emptyMessage="No chapters in this subject — create one first"
                options={availableChapters.map((c) => ({
                  value: String(c.id),
                  label: pickLocalizedText(c.titleEn, c.titleKm, locale),
                }))}
              />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              YouTube Video &amp; Duration
            </h3>
            <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={youtubeInput}
                    onChange={(e) => {
                      setYoutubeInput(e.target.value);
                      setYoutubeCheckResult(null);
                    }}
                    placeholder="Paste YouTube URL (e.g. https://youtu.be/...) or 11-char ID"
                    className={`${adminInputClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyYoutube}
                    disabled={checkingYoutube || !youtubeInput.trim()}
                    className={adminSecondaryBtnClass}
                  >
                    {checkingYoutube ? "Checking…" : "Verify Video"}
                  </button>
                </div>
                {parsedYouTubeId ? (
                  <p className="text-xs text-emerald-700">
                    Extracted YouTube Video ID: <span className="font-mono font-bold">{parsedYouTubeId}</span>
                  </p>
                ) : youtubeInput.trim() ? (
                  <p className="text-xs text-red-600">
                    Invalid YouTube URL or 11-character video ID.
                  </p>
                ) : null}

                {youtubeCheckResult ? (
                  <div
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      youtubeCheckResult.embeddable
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {youtubeCheckResult.message || `Video status: ${youtubeCheckResult.status}`}
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Duration (seconds or MM:SS)
                    </span>
                    <input
                      type="text"
                      value={durationInput}
                      onChange={(e) => setDurationInput(e.target.value)}
                      placeholder="e.g. 600 or 10:00"
                      className={adminInputClass}
                    />
                    {parsedDuration ? (
                      <span className="text-[11px] text-slate-500">
                        Formatted: {formatDuration(parsedDuration)} · 90% completion threshold:{" "}
                        {formatDuration(Math.ceil(parsedDuration * 0.9))}
                      </span>
                    ) : null}
                  </label>

                  <div className="grid gap-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Custom Thumbnail URL / Upload
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={thumbnailUrl}
                        onChange={(e) => setThumbnailUrl(e.target.value)}
                        placeholder="Optional — uses YouTube thumbnail"
                        className={adminInputClass}
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        {uploadingKey === "thumbnail" ? "…" : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleThumbnailFileChange}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                {thumbnailUrl.trim() || parsedYouTubeId ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbnailUrl.trim() || getYouTubeThumbnailUrl(parsedYouTubeId!, "mq")}
                    alt="Thumbnail preview"
                    className="aspect-video h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center text-xs text-slate-400">
                    Thumbnail preview
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                English Content
              </p>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Title (EN)</span>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Solving Quadratic Equations by Factoring"
                  className={adminInputClass}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Description (EN)</span>
                <textarea
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  placeholder="Explain what students will learn in this lesson..."
                  className={adminTextareaClass}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  Learning Objectives (EN — one per line)
                </span>
                <textarea
                  value={objectivesEnText}
                  onChange={(e) => setObjectivesEnText(e.target.value)}
                  placeholder={"Identify standard quadratic form\nFactor simple trinomials"}
                  className={adminTextareaClass}
                />
              </label>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Khmer Content (ភាសាខ្មែរ)
              </p>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Title (KM)</span>
                <input
                  type="text"
                  value={titleKm}
                  onChange={(e) => setTitleKm(e.target.value)}
                  placeholder="ការដោះស្រាយសមីការដឺក្រេទី២"
                  className={adminInputClass}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">Description (KM)</span>
                <textarea
                  value={descriptionKm}
                  onChange={(e) => setDescriptionKm(e.target.value)}
                  placeholder="ពណ៌នាអំពីខ្លឹមសារមេរៀន..."
                  className={adminTextareaClass}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  Learning Objectives (KM — មួយបន្ទាត់មួយគោលបំណង)
                </span>
                <textarea
                  value={objectivesKmText}
                  onChange={(e) => setObjectivesKmText(e.target.value)}
                  placeholder={"ស្គាល់ទម្រង់ទូទៅនៃសមីការដឺក្រេទី២"}
                  className={adminTextareaClass}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Learning Materials</h3>
                <p className="text-xs text-slate-500">
                  Attach downloadable PDFs, worksheets, slides, or external reading links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMaterials((prev) => [...prev, emptyMaterial()])}
                className={adminSecondaryBtnClass}
              >
                + Add Material
              </button>
            </div>

            {materials.length > 0 ? (
              <div className="mt-3 space-y-3">
                {materials.map((mat, index) => (
                  <div
                    key={index}
                    className="grid gap-2.5 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <input
                      type="text"
                      value={mat.titleEn}
                      onChange={(e) =>
                        setMaterials((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, titleEn: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Title (EN)"
                      className={adminInputClass}
                    />
                    <input
                      type="text"
                      value={mat.titleKm}
                      onChange={(e) =>
                        setMaterials((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, titleKm: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Title (KM)"
                      className={adminInputClass}
                    />
                    <Dropdown<MaterialTypeValue>
                      aria-label="Material type"
                      value={mat.materialType}
                      onChange={(next) =>
                        setMaterials((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, materialType: next } : item,
                          ),
                        )
                      }
                      options={MATERIAL_TYPES.map((type) => ({ value: type, label: type }))}
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={mat.fileUrl}
                        onChange={(e) =>
                          setMaterials((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, fileUrl: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="File URL or upload"
                        className={adminInputClass}
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                        {uploadingKey === `mat-${index}` ? "…" : "File"}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await handleFileUpload(file, `mat-${index}`, (url, size) => {
                              setMaterials((prev) =>
                                prev.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        fileUrl: url,
                                        fileSizeBytes: size,
                                        titleEn: item.titleEn || file.name,
                                      }
                                    : item,
                                ),
                              );
                            });
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setMaterials((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="rounded-xl border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Lesson Assignments (Unlocked after Completion)
                </h3>
                <p className="text-xs text-slate-500">
                  Students can view instructions and submit responses once this lesson is marked Completed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignments((prev) => [...prev, emptyAssignment()])}
                className={adminSecondaryBtnClass}
              >
                + Add Assignment
              </button>
            </div>

            {assignments.length > 0 ? (
              <div className="mt-3 space-y-3">
                {assignments.map((asg, index) => (
                  <div
                    key={index}
                    className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        value={asg.titleEn}
                        onChange={(e) =>
                          setAssignments((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, titleEn: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Assignment Title (EN)"
                        className={adminInputClass}
                      />
                      <input
                        type="text"
                        value={asg.titleKm}
                        onChange={(e) =>
                          setAssignments((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, titleKm: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Assignment Title (KM)"
                        className={adminInputClass}
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min="0"
                          value={asg.dueDaysAfterCompletion}
                          onChange={(e) =>
                            setAssignments((prev) =>
                              prev.map((item, i) =>
                                i === index
                                  ? { ...item, dueDaysAfterCompletion: e.target.value }
                                  : item,
                              ),
                            )
                          }
                          placeholder="Due days (opt)"
                          className={adminInputClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setAssignments((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <textarea
                        value={asg.instructionsEn}
                        onChange={(e) =>
                          setAssignments((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, instructionsEn: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Instructions (EN)"
                        className={adminTextareaClass}
                      />
                      <textarea
                        value={asg.instructionsKm}
                        onChange={(e) =>
                          setAssignments((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, instructionsKm: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Instructions (KM)"
                        className={adminTextareaClass}
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={asg.attachmentUrl}
                        onChange={(e) =>
                          setAssignments((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, attachmentUrl: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Optional worksheet URL or upload file"
                        className={adminInputClass}
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                        {uploadingKey === `asg-${index}` ? "…" : "Upload"}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await handleFileUpload(file, `asg-${index}`, (url) => {
                              setAssignments((prev) =>
                                prev.map((item, i) =>
                                  i === index ? { ...item, attachmentUrl: url } : item,
                                ),
                              );
                            });
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Visibility &amp; Completion Rules
              </h3>
              <label className="flex items-start gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                <span>
                  <span className="font-semibold text-slate-900">Publish Lesson</span>
                  <span className="block text-xs text-slate-500">
                    Published lessons are visible to assigned Grade 9 students immediately.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allowManualCompletion}
                  onChange={(e) => setAllowManualCompletion(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                <span>
                  <span className="font-semibold text-slate-900">
                    Allow Admin-Approved Manual Completion
                  </span>
                  <span className="block text-xs text-slate-500">
                    When enabled, students can manually mark this lesson completed if YouTube playback tracking is unavailable.
                  </span>
                </span>
              </label>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-900">Student Assignment</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2 font-medium text-slate-800">
                  <input
                    type="radio"
                    name="assignMode"
                    checked={assignToAll}
                    onChange={() => setAssignToAll(true)}
                  />
                  All Approved Students
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-800">
                  <input
                    type="radio"
                    name="assignMode"
                    checked={!assignToAll}
                    onChange={() => setAssignToAll(false)}
                  />
                  Individual Students
                </label>
              </div>

              {!assignToAll ? (
                <div className="space-y-2">
                  <input
                    type="search"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Filter students by name or email…"
                    className={adminInputClass}
                  />
                  <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                    {filteredStudents.length === 0 ? (
                      <p className="p-2 text-xs text-slate-500">No students match.</p>
                    ) : (
                      filteredStudents.map((student) => {
                        const checked = assignedStudentIds.includes(student.id);
                        return (
                          <label
                            key={student.id}
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-brand-50"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setAssignedStudentIds((prev) =>
                                  checked
                                    ? prev.filter((id) => id !== student.id)
                                    : [...prev, student.id],
                                )
                              }
                            />
                            <span className="font-medium text-slate-900">{student.name}</span>
                            <span className="text-slate-500">({student.email})</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={savingLesson} className={adminPrimaryBtnClass}>
              {savingLesson
                ? "Saving Lesson…"
                : editingLessonId
                  ? "Save Changes"
                  : "Create Video Lesson"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className={adminSecondaryBtnClass}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </AdminCard>
  );
}
