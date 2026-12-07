"use client";

import {
  AdminCard,
  AdminEmptyState,
  AdminSectionHeader,
  AdminStatCard,
  LessonProgressBadge,
  adminPrimaryBtnClass,
  adminSecondaryBtnClass,
} from "@/components/admin/admin-ui";
import { TrackingBarChart, TrackingPieChart } from "@/components/admin/admin-charts";
import type { AdminPanel } from "@/components/admin/admin-sidebar";
import { useLanguage } from "@/components/language-provider";
import { formatDuration, pickLocalizedText } from "@/lib/video-learning";
import type {
  AdminLessonDTO,
  StudentProgressRowDTO,
  SubjectDTO,
} from "@/lib/video-learning-db";

type AdminOverviewProps = {
  subjects: SubjectDTO[];
  lessons: AdminLessonDTO[];
  studentProgress: StudentProgressRowDTO[];
  studentCount: number;
  onApproveManualCompletion: (studentId: number, lessonId: number) => Promise<void>;
  onNavigate: (panel: AdminPanel) => void;
  onCreateLesson: () => void;
};

export function AdminOverview({
  subjects,
  lessons,
  studentProgress,
  studentCount,
  onApproveManualCompletion,
  onNavigate,
  onCreateLesson,
}: AdminOverviewProps) {
  const { locale } = useLanguage();

  const publishedCount = lessons.filter((l) => l.isPublished).length;
  const completedCount = studentProgress.filter((p) => p.status === "COMPLETED").length;
  const inProgressCount = studentProgress.filter((p) => p.status === "IN_PROGRESS").length;
  const manualRequests = studentProgress.filter(
    (p) => p.manualCompletionRequested && !p.manualCompletionApproved && p.status !== "COMPLETED",
  );

  const completionsBySubject = subjects.map((subject) => {
    const subjectLessons = new Set(lessons.filter((l) => l.subjectId === subject.id).map((l) => l.id));
    const count = studentProgress.filter(
      (p) => subjectLessons.has(p.lessonId) && p.status === "COMPLETED",
    ).length;
    return {
      label: pickLocalizedText(subject.titleEn, subject.titleKm, locale),
      value: count,
    };
  });

  const statusBreakdown = [
    { label: "Completed", value: completedCount },
    { label: "In Progress", value: inProgressCount },
    { label: "Manual Requests", value: manualRequests.length },
  ];

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <AdminStatCard
          label="Video Lessons"
          value={lessons.length}
          hint={`${publishedCount} published · ${lessons.length - publishedCount} draft`}
          variant="brand"
        />
        <AdminStatCard
          label="Subjects & Chapters"
          value={subjects.length}
          hint={`${subjects.reduce((acc, s) => acc + s.chapters.length, 0)} chapters configured`}
          variant="sky"
        />
        <AdminStatCard
          label="Grade 9 Students"
          value={studentCount}
          hint={`${completedCount} lesson completions`}
          variant="slate"
        />
        <AdminStatCard
          label="Manual Requests"
          value={manualRequests.length}
          hint="Tracking unavailable reviews"
          variant="amber"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <TrackingBarChart
          title="Lesson Completions by Subject"
          data={completionsBySubject}
          emptyMessage="No student completions recorded yet."
        />
        <TrackingPieChart
          title="Student Progress Distribution"
          data={statusBreakdown}
          emptyMessage="No student progress tracked yet."
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <AdminCard>
          <AdminSectionHeader
            title="Manual Completion Requests"
            description="Students requesting manual completion where YouTube playback tracking was unavailable."
            action={
              <button
                type="button"
                onClick={() => onNavigate("studentProgress")}
                className={adminSecondaryBtnClass}
              >
                View All Progress
              </button>
            }
          />
          {manualRequests.length === 0 ? (
            <AdminEmptyState message="No pending manual completion requests." />
          ) : (
            <ul className="space-y-3">
              {manualRequests.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{item.studentName}</p>
                    <p className="text-xs text-slate-600">
                      {pickLocalizedText(item.lessonTitleEn, item.lessonTitleKm, locale)}
                    </p>
                    {item.manualCompletionReason ? (
                      <p className="mt-1 text-xs text-amber-800">{item.manualCompletionReason}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => onApproveManualCompletion(item.studentId, item.lessonId)}
                    className={adminPrimaryBtnClass}
                  >
                    Approve Manual
                  </button>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <AdminCard>
          <AdminSectionHeader
            title="Recent Video Lessons"
            description="Latest lessons across Grade 9 subjects and chapters."
            action={
              <button type="button" onClick={onCreateLesson} className={adminPrimaryBtnClass}>
                + New Lesson
              </button>
            }
          />
          {lessons.length === 0 ? (
            <AdminEmptyState message="No video lessons yet. Create a subject, chapter, and your first lesson." />
          ) : (
            <ul className="space-y-3">
              {lessons.slice(0, 6).map((lesson) => (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">
                      {pickLocalizedText(lesson.titleEn, lesson.titleKm, locale)}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {pickLocalizedText(lesson.subjectTitleEn, lesson.subjectTitleKm, locale)} ·{" "}
                      {pickLocalizedText(lesson.chapterTitleEn, lesson.chapterTitleKm, locale)} ·{" "}
                      {formatDuration(lesson.durationSeconds)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        lesson.isPublished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {lesson.isPublished ? "Published" : "Draft"}
                    </span>
                    <LessonProgressBadge
                      status={lesson.completedCount > 0 ? "COMPLETED" : "NOT_STARTED"}
                      label={`${lesson.completedCount} done`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </section>
    </div>
  );
}
