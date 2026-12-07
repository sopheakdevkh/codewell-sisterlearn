import assert from "node:assert/strict";
import test from "node:test";
import { signToken } from "../lib/auth.ts";

// Ensure JWT_SECRET is set for route token signing/verification in isolated test runs
process.env.JWT_SECRET = process.env.JWT_SECRET || "kapov-test-secret-key-2026";

type MockUser = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  status: "PENDING" | "APPROVED" | "DISABLED";
};

type MockLesson = {
  id: number;
  subjectId: number;
  chapterId: number;
  titleEn: string;
  titleKm: string;
  durationSeconds: number;
  sortOrder: number;
  isPublished: boolean;
  assignToAll: boolean;
  allowManualCompletion: boolean;
  studentTargets: Array<{ studentId: number }>;
};

type MockProgress = {
  id: number;
  studentId: number;
  lessonId: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  watchedSeconds: number;
  lastPositionSeconds: number;
  completionPercentage: number;
  trackingAvailable: boolean;
  manualCompletionApproved: boolean;
  manualCompletionRequested: boolean;
  manualCompletionReason: string | null;
  completedByManual: boolean;
  completedAt: Date | null;
  lastWatchedAt: Date | null;
};

const users = new Map<number, MockUser>([
  [1, { id: 1, name: "Admin", email: "admin@kapov.edu.kh", role: "ADMIN", status: "APPROVED" }],
  [2, { id: 2, name: "Sokha", email: "sokha@kapov.edu.kh", role: "MEMBER", status: "APPROVED" }],
  [3, { id: 3, name: "Dara", email: "dara@kapov.edu.kh", role: "MEMBER", status: "APPROVED" }],
]);

const lessons = new Map<number, MockLesson>([
  [
    10,
    {
      id: 10,
      subjectId: 1,
      chapterId: 1,
      titleEn: "Linear Equations",
      titleKm: "សមីការដឺក្រេទី១",
      durationSeconds: 100,
      sortOrder: 0,
      isPublished: true,
      assignToAll: false,
      allowManualCompletion: false,
      studentTargets: [{ studentId: 2 }],
    },
  ],
  [
    11,
    {
      id: 11,
      subjectId: 1,
      chapterId: 1,
      titleEn: "Quadratic Equations",
      titleKm: "សមីការដឺក្រេទី២",
      durationSeconds: 200,
      sortOrder: 1,
      isPublished: false,
      assignToAll: true,
      allowManualCompletion: false,
      studentTargets: [],
    },
  ],
]);

const assignmentsByLesson = new Map([
  [
    10,
    [
      {
        id: 100,
        lessonId: 10,
        titleEn: "Practice Worksheet",
        titleKm: "សន្លឹកកិច្ចការ",
        instructionsEn: "Solve questions 1-5.",
        instructionsKm: "ដោះស្រាយលំហាត់ ១-៥។",
        attachmentUrl: "/uploads/123-ws.pdf",
        dueDaysAfterCompletion: 3,
        sortOrder: 0,
      },
    ],
  ],
]);

const progressStore = new Map<string, MockProgress>();
const bookmarkStore = new Set<string>();
const submissionStore = new Map<
  string,
  {
    id: number;
    assignmentId: number;
    studentId: number;
    submissionText: string | null;
    attachmentUrl: string | null;
    submittedAt: Date;
  }
>();

// Wire in-memory Prisma delegates on globalThis.prisma so lib/prisma.ts uses them directly
const mockClient = {
  user: {
    findMany: async ({ where }: { where?: { id?: { in?: number[] } } } = {}) => {
      const ids = where?.id?.in;
      return [...users.values()].filter((u) => (!ids ? true : ids.includes(u.id)));
    },
    findUnique: async ({ where }: { where: { id: number } }) => users.get(where.id) ?? null,
  },
  uploadedFile: {
    findMany: async () => [],
  },
  subject: {
    findMany: async () => [],
  },
  chapter: {
    findMany: async () => [],
  },
  videoLesson: {
    findMany: async ({ where }: { where?: { chapterId?: number } } = {}) =>
      [...lessons.values()].filter((l) =>
        where?.chapterId ? l.chapterId === where.chapterId : true,
      ),
    findUnique: async ({ where }: { where: { id: number } }) => lessons.get(where.id) ?? null,
    update: async ({
      where,
      data,
    }: {
      where: { id: number };
      data: Partial<MockLesson>;
    }) => {
      const existing = lessons.get(where.id);
      if (!existing) throw new Error("Not found");
      const next = { ...existing, ...data };
      lessons.set(where.id, next);
      return next;
    },
  },
  lessonAssignment: {
    findMany: async ({ where }: { where: { lessonId: number } }) =>
      assignmentsByLesson.get(where.lessonId) ?? [],
    findFirst: async ({ where }: { where: { id: number; lessonId: number } }) =>
      (assignmentsByLesson.get(where.lessonId) ?? []).find((a) => a.id === where.id) ?? null,
  },
  studentAssignmentSubmission: {
    findMany: async ({ where }: { where: { studentId: number } }) =>
      [...submissionStore.values()].filter((s) => s.studentId === where.studentId),
    upsert: async ({
      where,
      update,
      create,
    }: {
      where: { assignmentId_studentId: { assignmentId: number; studentId: number } };
      update: Record<string, unknown>;
      create: Record<string, unknown>;
    }) => {
      const key = `${where.assignmentId_studentId.studentId}:${where.assignmentId_studentId.assignmentId}`;
      const existing = submissionStore.get(key);
      const saved = {
        id: existing?.id ?? submissionStore.size + 1,
        assignmentId: where.assignmentId_studentId.assignmentId,
        studentId: where.assignmentId_studentId.studentId,
        submissionText: (existing ? update.submissionText : create.submissionText) as string | null,
        attachmentUrl: (existing ? update.attachmentUrl : create.attachmentUrl) as string | null,
        submittedAt: new Date(),
      };
      submissionStore.set(key, saved);
      return saved;
    },
  },
  studentLessonProgress: {
    findMany: async () => [...progressStore.values()],
    findUnique: async ({
      where,
    }: {
      where: { studentId_lessonId: { studentId: number; lessonId: number } };
    }) => {
      const key = `${where.studentId_lessonId.studentId}:${where.studentId_lessonId.lessonId}`;
      return progressStore.get(key) ?? null;
    },
    upsert: async ({
      where,
      update,
      create,
    }: {
      where: { studentId_lessonId: { studentId: number; lessonId: number } };
      update: Partial<MockProgress>;
      create: Partial<MockProgress>;
    }) => {
      const key = `${where.studentId_lessonId.studentId}:${where.studentId_lessonId.lessonId}`;
      const existing = progressStore.get(key);
      const saved: MockProgress = existing
        ? { ...existing, ...update }
        : {
            id: progressStore.size + 1,
            studentId: where.studentId_lessonId.studentId,
            lessonId: where.studentId_lessonId.lessonId,
            status: "NOT_STARTED",
            watchedSeconds: 0,
            lastPositionSeconds: 0,
            completionPercentage: 0,
            trackingAvailable: true,
            manualCompletionApproved: false,
            manualCompletionRequested: false,
            manualCompletionReason: null,
            completedByManual: false,
            completedAt: null,
            lastWatchedAt: null,
            ...create,
          };
      progressStore.set(key, saved);
      return saved;
    },
  },
  studentLessonBookmark: {
    findMany: async () => [],
    findUnique: async ({
      where,
    }: {
      where: { studentId_lessonId: { studentId: number; lessonId: number } };
    }) => {
      const key = `${where.studentId_lessonId.studentId}:${where.studentId_lessonId.lessonId}`;
      return bookmarkStore.has(key) ? { studentId: where.studentId_lessonId.studentId, lessonId: where.studentId_lessonId.lessonId } : null;
    },
    create: async ({ data }: { data: { studentId: number; lessonId: number } }) => {
      bookmarkStore.add(`${data.studentId}:${data.lessonId}`);
      return data;
    },
    delete: async ({
      where,
    }: {
      where: { studentId_lessonId: { studentId: number; lessonId: number } };
    }) => {
      bookmarkStore.delete(`${where.studentId_lessonId.studentId}:${where.studentId_lessonId.lessonId}`);
      return {};
    },
  },
  $transaction: async <T>(ops: Array<Promise<T>>) => Promise.all(ops),
};

(globalThis as unknown as { prisma: typeof mockClient }).prisma = mockClient;

const adminToken = signToken({ id: 1, role: "ADMIN" });
const sokhaToken = signToken({ id: 2, role: "MEMBER" });
const daraToken = signToken({ id: 3, role: "MEMBER" });

function makeReq(
  url: string,
  options: { method?: string; token?: string; body?: unknown } = {},
) {
  const headers: Record<string, string> = {};
  if (options.token) {
    headers.cookie = `token=${options.token}`;
  }
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  return new Request(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

test("API permissions: unauthenticated 401, student blocked from admin 403, unassigned/draft 403", async () => {
  const { POST: postProgress } = await import("../app/api/lessons/[id]/progress/route.ts");
  const { POST: postAdminLesson } = await import("../app/api/admin/lessons/route.ts");

  const unauthRes = await postProgress(
    makeReq("http://localhost/api/lessons/10/progress", {
      method: "POST",
      body: { watchedSeconds: 20 },
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(unauthRes.status, 401);

  const studentAdminRes = await postAdminLesson(
    makeReq("http://localhost/api/admin/lessons", {
      method: "POST",
      token: sokhaToken,
      body: {},
    }),
  );
  assert.equal(studentAdminRes.status, 403);

  // Student 3 (Dara) is NOT assigned lesson 10
  const unassignedRes = await postProgress(
    makeReq("http://localhost/api/lessons/10/progress", {
      method: "POST",
      token: daraToken,
      body: { watchedSeconds: 20 },
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(unassignedRes.status, 403);

  // Lesson 11 is unpublished
  const draftRes = await postProgress(
    makeReq("http://localhost/api/lessons/11/progress", {
      method: "POST",
      token: sokhaToken,
      body: { watchedSeconds: 20 },
    }),
    { params: Promise.resolve({ id: "11" }) },
  );
  assert.equal(draftRes.status, 403);
});

test("API learning flow: progress tracking, 90% completion, and assignment unlock", async () => {
  const { POST: postProgress } = await import("../app/api/lessons/[id]/progress/route.ts");
  const { POST: postComplete } = await import("../app/api/lessons/[id]/complete/route.ts");
  const { GET: getAssignments } = await import("../app/api/lessons/[id]/assignments/route.ts");
  const { POST: submitAssignment } = await import(
    "../app/api/lessons/[id]/assignments/[assignmentId]/submit/route.ts"
  );
  const { POST: postBookmark } = await import("../app/api/lessons/[id]/bookmark/route.ts");

  // 1. Assignments locked before completing lesson
  const lockedRes = await getAssignments(
    makeReq("http://localhost/api/lessons/10/assignments", { token: sokhaToken }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(lockedRes.status, 403);

  // 2. Save progress at 50% (50s of 100s) -> IN_PROGRESS, cannot complete yet
  const prog50Res = await postProgress(
    makeReq("http://localhost/api/lessons/10/progress", {
      method: "POST",
      token: sokhaToken,
      body: { watchedSeconds: 50, lastPositionSeconds: 50, trackingAvailable: true },
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(prog50Res.status, 200);
  const prog50 = await prog50Res.json();
  assert.equal(prog50.status, "IN_PROGRESS");
  assert.equal(prog50.completionPercentage, 50);

  const earlyCompleteRes = await postComplete(
    makeReq("http://localhost/api/lessons/10/complete", {
      method: "POST",
      token: sokhaToken,
      body: {},
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(earlyCompleteRes.status, 400);

  // 3. Watch to 90% -> eligible -> mark completed
  const completeRes = await postComplete(
    makeReq("http://localhost/api/lessons/10/complete", {
      method: "POST",
      token: sokhaToken,
      body: { watchedSeconds: 90, lastPositionSeconds: 90, trackingAvailable: true },
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(completeRes.status, 200);
  const completed = await completeRes.json();
  assert.equal(completed.status, "COMPLETED");
  assert.equal(completed.completedByManual, false);

  // 4. Assignments now unlocked and submission works
  const unlockedRes = await getAssignments(
    makeReq("http://localhost/api/lessons/10/assignments", { token: sokhaToken }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal(unlockedRes.status, 200);
  const asgList = await unlockedRes.json();
  assert.equal(asgList.length, 1);
  assert.equal(asgList[0].locked, false);
  assert.equal(asgList[0].instructionsEn, "Solve questions 1-5.");

  const submitRes = await submitAssignment(
    makeReq("http://localhost/api/lessons/10/assignments/100/submit", {
      method: "POST",
      token: sokhaToken,
      body: { submissionText: "x = 5" },
    }),
    { params: Promise.resolve({ id: "10", assignmentId: "100" }) },
  );
  assert.equal(submitRes.status, 200);
  const subData = await submitRes.json();
  assert.equal(subData.submissionText, "x = 5");

  // 5. Bookmark toggle
  const bmOn = await postBookmark(
    makeReq("http://localhost/api/lessons/10/bookmark", {
      method: "POST",
      token: sokhaToken,
      body: {},
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal((await bmOn.json()).isBookmarked, true);

  const bmOff = await postBookmark(
    makeReq("http://localhost/api/lessons/10/bookmark", {
      method: "POST",
      token: sokhaToken,
      body: {},
    }),
    { params: Promise.resolve({ id: "10" }) },
  );
  assert.equal((await bmOff.json()).isBookmarked, false);
});

test("API manual completion flow when tracking is unavailable & admin reorder", async () => {
  // Make lesson 11 published for Dara (student 3)
  lessons.get(11)!.isPublished = true;

  const { POST: postProgress } = await import("../app/api/lessons/[id]/progress/route.ts");
  const { POST: postComplete } = await import("../app/api/lessons/[id]/complete/route.ts");
  const { PATCH: patchAdminProgress } = await import(
    "../app/api/admin/learning-progress/route.ts"
  );
  const { PATCH: patchReorder } = await import("../app/api/admin/lessons/reorder/route.ts");

  // Tracking unavailable -> request manual completion
  const reqManualRes = await postProgress(
    makeReq("http://localhost/api/lessons/11/progress", {
      method: "POST",
      token: daraToken,
      body: {
        trackingAvailable: false,
        manualCompletionRequested: true,
        manualCompletionReason: "Video embedding blocked on school network",
      },
    }),
    { params: Promise.resolve({ id: "11" }) },
  );
  assert.equal(reqManualRes.status, 200);

  // Blocked until admin approves manual completion
  const blockedManual = await postComplete(
    makeReq("http://localhost/api/lessons/11/complete", {
      method: "POST",
      token: daraToken,
      body: { trackingAvailable: false },
    }),
    { params: Promise.resolve({ id: "11" }) },
  );
  assert.equal(blockedManual.status, 400);

  // Admin approves manual completion for Dara on lesson 11
  const approveRes = await patchAdminProgress(
    makeReq("http://localhost/api/admin/learning-progress", {
      method: "PATCH",
      token: adminToken,
      body: { studentId: 3, lessonId: 11, action: "approve_manual" },
    }),
  );
  assert.equal(approveRes.status, 200);

  // Now Dara can complete manually
  const manualCompleteRes = await postComplete(
    makeReq("http://localhost/api/lessons/11/complete", {
      method: "POST",
      token: daraToken,
      body: { trackingAvailable: false },
    }),
    { params: Promise.resolve({ id: "11" }) },
  );
  assert.equal(manualCompleteRes.status, 200);
  const manualDone = await manualCompleteRes.json();
  assert.equal(manualDone.status, "COMPLETED");
  assert.equal(manualDone.completedByManual, true);

  // Admin reorder lessons in chapter 1
  const reorderRes = await patchReorder(
    makeReq("http://localhost/api/admin/lessons/reorder", {
      method: "PATCH",
      token: adminToken,
      body: { chapterId: 1, orderedLessonIds: [11, 10] },
    }),
  );
  assert.equal(reorderRes.status, 200);
  assert.equal(lessons.get(11)!.sortOrder, 0);
  assert.equal(lessons.get(10)!.sortOrder, 1);

  // Per-student progress isolation check: Student 2 (Sokha) has NO progress on lesson 11
  const sokhaLesson11 = progressStore.get("2:11") ?? null;
  const daraLesson11 = progressStore.get("3:11") ?? null;
  assert.equal(sokhaLesson11, null);
  assert.equal(daraLesson11?.status, "COMPLETED");
});
