import { prisma } from "@/lib/prisma";
import {
  getAdjacentLessons,
  getYouTubeThumbnailUrl,
  isLessonAccessibleToStudent,
  sanitizeAssignmentForStudent,
  type MaterialTypeValue,
  type ProgressStatusValue,
} from "@/lib/video-learning";

export type SubjectDTO = {
  id: number;
  code: string;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  gradeLevel: number;
  sortOrder: number;
  chapters: ChapterDTO[];
};

export type ChapterDTO = {
  id: number;
  subjectId: number;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  sortOrder: number;
};

export type LessonMaterialDTO = {
  id: number;
  lessonId: number;
  titleEn: string;
  titleKm: string;
  materialType: MaterialTypeValue;
  fileUrl: string;
  fileSizeBytes: number | null;
  sortOrder: number;
};

export type LessonAssignmentDTO = {
  id: number;
  lessonId: number;
  titleEn: string;
  titleKm: string;
  instructionsEn: string;
  instructionsKm: string;
  attachmentUrl: string | null;
  dueDaysAfterCompletion: number | null;
  sortOrder: number;
};

export type StudentAssignmentViewDTO = {
  id: number;
  lessonId: number;
  titleEn: string;
  titleKm: string;
  instructionsEn: string;
  instructionsKm: string;
  attachmentUrl: string | null;
  dueDaysAfterCompletion: number | null;
  locked: boolean;
  submission: {
    id: number;
    submissionText: string | null;
    attachmentUrl: string | null;
    submittedAt: string;
  } | null;
};

export type AdminLessonDTO = {
  id: number;
  subjectId: number;
  chapterId: number;
  subjectTitleEn: string;
  subjectTitleKm: string;
  chapterTitleEn: string;
  chapterTitleKm: string;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  objectivesEn: string[];
  objectivesKm: string[];
  youtubeInput: string;
  youtubeVideoId: string;
  thumbnailUrl: string;
  customThumbnailUrl: string | null;
  durationSeconds: number;
  sortOrder: number;
  isPublished: boolean;
  publishedAt: string | null;
  assignToAll: boolean;
  assignedStudentIds: number[];
  allowManualCompletion: boolean;
  materials: LessonMaterialDTO[];
  assignments: LessonAssignmentDTO[];
  completedCount: number;
  inProgressCount: number;
  manualRequestCount: number;
  updatedAt: string;
};

export type StudentProgressRowDTO = {
  id: number;
  studentId: number;
  studentName: string;
  studentEmail: string;
  studentProfileImage: string | null;
  lessonId: number;
  lessonTitleEn: string;
  lessonTitleKm: string;
  subjectTitleEn: string;
  subjectTitleKm: string;
  chapterTitleEn: string;
  chapterTitleKm: string;
  durationSeconds: number;
  status: ProgressStatusValue;
  watchedSeconds: number;
  lastPositionSeconds: number;
  completionPercentage: number;
  trackingAvailable: boolean;
  manualCompletionApproved: boolean;
  manualCompletionRequested: boolean;
  manualCompletionReason: string | null;
  completedByManual: boolean;
  completedAt: string | null;
  lastWatchedAt: string | null;
};

export type StudentLessonDTO = {
  id: number;
  subjectId: number;
  chapterId: number;
  subjectCode: string;
  subjectTitleEn: string;
  subjectTitleKm: string;
  subjectSortOrder: number;
  chapterTitleEn: string;
  chapterTitleKm: string;
  chapterSortOrder: number;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  objectivesEn: string[];
  objectivesKm: string[];
  youtubeVideoId: string;
  thumbnailUrl: string;
  durationSeconds: number;
  sortOrder: number;
  allowManualCompletion: boolean;
  isBookmarked: boolean;
  previousLessonId: number | null;
  nextLessonId: number | null;
  progress: {
    status: ProgressStatusValue;
    watchedSeconds: number;
    lastPositionSeconds: number;
    completionPercentage: number;
    trackingAvailable: boolean;
    manualCompletionApproved: boolean;
    manualCompletionRequested: boolean;
    manualCompletionReason: string | null;
    completedByManual: boolean;
    completedAt: string | null;
    lastWatchedAt: string | null;
  };
  materials: LessonMaterialDTO[];
  assignments: StudentAssignmentViewDTO[];
};

function sortByCurriculumOrder<
  T extends {
    id: number;
    sortOrder: number;
    subject: { sortOrder: number; id: number };
    chapter: { sortOrder: number; id: number };
  },
>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    if (a.subject.sortOrder !== b.subject.sortOrder) {
      return a.subject.sortOrder - b.subject.sortOrder;
    }
    if (a.subject.id !== b.subject.id) {
      return a.subject.id - b.subject.id;
    }
    if (a.chapter.sortOrder !== b.chapter.sortOrder) {
      return a.chapter.sortOrder - b.chapter.sortOrder;
    }
    if (a.chapter.id !== b.chapter.id) {
      return a.chapter.id - b.chapter.id;
    }
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.id - b.id;
  });
}

export async function listSubjectsWithChapters(): Promise<SubjectDTO[]> {
  const subjects = await prisma.subject.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      chapters: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
    },
  });

  return subjects.map((subject) => ({
    id: subject.id,
    code: subject.code,
    titleEn: subject.titleEn,
    titleKm: subject.titleKm,
    descriptionEn: subject.descriptionEn,
    descriptionKm: subject.descriptionKm,
    gradeLevel: subject.gradeLevel,
    sortOrder: subject.sortOrder,
    chapters: subject.chapters.map((chapter) => ({
      id: chapter.id,
      subjectId: chapter.subjectId,
      titleEn: chapter.titleEn,
      titleKm: chapter.titleKm,
      descriptionEn: chapter.descriptionEn,
      descriptionKm: chapter.descriptionKm,
      sortOrder: chapter.sortOrder,
    })),
  }));
}

export async function getAdminVideoLearningWorkspaceData() {
  const [subjects, rawLessons, rawProgress] = await Promise.all([
    listSubjectsWithChapters(),
    prisma.videoLesson.findMany({
      include: {
        subject: { select: { id: true, titleEn: true, titleKm: true, sortOrder: true } },
        chapter: { select: { id: true, titleEn: true, titleKm: true, sortOrder: true } },
        materials: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        assignments: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        studentTargets: { select: { studentId: true } },
        progressRecords: {
          select: {
            status: true,
            manualCompletionRequested: true,
            manualCompletionApproved: true,
          },
        },
      },
    }),
    prisma.studentLessonProgress.findMany({
      orderBy: [{ updatedAt: "desc" }],
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true,
          },
        },
        lesson: {
          select: {
            id: true,
            titleEn: true,
            titleKm: true,
            durationSeconds: true,
            subject: { select: { titleEn: true, titleKm: true } },
            chapter: { select: { titleEn: true, titleKm: true } },
          },
        },
      },
    }),
  ]);

  const sortedLessons = sortByCurriculumOrder(rawLessons);

  const lessons: AdminLessonDTO[] = sortedLessons.map((lesson) => ({
    id: lesson.id,
    subjectId: lesson.subjectId,
    chapterId: lesson.chapterId,
    subjectTitleEn: lesson.subject.titleEn,
    subjectTitleKm: lesson.subject.titleKm,
    chapterTitleEn: lesson.chapter.titleEn,
    chapterTitleKm: lesson.chapter.titleKm,
    titleEn: lesson.titleEn,
    titleKm: lesson.titleKm,
    descriptionEn: lesson.descriptionEn,
    descriptionKm: lesson.descriptionKm,
    objectivesEn: lesson.objectivesEn,
    objectivesKm: lesson.objectivesKm,
    youtubeInput: lesson.youtubeInput,
    youtubeVideoId: lesson.youtubeVideoId,
    thumbnailUrl: lesson.thumbnailUrl || getYouTubeThumbnailUrl(lesson.youtubeVideoId, "mq"),
    customThumbnailUrl: lesson.thumbnailUrl,
    durationSeconds: lesson.durationSeconds,
    sortOrder: lesson.sortOrder,
    isPublished: lesson.isPublished,
    publishedAt: lesson.publishedAt ? lesson.publishedAt.toISOString() : null,
    assignToAll: lesson.assignToAll,
    assignedStudentIds: lesson.studentTargets.map((t) => t.studentId),
    allowManualCompletion: lesson.allowManualCompletion,
    materials: lesson.materials.map((m) => ({
      id: m.id,
      lessonId: m.lessonId,
      titleEn: m.titleEn,
      titleKm: m.titleKm,
      materialType: m.materialType,
      fileUrl: m.fileUrl,
      fileSizeBytes: m.fileSizeBytes,
      sortOrder: m.sortOrder,
    })),
    assignments: lesson.assignments.map((a) => ({
      id: a.id,
      lessonId: a.lessonId,
      titleEn: a.titleEn,
      titleKm: a.titleKm,
      instructionsEn: a.instructionsEn,
      instructionsKm: a.instructionsKm,
      attachmentUrl: a.attachmentUrl,
      dueDaysAfterCompletion: a.dueDaysAfterCompletion,
      sortOrder: a.sortOrder,
    })),
    completedCount: lesson.progressRecords.filter((p) => p.status === "COMPLETED").length,
    inProgressCount: lesson.progressRecords.filter((p) => p.status === "IN_PROGRESS").length,
    manualRequestCount: lesson.progressRecords.filter(
      (p) => p.manualCompletionRequested && !p.manualCompletionApproved && p.status !== "COMPLETED",
    ).length,
    updatedAt: lesson.updatedAt.toISOString(),
  }));

  const studentProgress: StudentProgressRowDTO[] = rawProgress.map((p) => ({
    id: p.id,
    studentId: p.student.id,
    studentName: p.student.name,
    studentEmail: p.student.email,
    studentProfileImage: p.student.profileImage,
    lessonId: p.lesson.id,
    lessonTitleEn: p.lesson.titleEn,
    lessonTitleKm: p.lesson.titleKm,
    subjectTitleEn: p.lesson.subject.titleEn,
    subjectTitleKm: p.lesson.subject.titleKm,
    chapterTitleEn: p.lesson.chapter.titleEn,
    chapterTitleKm: p.lesson.chapter.titleKm,
    durationSeconds: p.lesson.durationSeconds,
    status: p.status,
    watchedSeconds: p.watchedSeconds,
    lastPositionSeconds: p.lastPositionSeconds,
    completionPercentage: p.completionPercentage,
    trackingAvailable: p.trackingAvailable,
    manualCompletionApproved: p.manualCompletionApproved,
    manualCompletionRequested: p.manualCompletionRequested,
    manualCompletionReason: p.manualCompletionReason,
    completedByManual: p.completedByManual,
    completedAt: p.completedAt ? p.completedAt.toISOString() : null,
    lastWatchedAt: p.lastWatchedAt ? p.lastWatchedAt.toISOString() : null,
  }));

  return { subjects, lessons, studentProgress };
}

export async function getStudentVideoLearningData(studentId: number): Promise<{
  subjects: SubjectDTO[];
  lessons: StudentLessonDTO[];
}> {
  const [subjects, rawPublishedLessons, progressRows, bookmarkRows, submissionRows] =
    await Promise.all([
      listSubjectsWithChapters(),
      prisma.videoLesson.findMany({
        where: { isPublished: true },
        include: {
          subject: {
            select: {
              id: true,
              code: true,
              titleEn: true,
              titleKm: true,
              sortOrder: true,
            },
          },
          chapter: {
            select: {
              id: true,
              titleEn: true,
              titleKm: true,
              sortOrder: true,
            },
          },
          materials: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
          assignments: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
          studentTargets: {
            where: { studentId },
            select: { studentId: true },
          },
        },
      }),
      prisma.studentLessonProgress.findMany({
        where: { studentId },
      }),
      prisma.studentLessonBookmark.findMany({
        where: { studentId },
        select: { lessonId: true },
      }),
      prisma.studentAssignmentSubmission.findMany({
        where: { studentId },
      }),
    ]);

  const accessibleLessons = sortByCurriculumOrder(
    rawPublishedLessons.filter((lesson) => isLessonAccessibleToStudent(lesson, studentId)),
  );

  const progressMap = new Map(progressRows.map((row) => [row.lessonId, row]));
  const bookmarkSet = new Set(bookmarkRows.map((row) => row.lessonId));
  const submissionMap = new Map(submissionRows.map((row) => [row.assignmentId, row]));

  const lessons: StudentLessonDTO[] = accessibleLessons.map((lesson) => {
    const prog = progressMap.get(lesson.id);
    const status: ProgressStatusValue = prog?.status ?? "NOT_STARTED";
    const isCompleted = status === "COMPLETED";
    const { previousLesson, nextLesson } = getAdjacentLessons(accessibleLessons, lesson.id);

    return {
      id: lesson.id,
      subjectId: lesson.subjectId,
      chapterId: lesson.chapterId,
      subjectCode: lesson.subject.code,
      subjectTitleEn: lesson.subject.titleEn,
      subjectTitleKm: lesson.subject.titleKm,
      subjectSortOrder: lesson.subject.sortOrder,
      chapterTitleEn: lesson.chapter.titleEn,
      chapterTitleKm: lesson.chapter.titleKm,
      chapterSortOrder: lesson.chapter.sortOrder,
      titleEn: lesson.titleEn,
      titleKm: lesson.titleKm,
      descriptionEn: lesson.descriptionEn,
      descriptionKm: lesson.descriptionKm,
      objectivesEn: lesson.objectivesEn,
      objectivesKm: lesson.objectivesKm,
      youtubeVideoId: lesson.youtubeVideoId,
      thumbnailUrl: lesson.thumbnailUrl || getYouTubeThumbnailUrl(lesson.youtubeVideoId, "mq"),
      durationSeconds: lesson.durationSeconds,
      sortOrder: lesson.sortOrder,
      allowManualCompletion: lesson.allowManualCompletion,
      isBookmarked: bookmarkSet.has(lesson.id),
      previousLessonId: previousLesson?.id ?? null,
      nextLessonId: nextLesson?.id ?? null,
      progress: {
        status,
        watchedSeconds: prog?.watchedSeconds ?? 0,
        lastPositionSeconds: prog?.lastPositionSeconds ?? 0,
        completionPercentage: prog?.completionPercentage ?? 0,
        trackingAvailable: prog?.trackingAvailable ?? true,
        manualCompletionApproved: prog?.manualCompletionApproved ?? false,
        manualCompletionRequested: prog?.manualCompletionRequested ?? false,
        manualCompletionReason: prog?.manualCompletionReason ?? null,
        completedByManual: prog?.completedByManual ?? false,
        completedAt: prog?.completedAt ? prog.completedAt.toISOString() : null,
        lastWatchedAt: prog?.lastWatchedAt ? prog.lastWatchedAt.toISOString() : null,
      },
      materials: lesson.materials.map((m) => ({
        id: m.id,
        lessonId: m.lessonId,
        titleEn: m.titleEn,
        titleKm: m.titleKm,
        materialType: m.materialType,
        fileUrl: m.fileUrl,
        fileSizeBytes: m.fileSizeBytes,
        sortOrder: m.sortOrder,
      })),
      assignments: lesson.assignments.map((a) => {
        const sub = submissionMap.get(a.id);
        return sanitizeAssignmentForStudent(
          a,
          isCompleted,
          sub
            ? {
                id: sub.id,
                submissionText: sub.submissionText,
                attachmentUrl: sub.attachmentUrl,
                submittedAt: sub.submittedAt.toISOString(),
              }
            : null,
        );
      }),
    };
  });

  const accessibleSubjectIds = new Set(lessons.map((l) => l.subjectId));
  const accessibleChapterIds = new Set(lessons.map((l) => l.chapterId));
  const filteredSubjects = subjects
    .filter((s) => accessibleSubjectIds.has(s.id))
    .map((s) => ({
      ...s,
      chapters: s.chapters.filter((c) => accessibleChapterIds.has(c.id)),
    }));

  return {
    subjects: filteredSubjects,
    lessons,
  };
}

