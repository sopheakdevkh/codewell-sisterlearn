import type { AdminPanel } from "@/components/admin/admin-sidebar";

export type AdminSearchResult = {
  key: string;
  title: string;
  subtitle: string;
  panel: AdminPanel;
  lessonId?: number;
};

type SearchStudent = {
  id: number;
  name: string;
  email: string;
  major: string | null;
  status: string;
};

type SearchLesson = {
  id: number;
  titleEn: string;
  titleKm: string;
  subjectTitleEn: string;
  subjectTitleKm: string;
  chapterTitleEn: string;
  chapterTitleKm: string;
  isPublished: boolean;
};

export function buildAdminSearchResults(
  query: string,
  students: SearchStudent[],
  lessons: SearchLesson[],
  limit = 8,
): AdminSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: AdminSearchResult[] = [];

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
      subtitle: `${lesson.subjectTitleEn} · ${lesson.chapterTitleEn} · ${lesson.isPublished ? "Published" : "Draft"}`,
      panel: "lessons",
      lessonId: lesson.id,
    });
  }

  for (const student of students) {
    const haystack = [student.name, student.email, student.major ?? "", student.status]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) continue;

    results.push({
      key: `student-${student.id}`,
      title: student.name,
      subtitle: `${student.email} · ${student.status}`,
      panel: "memberManagement",
    });
  }

  return results.slice(0, limit);
}
