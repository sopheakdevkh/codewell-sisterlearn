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
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import { useLanguage } from "@/components/language-provider";
import { formatDuration, pickLocalizedText } from "@/lib/video-learning";
import type { StudentLessonDTO, SubjectDTO } from "@/lib/video-learning-db";

type DashboardOverviewProps = {
  subjects: SubjectDTO[];
  lessons: StudentLessonDTO[];
  dataSaver: boolean;
  onOpenLesson: (lessonId: number) => void;
  onNavigate: (panel: DashboardPanel) => void;
};

export function DashboardOverview({
  subjects,
  lessons,
  dataSaver,
  onOpenLesson,
  onNavigate,
}: DashboardOverviewProps) {
  const { locale, t } = useLanguage();

  const completedCount = lessons.filter((l) => l.progress.status === "COMPLETED").length;
  const inProgressCount = lessons.filter((l) => l.progress.status === "IN_PROGRESS").length;
  const notStartedCount = lessons.filter((l) => l.progress.status === "NOT_STARTED").length;
  const overallPct =
    lessons.length > 0
      ? Math.round(
          lessons.reduce((sum, l) => sum + l.progress.completionPercentage, 0) / lessons.length,
        )
      : 0;

  const continueLesson =
    lessons
      .filter((l) => l.progress.status === "IN_PROGRESS")
      .sort((a, b) => {
        const at = a.progress.lastWatchedAt ? new Date(a.progress.lastWatchedAt).getTime() : 0;
        const bt = b.progress.lastWatchedAt ? new Date(b.progress.lastWatchedAt).getTime() : 0;
        return bt - at;
      })[0] ?? lessons.find((l) => l.progress.status === "NOT_STARTED") ?? null;

  const subjectBars = subjects.map((subject) => {
    const subjLessons = lessons.filter((l) => l.subjectId === subject.id);
    const avg =
      subjLessons.length > 0
        ? Math.round(
            subjLessons.reduce((sum, l) => sum + l.progress.completionPercentage, 0) /
              subjLessons.length,
          )
        : 0;
    return {
      label: pickLocalizedText(subject.titleEn, subject.titleKm, locale),
      value: avg,
    };
  });

  const statusPie = [
    { label: t.student.status.COMPLETED, value: completedCount },
    { label: t.student.status.IN_PROGRESS, value: inProgressCount },
    { label: t.student.status.NOT_STARTED, value: notStartedCount },
  ];

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <AdminStatCard
          label={t.student.stats.assignedLessons}
          value={lessons.length}
          hint={`${subjects.length} Grade 9 subjects`}
          variant="brand"
        />
        <AdminStatCard
          label={t.student.stats.completedLessons}
          value={completedCount}
          hint="Assignments unlocked"
          variant="sky"
        />
        <AdminStatCard
          label={t.student.stats.inProgressLessons}
          value={inProgressCount}
          hint={`${notStartedCount} not started`}
          variant="amber"
        />
        <AdminStatCard
          label={t.student.stats.overallCompletion}
          value={`${overallPct}%`}
          hint="Average across lessons"
          variant="slate"
        />
      </section>

      {continueLesson ? (
        <AdminCard padding="lg" className="!rounded-[1.5rem]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              {!dataSaver ? (
                <div className="hidden h-20 w-36 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={continueLesson.thumbnailUrl}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                  {continueLesson.progress.status === "IN_PROGRESS"
                    ? "Continue Learning"
                    : "Recommended Next Lesson"}
                </span>
                <h2 className="mt-1 truncate font-[family-name:var(--font-display)] text-lg font-bold text-slate-900 sm:text-xl">
                  {pickLocalizedText(continueLesson.titleEn, continueLesson.titleKm, locale)}
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {pickLocalizedText(
                    continueLesson.subjectTitleEn,
                    continueLesson.subjectTitleKm,
                    locale,
                  )}{" "}
                  ·{" "}
                  {pickLocalizedText(
                    continueLesson.chapterTitleEn,
                    continueLesson.chapterTitleKm,
                    locale,
                  )}{" "}
                  · {formatDuration(continueLesson.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenLesson(continueLesson.id)}
                className={adminPrimaryBtnClass}
              >
                {continueLesson.progress.lastPositionSeconds > 5
                  ? `${t.student.player.resumeVideo} ${formatDuration(
                      continueLesson.progress.lastPositionSeconds,
                    )}`
                  : "Open Lesson"}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("lessons")}
                className={adminSecondaryBtnClass}
              >
                Browse All
              </button>
            </div>
          </div>
        </AdminCard>
      ) : (
        <AdminEmptyState message="No lessons have been assigned to your account yet." />
      )}

      <section className="grid gap-6 xl:grid-cols-2">
        <TrackingBarChart
          title="Subject Progress (%)"
          unit="%"
          data={subjectBars}
          emptyMessage="No subject progress yet."
        />
        <TrackingPieChart
          title="Lesson Completion Status"
          data={statusPie}
          emptyMessage="No lessons available yet."
        />
      </section>

      <AdminCard>
        <AdminSectionHeader
          title="Your Video Lessons"
          description="Organized by Grade 9 subject and chapter."
          action={
            <button
              type="button"
              onClick={() => onNavigate("lessons")}
              className={adminSecondaryBtnClass}
            >
              View All Lessons
            </button>
          }
        />
        {lessons.length === 0 ? (
          <AdminEmptyState message="No published lessons available yet." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lessons.slice(0, 6).map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                    {pickLocalizedText(lesson.subjectTitleEn, lesson.subjectTitleKm, locale)}
                  </span>
                  <LessonProgressBadge
                    status={lesson.progress.status}
                    label={t.student.status[lesson.progress.status]}
                  />
                </div>
                <p className="mt-1.5 line-clamp-2 font-semibold text-slate-900">
                  {pickLocalizedText(lesson.titleEn, lesson.titleKm, locale)}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {pickLocalizedText(lesson.chapterTitleEn, lesson.chapterTitleKm, locale)}
                </p>
                <div className="mt-auto pt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{
                        width: `${Math.min(100, lesson.progress.completionPercentage)}%`,
                      }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{formatDuration(lesson.durationSeconds)}</span>
                    <span>{lesson.progress.completionPercentage.toFixed(0)}%</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
