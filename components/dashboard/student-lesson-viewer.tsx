"use client";

import { useState, type FormEvent } from "react";
import {
  IconBookmark,
  IconCheckCircle,
  IconChevronLeft,
  IconChevronRight,
  IconClipboard,
  IconFileText,
} from "@/components/admin/admin-icons";
import {
  AdminCard,
  LessonProgressBadge,
  adminInputClass,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { YouTubeLessonPlayer } from "@/components/dashboard/youtube-lesson-player";
import { useLanguage } from "@/components/language-provider";
import {
  canStudentCompleteLesson,
  formatDuration,
  isEligibleForCompletion,
  pickLocalizedList,
  pickLocalizedText,
} from "@/lib/video-learning";
import type { StudentLessonDTO } from "@/lib/video-learning-db";

type StudentLessonViewerProps = {
  lesson: StudentLessonDTO;
  dataSaver: boolean;
  onBack: () => void;
  onSelectLesson: (lessonId: number) => void;
  onSyncProgress: (
    lessonId: number,
    payload: {
      watchedSeconds?: number;
      lastPositionSeconds?: number;
      trackingAvailable?: boolean;
      manualCompletionRequested?: boolean;
      manualCompletionReason?: string;
    },
  ) => Promise<void>;
  onCompleteLesson: (lessonId: number) => Promise<void>;
  onToggleBookmark: (lessonId: number) => Promise<void>;
  onRefreshLesson: (lessonId: number) => Promise<void>;
  onFlash: (type: "success" | "error", text: string) => void;
};

export function StudentLessonViewer({
  lesson,
  dataSaver,
  onBack,
  onSelectLesson,
  onSyncProgress,
  onCompleteLesson,
  onToggleBookmark,
  onRefreshLesson,
  onFlash,
}: StudentLessonViewerProps) {
  const { locale, t } = useLanguage();
  const [completing, setCompleting] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [requestingManual, setRequestingManual] = useState(false);
  const [manualReason, setManualReason] = useState("");
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<number | null>(null);
  const [submissionTexts, setSubmissionTexts] = useState<Record<number, string>>({});
  const [submissionFiles, setSubmissionFiles] = useState<Record<number, string>>({});
  const [uploadingAssignmentId, setUploadingAssignmentId] = useState<number | null>(null);

  const title = pickLocalizedText(lesson.titleEn, lesson.titleKm, locale);
  const description = pickLocalizedText(lesson.descriptionEn, lesson.descriptionKm, locale);
  const subjectTitle = pickLocalizedText(lesson.subjectTitleEn, lesson.subjectTitleKm, locale);
  const chapterTitle = pickLocalizedText(lesson.chapterTitleEn, lesson.chapterTitleKm, locale);
  const objectives = pickLocalizedList(lesson.objectivesEn, lesson.objectivesKm, locale);

  const isCompleted = lesson.progress.status === "COMPLETED";
  const thresholdMet = isEligibleForCompletion(
    lesson.progress.watchedSeconds,
    lesson.durationSeconds,
  );
  const completionAbility = canStudentCompleteLesson({
    watchedSeconds: lesson.progress.watchedSeconds,
    durationSeconds: lesson.durationSeconds,
    trackingAvailable: lesson.progress.trackingAvailable,
    allowManualCompletion: lesson.allowManualCompletion,
    manualCompletionApproved: lesson.progress.manualCompletionApproved,
  });

  const handleComplete = async () => {
    setCompleting(true);
    try {
      await onCompleteLesson(lesson.id);
    } finally {
      setCompleting(false);
    }
  };

  const handleRequestManual = async () => {
    setRequestingManual(true);
    try {
      await onSyncProgress(lesson.id, {
        trackingAvailable: false,
        manualCompletionRequested: true,
        manualCompletionReason:
          manualReason.trim() || "YouTube player tracking unavailable on device/network.",
      });
      onFlash("success", "Manual completion request sent to administrator.");
    } finally {
      setRequestingManual(false);
    }
  };

  const handleAssignmentSubmit = async (e: FormEvent, assignmentId: number) => {
    e.preventDefault();
    const text = (submissionTexts[assignmentId] ?? "").trim();
    const attachmentUrl = (submissionFiles[assignmentId] ?? "").trim();

    if (!text && !attachmentUrl) {
      onFlash("error", "Enter a response or upload a file before submitting.");
      return;
    }

    setSubmittingAssignmentId(assignmentId);
    try {
      const res = await fetch(
        `/api/lessons/${lesson.id}/assignments/${assignmentId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            submissionText: text,
            attachmentUrl: attachmentUrl || null,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not submit assignment.");
        return;
      }
      onFlash("success", "Assignment submitted successfully.");
      await onRefreshLesson(lesson.id);
    } finally {
      setSubmittingAssignmentId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <IconChevronLeft className="h-4 w-4" />
          {t.student.player.backToLessons}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={bookmarkBusy}
            onClick={async () => {
              setBookmarkBusy(true);
              try {
                await onToggleBookmark(lesson.id);
              } finally {
                setBookmarkBusy(false);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              lesson.isBookmarked
                ? "border-amber-300 bg-amber-50 text-amber-800"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <IconBookmark className="h-4 w-4" filled={lesson.isBookmarked} />
            {lesson.isBookmarked ? t.student.player.bookmarkSaved : t.student.player.bookmarkAdd}
          </button>

          <button
            type="button"
            disabled={!lesson.previousLessonId}
            onClick={() => lesson.previousLessonId && onSelectLesson(lesson.previousLessonId)}
            className={adminSecondaryBtnClass}
          >
            <IconChevronLeft className="mr-1 h-4 w-4" />
            {t.student.player.previousLesson}
          </button>
          <button
            type="button"
            disabled={!lesson.nextLessonId}
            onClick={() => lesson.nextLessonId && onSelectLesson(lesson.nextLessonId)}
            className={adminSecondaryBtnClass}
          >
            {t.student.player.nextLesson}
            <IconChevronRight className="ml-1 h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Player + Lesson Summary */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <YouTubeLessonPlayer
            key={lesson.id}
            lessonId={lesson.id}
            youtubeVideoId={lesson.youtubeVideoId}
            thumbnailUrl={lesson.thumbnailUrl}
            durationSeconds={lesson.durationSeconds}
            initialWatchedSeconds={lesson.progress.watchedSeconds}
            initialPositionSeconds={lesson.progress.lastPositionSeconds}
            dataSaver={dataSaver}
            onSyncProgress={async (payload) => {
              await onSyncProgress(lesson.id, payload);
            }}
            onTrackingUnavailable={() => {
              // Progress panel below updates cleanly once trackingAvailable becomes false
            }}
          />

          <AdminCard padding="md">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                  {subjectTitle} · {chapterTitle}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-slate-900 sm:text-2xl">
                  {title}
                </h2>
              </div>
              <LessonProgressBadge
                status={lesson.progress.status}
                label={t.student.status[lesson.progress.status]}
              />
            </div>

            {description ? (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            ) : null}

            {objectives.length > 0 ? (
              <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-800">
                  {t.student.player.objectivesTitle}
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                  {objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </AdminCard>
        </div>

        {/* Right Column: Progress, Completion, Materials, Assignments */}
        <div className="space-y-4">
          <AdminCard padding="md">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {t.student.player.watchedProgress}
              </h3>
              <span className="text-sm font-bold text-brand-700">
                {lesson.progress.completionPercentage.toFixed(0)}%
              </span>
            </div>

            <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCompleted ? "bg-emerald-600" : "bg-brand-500"
                }`}
                style={{ width: `${Math.min(100, lesson.progress.completionPercentage)}%` }}
              />
              {/* 90% threshold marker */}
              <div
                className="absolute inset-y-0 w-0.5 bg-amber-500"
                style={{ left: "90%" }}
                title="90% completion requirement"
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>
                {formatDuration(lesson.progress.watchedSeconds)} /{" "}
                {formatDuration(lesson.durationSeconds)}
              </span>
              <span>
                Resume: {formatDuration(lesson.progress.lastPositionSeconds)}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {isCompleted ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800">
                  <IconCheckCircle className="h-5 w-5 text-emerald-600" />
                  <span>{t.student.player.completedBadge}</span>
                </div>
              ) : completionAbility.allowed ? (
                <>
                  <p className="text-xs font-medium text-brand-700">
                    {completionAbility.mode === "MANUAL"
                      ? t.student.player.manualAvailableHint
                      : t.student.player.eligibleReady}
                  </p>
                  <button
                    type="button"
                    disabled={completing}
                    onClick={handleComplete}
                    className={`${adminPrimaryBtnClass} w-full`}
                  >
                    {completing
                      ? t.student.player.markingCompleted
                      : completionAbility.mode === "MANUAL"
                        ? t.student.player.manualCompleteBtn
                        : t.student.player.markCompleted}
                  </button>
                </>
              ) : !lesson.progress.trackingAvailable ? (
                <div className="space-y-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  {lesson.progress.manualCompletionRequested ? (
                    <p className="font-semibold">{t.student.player.manualRequestedBadge}</p>
                  ) : (
                    <>
                      <p className="font-semibold">
                        Playback tracking is unavailable on this video or connection.
                      </p>
                      <input
                        type="text"
                        value={manualReason}
                        onChange={(e) => setManualReason(e.target.value)}
                        placeholder="Optional note for teacher (e.g. watched on YouTube app)"
                        className={adminInputClass}
                      />
                      <button
                        type="button"
                        disabled={requestingManual}
                        onClick={handleRequestManual}
                        className="w-full rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                      >
                        {requestingManual
                          ? "Sending request…"
                          : t.student.player.requestManualBtn}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-600">{t.student.player.completionRule}</p>
                  <button
                    type="button"
                    disabled={!thresholdMet}
                    className={`${adminPrimaryBtnClass} w-full`}
                  >
                    {t.student.player.markCompleted} ({lesson.progress.completionPercentage.toFixed(0)}%/90%)
                  </button>
                </div>
              )}
            </div>
          </AdminCard>

          {/* Learning Materials */}
          <AdminCard padding="md">
            <div className="flex items-center gap-2">
              <IconFileText className="h-4 w-4 text-brand-700" />
              <h3 className="text-sm font-bold text-slate-900">
                {t.student.player.materialsTitle}
              </h3>
            </div>
            {lesson.materials.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500">
                No extra learning materials attached to this lesson.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {lesson.materials.map((mat) => (
                  <li key={mat.id}>
                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs transition hover:border-brand-300 hover:bg-brand-50/60"
                    >
                      <span className="min-w-0 flex-1 truncate font-semibold text-slate-800">
                        {pickLocalizedText(mat.titleEn, mat.titleKm, locale)}
                      </span>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand-700 ring-1 ring-slate-200">
                        {mat.materialType}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>

          {/* Assignments (Unlocked after completion) */}
          <AdminCard padding="md">
            <div className="flex items-center gap-2">
              <IconClipboard className="h-4 w-4 text-brand-700" />
              <h3 className="text-sm font-bold text-slate-900">
                {t.student.player.assignmentsTitle}
              </h3>
            </div>

            {lesson.assignments.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500">
                No assignments attached to this lesson.
              </p>
            ) : !isCompleted ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">
                  {t.student.player.assignmentsLockedTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {t.student.player.assignmentsLockedBody}
                </p>
                <ul className="mt-2.5 space-y-1 text-xs text-slate-600">
                  {lesson.assignments.map((asg) => (
                    <li key={asg.id} className="truncate">
                      • {pickLocalizedText(asg.titleEn, asg.titleKm, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-3 space-y-4">
                {lesson.assignments.map((asg) => {
                  const currentText =
                    submissionTexts[asg.id] ?? asg.submission?.submissionText ?? "";
                  const currentFile =
                    submissionFiles[asg.id] ?? asg.submission?.attachmentUrl ?? "";

                  return (
                    <div
                      key={asg.id}
                      className="space-y-2.5 rounded-xl border border-brand-200/80 bg-brand-50/40 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          {pickLocalizedText(asg.titleEn, asg.titleKm, locale)}
                        </h4>
                        {asg.submission ? (
                          <span className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-800">
                            {t.student.player.submittedBadge}
                          </span>
                        ) : null}
                      </div>

                      <p className="whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {pickLocalizedText(asg.instructionsEn, asg.instructionsKm, locale)}
                      </p>

                      {asg.attachmentUrl ? (
                        <a
                          href={asg.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50"
                        >
                          Download Worksheet / Attachment
                        </a>
                      ) : null}

                      <form
                        onSubmit={(e) => handleAssignmentSubmit(e, asg.id)}
                        className="space-y-2 pt-1"
                      >
                        <textarea
                          value={currentText}
                          onChange={(e) =>
                            setSubmissionTexts((prev) => ({
                              ...prev,
                              [asg.id]: e.target.value,
                            }))
                          }
                          placeholder="Write your answer or notes here…"
                          className={`${adminTextareaClass} !min-h-[4.5rem] bg-white text-xs`}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            {uploadingAssignmentId === asg.id
                              ? "Uploading…"
                              : currentFile
                                ? "Change File"
                                : "Attach File"}
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.txt,image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingAssignmentId(asg.id);
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", {
                                    method: "POST",
                                    body: fd,
                                  });
                                  const data = await res.json().catch(() => ({}));
                                  if (!res.ok) {
                                    onFlash("error", data?.error || "Upload failed.");
                                    return;
                                  }
                                  setSubmissionFiles((prev) => ({
                                    ...prev,
                                    [asg.id]: data.url,
                                  }));
                                } finally {
                                  setUploadingAssignmentId(null);
                                  e.target.value = "";
                                }
                              }}
                            />
                          </label>
                          {currentFile ? (
                            <a
                              href={currentFile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-medium text-brand-700 underline"
                            >
                              View attached file
                            </a>
                          ) : null}
                          <button
                            type="submit"
                            disabled={submittingAssignmentId === asg.id}
                            className={`${adminPrimaryBtnClass} ml-auto !py-2 text-xs`}
                          >
                            {submittingAssignmentId === asg.id
                              ? t.student.player.submittingAssignment
                              : t.student.player.submitAssignment}
                          </button>
                        </div>
                      </form>
                    </div>
                  );
                })}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
