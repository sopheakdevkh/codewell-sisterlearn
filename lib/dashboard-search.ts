import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";

export type DashboardSearchResult = {
  key: string;
  title: string;
  subtitle: string;
  panel: DashboardPanel;
  lessonId?: number;
};

type SearchLesson = {
  id: number;
  titleEn: string;
  titleKm: string;
  subjectTitleEn: string;
  subjectTitleKm: string;
  chapterTitleEn: string;
  chapterTitleKm: string;
  progress: { status: string };
};

export function buildDashboardSearchResults(
  query: string,
  lessons: SearchLesson[],
  limit = 8,
): DashboardSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: DashboardSearchResult[] = [];

  for (const lesson of lessons) {
    const haystack = [
      lesson.titleEn,
      lesson.titleKm,
      lesson.subjectTitleEn,
      lesson.subjectTitleKm,
      lesson.chapterTitleEn,
      lesson.chapterTitleKm,
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) continue;

    results.push({
      key: `lesson-${lesson.id}`,
      title: lesson.titleEn,
      subtitle: `${lesson.subjectTitleEn} · ${lesson.chapterTitleEn} · ${lesson.progress.status.replace("_", " ")}`,
      panel: "lessons",
      lessonId: lesson.id,
    });
  }

  return results.slice(0, limit);
}
