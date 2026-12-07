"use client";

import { useMemo, useState } from "react";
import {
  AdminCard,
  AdminEmptyState,
  AdminSectionHeader,
  AdminTableShell,
  LessonProgressBadge,
  adminGhostActionClass,
} from "@/components/admin/admin-ui";
import { Dropdown } from "@/components/ui/dropdown";
import { useLanguage } from "@/components/language-provider";
import { formatDuration, pickLocalizedText } from "@/lib/video-learning";
import type { AdminLessonDTO, StudentProgressRowDTO } from "@/lib/video-learning-db";

type StudentSummaryOption = {
  id: number;
  name: string;
  email: string;
};

type AdminStudentProgressPanelProps = {
  students: StudentSummaryOption[];
  lessons: AdminLessonDTO[];
  progressRows: StudentProgressRowDTO[];
  onRefreshData: () => Promise<void>;
  onFlash: (type: "success" | "error", text: string) => void;
};

export function AdminStudentProgressPanel({
  students,
  lessons,
  progressRows,
  onRefreshData,
  onFlash,
}: AdminStudentProgressPanelProps) {
  const { locale } = useLanguage();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("all");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    return progressRows.filter((row) => {
      if (selectedStudentId !== "all" && row.studentId !== Number(selectedStudentId)) {
        return false;
      }
      if (selectedLessonId !== "all" && row.lessonId !== Number(selectedLessonId)) {
        return false;
      }
      if (statusFilter === "manual_requests") {
        return (
          row.manualCompletionRequested &&
          !row.manualCompletionApproved &&
          row.status !== "COMPLETED"
        );
      }
      if (statusFilter !== "all" && row.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [progressRows, selectedStudentId, selectedLessonId, statusFilter]);

  const studentSummaryList = useMemo(() => {
    return students.map((student) => {
      const assigned = lessons.filter(
        (l) => l.isPublished && (l.assignToAll || l.assignedStudentIds.includes(student.id)),
      );
      const studentRecords = progressRows.filter((r) => r.studentId === student.id);
      const completed = studentRecords.filter((r) => r.status === "COMPLETED").length;
      const inProgress = studentRecords.filter((r) => r.status === "IN_PROGRESS").length;
      const notStarted = Math.max(0, assigned.length - completed - inProgress);
      const avgCompletion =
        assigned.length > 0
          ? Math.round(
              (assigned.reduce((sum, l) => {
                const rec = studentRecords.find((r) => r.lessonId === l.id);
                return sum + (rec?.completionPercentage ?? 0);
              }, 0) /
                assigned.length) *
                10,
            ) / 10
          : 0;
      return {
        ...student,
        assignedCount: assigned.length,
        completed,
        inProgress,
        notStarted,
        avgCompletion,
      };
    });
  }, [students, lessons, progressRows]);

  const handleProgressAction = async (
    studentId: number,
    lessonId: number,
    action: "approve_manual" | "mark_completed" | "reset_progress",
  ) => {
    const key = `${studentId}-${lessonId}-${action}`;
    setBusyKey(key);
    try {
      const res = await fetch("/api/admin/learning-progress", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, lessonId, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onFlash("error", data?.error || "Could not update student progress.");
        return;
      }

      const label =
        action === "approve_manual"
          ? "Manual completion approved for this student."
          : action === "mark_completed"
            ? "Lesson marked completed for student."
            : "Student lesson progress reset.";
      onFlash("success", label);
      await onRefreshData();
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminCard>
        <AdminSectionHeader
          title="Per-Student Progress Summary"
          description="Select a student to inspect their Grade 9 lesson completion across assigned lessons."
        />
        {studentSummaryList.length === 0 ? (
          <AdminEmptyState message="No approved students found yet." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {studentSummaryList.map((summary) => (
              <button
                key={summary.id}
                type="button"
                onClick={() =>
                  setSelectedStudentId((prev) =>
                    prev === String(summary.id) ? "all" : String(summary.id),
                  )
                }
                className={`rounded-2xl border p-4 text-left transition ${
                  selectedStudentId === String(summary.id)
                    ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                    : "border-slate-200/80 bg-white hover:border-brand-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold text-slate-900">{summary.name}</p>
                  <span className="shrink-0 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
                    {summary.avgCompletion}%
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500">{summary.email}</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${Math.min(100, summary.avgCompletion)}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-medium text-slate-600">
                  <span>{summary.completed} completed</span>
                  <span>·</span>
                  <span>{summary.inProgress} in progress</span>
                  <span>·</span>
                  <span>{summary.notStarted} not started</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminCard>
        <AdminSectionHeader
          title="Detailed Lesson Progress"
          description="Monitor watched duration, saved resume position, tracking state, and approve manual completions when tracking is unavailable."
        />

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Dropdown
            aria-label="Filter by student"
            value={selectedStudentId}
            onChange={setSelectedStudentId}
            searchable
            searchPlaceholder="Search students…"
            emptyMessage="No matching students"
            options={[
              { value: "all", label: "All Students" },
              ...students.map((s) => ({ value: String(s.id), label: s.name, description: s.email })),
            ]}
          />
          <Dropdown
            aria-label="Filter by lesson"
            value={selectedLessonId}
            onChange={setSelectedLessonId}
            searchable
            searchPlaceholder="Search lessons…"
            emptyMessage="No matching lessons"
            options={[
              { value: "all", label: "All Lessons" },
              ...lessons.map((l) => ({
                value: String(l.id),
                label: pickLocalizedText(l.titleEn, l.titleKm, locale),
              })),
            ]}
          />
          <Dropdown
            aria-label="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "manual_requests", label: "Manual Completion Requests" },
              { value: "IN_PROGRESS", label: "In Progress" },
              { value: "COMPLETED", label: "Completed" },
              { value: "NOT_STARTED", label: "Not Started" },
            ]}
          />
        </div>

        <AdminTableShell>
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white text-slate-600">
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Lesson</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Watched / Resume</th>
                <th className="px-4 py-3 font-semibold">Tracking / Manual</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-slate-500" colSpan={6}>
                    No learning progress records match your filters yet.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 bg-white/80 transition last:border-0 hover:bg-brand-50/40"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{row.studentName}</p>
                      <p className="text-xs text-slate-500">{row.studentEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {pickLocalizedText(row.lessonTitleEn, row.lessonTitleKm, locale)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pickLocalizedText(row.subjectTitleEn, row.subjectTitleKm, locale)} ·{" "}
                        {pickLocalizedText(row.chapterTitleEn, row.chapterTitleKm, locale)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <LessonProgressBadge status={row.status} />
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {row.completionPercentage.toFixed(0)}%
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>
                        Watched:{" "}
                        <span className="font-semibold text-slate-900">
                          {formatDuration(row.watchedSeconds)}
                        </span>{" "}
                        / {formatDuration(row.durationSeconds)}
                      </p>
                      <p className="mt-0.5">
                        Resume: {formatDuration(row.lastPositionSeconds)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {row.trackingAvailable ? (
                        <span className="inline-flex rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                          Player Tracked
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                          Tracking Unavailable
                        </span>
                      )}
                      {row.manualCompletionRequested && row.status !== "COMPLETED" ? (
                        <p className="mt-1 font-semibold text-amber-700">
                          Requested manual completion
                          {row.manualCompletionReason ? `: ${row.manualCompletionReason}` : ""}
                        </p>
                      ) : null}
                      {row.completedByManual ? (
                        <p className="mt-1 text-emerald-700">Completed via manual approval</p>
                      ) : row.manualCompletionApproved ? (
                        <p className="mt-1 text-emerald-700">Manual completion approved</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.status !== "COMPLETED" && !row.manualCompletionApproved ? (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() =>
                              handleProgressAction(row.studentId, row.lessonId, "approve_manual")
                            }
                            className={`${adminGhostActionClass} border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100`}
                          >
                            Approve Manual
                          </button>
                        ) : null}
                        {row.status !== "COMPLETED" ? (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() =>
                              handleProgressAction(row.studentId, row.lessonId, "mark_completed")
                            }
                            className={`${adminGhostActionClass} border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100`}
                          >
                            Mark Completed
                          </button>
                        ) : null}
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() =>
                            handleProgressAction(row.studentId, row.lessonId, "reset_progress")
                          }
                          className={`${adminGhostActionClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
                        >
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </AdminTableShell>
      </AdminCard>
    </div>
  );
}

