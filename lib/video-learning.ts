import type { Locale } from "@/lib/i18n/types";

export const COMPLETION_THRESHOLD_RATIO = 0.9;
export const COMPLETION_THRESHOLD_PERCENT = 90;

export const MATERIAL_TYPES = ["PDF", "DOCUMENT", "LINK", "SLIDE", "WORKSHEET"] as const;
export type MaterialTypeValue = (typeof MATERIAL_TYPES)[number];

export const PROGRESS_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] as const;
export type ProgressStatusValue = (typeof PROGRESS_STATUSES)[number];

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

/**
 * Extracts a canonical 11-character YouTube video ID from a URL or raw video ID.
 */
export function extractYouTubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let url: URL;
  try {
    url = new URL(trimmed.startsWith("http://") || trimmed.startsWith("https://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  if (host === "youtu.be" || host === "www.youtu.be") {
    const firstSegment = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return YOUTUBE_ID_REGEX.test(firstSegment) ? firstSegment : null;
  }

  const vParam = url.searchParams.get("v")?.trim() ?? "";
  if (YOUTUBE_ID_REGEX.test(vParam)) {
    return vParam;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length >= 2 && ["embed", "shorts", "live", "v"].includes(segments[0])) {
    const candidate = segments[1] ?? "";
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  }

  return null;
}

/**
 * Builds a bandwidth-friendly YouTube thumbnail URL.
 */
export function getYouTubeThumbnailUrl(
  videoId: string,
  quality: "mq" | "hq" = "mq",
): string {
  const safeId = extractYouTubeVideoId(videoId) ?? videoId;
  const filename = quality === "hq" ? "hqdefault.jpg" : "mqdefault.jpg";
  return `https://i.ytimg.com/vi/${encodeURIComponent(safeId)}/${filename}`;
}

export function getYouTubeWatchUrl(videoId: string): string {
  const safeId = extractYouTubeVideoId(videoId) ?? videoId;
  return `https://www.youtube.com/watch?v=${encodeURIComponent(safeId)}`;
}

/**
 * Privacy-enhanced official YouTube embed URL with autoplay strictly disabled.
 */
export function getYouTubeEmbedUrl(videoId: string): string {
  const safeId = extractYouTubeVideoId(videoId) ?? videoId;
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(safeId)}?autoplay=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;
}

export function pickLocalizedText(
  enText: string | null | undefined,
  kmText: string | null | undefined,
  locale: Locale,
): string {
  const en = (enText ?? "").trim();
  const km = (kmText ?? "").trim();
  if (locale === "km") {
    return km || en;
  }
  return en || km;
}

export function pickLocalizedList(
  enList: string[] | null | undefined,
  kmList: string[] | null | undefined,
  locale: Locale,
): string[] {
  const en = (enList ?? []).map((item) => item.trim()).filter(Boolean);
  const km = (kmList ?? []).map((item) => item.trim()).filter(Boolean);
  if (locale === "km") {
    return km.length > 0 ? km : en;
  }
  return en.length > 0 ? en : km;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function parseDurationInput(raw: string | number): number | null {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return null;
    const rounded = Math.round(raw);
    return rounded > 0 && rounded <= 43200 ? rounded : null;
  }
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const secs = Number(trimmed);
    return secs > 0 && secs <= 43200 ? secs : null;
  }

  const parts = trimmed.split(":").map((part) => part.trim());
  if (parts.length === 2 || parts.length === 3) {
    const nums = parts.map((p) => (/^\d+$/.test(p) ? Number(p) : NaN));
    if (nums.some((n) => !Number.isFinite(n))) return null;
    const total =
      parts.length === 2
        ? nums[0] * 60 + nums[1]
        : nums[0] * 3600 + nums[1] * 60 + nums[2];
    return total > 0 && total <= 43200 ? total : null;
  }

  return null;
}

export function calculateCompletionPercentage(
  watchedSeconds: number,
  durationSeconds: number,
): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return 0;
  }
  const safeWatched = Number.isFinite(watchedSeconds) ? Math.max(0, watchedSeconds) : 0;
  const clamped = Math.min(durationSeconds, safeWatched);
  return Math.min(100, Math.round((clamped / durationSeconds) * 1000) / 10);
}

export function isEligibleForCompletion(
  watchedSeconds: number,
  durationSeconds: number,
): boolean {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return false;
  }
  const safeWatched = Number.isFinite(watchedSeconds) ? Math.max(0, watchedSeconds) : 0;
  return safeWatched / durationSeconds >= COMPLETION_THRESHOLD_RATIO;
}

export function canStudentCompleteLesson(params: {
  watchedSeconds: number;
  durationSeconds: number;
  trackingAvailable: boolean;
  allowManualCompletion: boolean;
  manualCompletionApproved: boolean;
}): {
  allowed: boolean;
  mode: "TRACKED" | "MANUAL" | null;
  reason: "ELIGIBLE" | "WATCH_THRESHOLD_NOT_MET" | "MANUAL_APPROVAL_REQUIRED";
} {
  if (isEligibleForCompletion(params.watchedSeconds, params.durationSeconds)) {
    return { allowed: true, mode: "TRACKED", reason: "ELIGIBLE" };
  }

  if (params.manualCompletionApproved) {
    return { allowed: true, mode: "MANUAL", reason: "ELIGIBLE" };
  }

  if (!params.trackingAvailable && params.allowManualCompletion) {
    return { allowed: true, mode: "MANUAL", reason: "ELIGIBLE" };
  }

  if (!params.trackingAvailable) {
    return { allowed: false, mode: null, reason: "MANUAL_APPROVAL_REQUIRED" };
  }

  return { allowed: false, mode: null, reason: "WATCH_THRESHOLD_NOT_MET" };
}

export function mergeProgressUpdate(
  current: {
    status: ProgressStatusValue;
    watchedSeconds: number;
    lastPositionSeconds: number;
    completionPercentage: number;
    trackingAvailable: boolean;
  },
  incoming: {
    watchedSeconds?: number;
    deltaWatchedSeconds?: number;
    lastPositionSeconds?: number;
    trackingAvailable?: boolean;
  },
  durationSeconds: number,
) {
  const safeDuration = Math.max(1, Math.floor(durationSeconds));
  const trackingAvailable =
    typeof incoming.trackingAvailable === "boolean"
      ? incoming.trackingAvailable
      : current.trackingAvailable;

  let nextWatched = current.watchedSeconds;

  if (typeof incoming.deltaWatchedSeconds === "number" && Number.isFinite(incoming.deltaWatchedSeconds)) {
    const delta = Math.max(0, Math.min(120, Math.round(incoming.deltaWatchedSeconds)));
    nextWatched = Math.min(safeDuration, Math.max(nextWatched, current.watchedSeconds + delta));
  }

  if (typeof incoming.watchedSeconds === "number" && Number.isFinite(incoming.watchedSeconds)) {
    const candidate = Math.max(0, Math.min(safeDuration, Math.round(incoming.watchedSeconds)));
    nextWatched = Math.max(nextWatched, candidate);
  }

  const nextPosition =
    typeof incoming.lastPositionSeconds === "number" && Number.isFinite(incoming.lastPositionSeconds)
      ? Math.max(0, Math.min(safeDuration, Math.floor(incoming.lastPositionSeconds)))
      : current.lastPositionSeconds;

  const computedPercentage = calculateCompletionPercentage(nextWatched, safeDuration);
  const completionPercentage =
    current.status === "COMPLETED"
      ? Math.max(100, current.completionPercentage)
      : Math.max(current.completionPercentage, computedPercentage);

  const status: ProgressStatusValue =
    current.status === "COMPLETED"
      ? "COMPLETED"
      : nextWatched > 0 || nextPosition > 0 || !trackingAvailable
        ? "IN_PROGRESS"
        : "NOT_STARTED";

  return {
    status,
    watchedSeconds: nextWatched,
    lastPositionSeconds: nextPosition,
    completionPercentage,
    trackingAvailable,
  };
}

export function isValidUrlOrUploadPath(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/")) {
    return /^\/uploads\/[a-zA-Z0-9._-]+$/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export type LessonMaterialInput = {
  titleEn: string;
  titleKm: string;
  materialType: MaterialTypeValue;
  fileUrl: string;
  fileSizeBytes: number | null;
};

export type LessonAssignmentInput = {
  titleEn: string;
  titleKm: string;
  instructionsEn: string;
  instructionsKm: string;
  attachmentUrl: string | null;
  dueDaysAfterCompletion: number | null;
};

export type ValidatedLessonPayload = {
  subjectId: number;
  chapterId: number;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  objectivesEn: string[];
  objectivesKm: string[];
  youtubeInput: string;
  youtubeVideoId: string;
  thumbnailUrl: string | null;
  durationSeconds: number;
  isPublished: boolean;
  assignToAll: boolean;
  assignedStudentIds: number[];
  allowManualCompletion: boolean;
  materials: LessonMaterialInput[];
  assignments: LessonAssignmentInput[];
};

function normalizeStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean)
      .slice(0, 20);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  return [];
}

export function validateLessonPayload(
  rawBody: unknown,
): { ok: true; data: ValidatedLessonPayload } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const body = rawBody as Record<string, unknown>;
  const subjectId = Number(body.subjectId);
  const chapterId = Number(body.chapterId);

  if (!Number.isInteger(subjectId) || subjectId <= 0) {
    return { ok: false, error: "Please select a valid subject." };
  }
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return { ok: false, error: "Please select a valid chapter." };
  }

  const titleEnRaw = typeof body.titleEn === "string" ? body.titleEn.trim() : "";
  const titleKmRaw = typeof body.titleKm === "string" ? body.titleKm.trim() : "";
  if (!titleEnRaw && !titleKmRaw) {
    return { ok: false, error: "Lesson title is required in English or Khmer." };
  }
  const titleEn = (titleEnRaw || titleKmRaw).slice(0, 200);
  const titleKm = (titleKmRaw || titleEnRaw).slice(0, 200);

  const descriptionEn =
    typeof body.descriptionEn === "string" ? body.descriptionEn.trim().slice(0, 4000) : "";
  const descriptionKm =
    typeof body.descriptionKm === "string" ? body.descriptionKm.trim().slice(0, 4000) : "";

  const objectivesEn = normalizeStringList(body.objectivesEn);
  const objectivesKm = normalizeStringList(body.objectivesKm);

  const youtubeInput = typeof body.youtubeInput === "string" ? body.youtubeInput.trim() : "";
  const youtubeVideoId = extractYouTubeVideoId(youtubeInput);
  if (!youtubeVideoId) {
    return {
      ok: false,
      error: "Please enter a valid YouTube video URL or 11-character video ID.",
    };
  }

  const durationSeconds = parseDurationInput(
    typeof body.durationSeconds === "number" || typeof body.durationSeconds === "string"
      ? body.durationSeconds
      : "",
  );
  if (!durationSeconds) {
    return {
      ok: false,
      error: "Please configure a valid video duration in seconds (1s to 12h).",
    };
  }

  let thumbnailUrl: string | null = null;
  if (typeof body.thumbnailUrl === "string" && body.thumbnailUrl.trim()) {
    const candidate = body.thumbnailUrl.trim();
    if (!isValidUrlOrUploadPath(candidate)) {
      return { ok: false, error: "Thumbnail must be a valid URL or uploaded image." };
    }
    thumbnailUrl = candidate;
  }

  const isPublished = Boolean(body.isPublished);
  const assignToAll = body.assignToAll === undefined ? true : Boolean(body.assignToAll);
  const allowManualCompletion = Boolean(body.allowManualCompletion);

  const assignedStudentIds = Array.isArray(body.assignedStudentIds)
    ? [...new Set(body.assignedStudentIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0))]
    : [];

  if (!assignToAll && assignedStudentIds.length === 0) {
    return {
      ok: false,
      error: "Select at least one student or assign the lesson to all students.",
    };
  }

  const materials: LessonMaterialInput[] = [];
  if (Array.isArray(body.materials)) {
    for (const item of body.materials) {
      if (!item || typeof item !== "object") continue;
      const m = item as Record<string, unknown>;
      const mTitleEn = typeof m.titleEn === "string" ? m.titleEn.trim() : "";
      const mTitleKm = typeof m.titleKm === "string" ? m.titleKm.trim() : "";
      const fileUrl = typeof m.fileUrl === "string" ? m.fileUrl.trim() : "";
      if (!mTitleEn && !mTitleKm && !fileUrl) continue;

      if ((!mTitleEn && !mTitleKm) || !fileUrl) {
        return { ok: false, error: "Each learning material requires a title and file/URL." };
      }
      if (!isValidUrlOrUploadPath(fileUrl)) {
        return { ok: false, error: `Invalid material URL: ${fileUrl}` };
      }

      const rawType = typeof m.materialType === "string" ? m.materialType.toUpperCase() : "DOCUMENT";
      const materialType: MaterialTypeValue = (MATERIAL_TYPES as readonly string[]).includes(rawType)
        ? (rawType as MaterialTypeValue)
        : "DOCUMENT";

      const fileSizeBytes =
        typeof m.fileSizeBytes === "number" && Number.isFinite(m.fileSizeBytes) && m.fileSizeBytes >= 0
          ? Math.round(m.fileSizeBytes)
          : null;

      materials.push({
        titleEn: (mTitleEn || mTitleKm).slice(0, 200),
        titleKm: (mTitleKm || mTitleEn).slice(0, 200),
        materialType,
        fileUrl,
        fileSizeBytes,
      });
    }
  }

  const assignments: LessonAssignmentInput[] = [];
  if (Array.isArray(body.assignments)) {
    for (const item of body.assignments) {
      if (!item || typeof item !== "object") continue;
      const a = item as Record<string, unknown>;
      const aTitleEn = typeof a.titleEn === "string" ? a.titleEn.trim() : "";
      const aTitleKm = typeof a.titleKm === "string" ? a.titleKm.trim() : "";
      const instructionsEn =
        typeof a.instructionsEn === "string" ? a.instructionsEn.trim().slice(0, 4000) : "";
      const instructionsKm =
        typeof a.instructionsKm === "string" ? a.instructionsKm.trim().slice(0, 4000) : "";
      const attachmentUrlRaw = typeof a.attachmentUrl === "string" ? a.attachmentUrl.trim() : "";

      if (!aTitleEn && !aTitleKm && !instructionsEn && !instructionsKm && !attachmentUrlRaw) {
        continue;
      }

      if (!aTitleEn && !aTitleKm) {
        return { ok: false, error: "Each assignment requires a title." };
      }

      if (attachmentUrlRaw && !isValidUrlOrUploadPath(attachmentUrlRaw)) {
        return { ok: false, error: `Invalid assignment attachment URL: ${attachmentUrlRaw}` };
      }

      const dueRaw = a.dueDaysAfterCompletion;
      const dueDaysAfterCompletion =
        dueRaw !== null &&
        dueRaw !== undefined &&
        dueRaw !== "" &&
        Number.isInteger(Number(dueRaw)) &&
        Number(dueRaw) >= 0
          ? Number(dueRaw)
          : null;

      assignments.push({
        titleEn: (aTitleEn || aTitleKm).slice(0, 200),
        titleKm: (aTitleKm || aTitleEn).slice(0, 200),
        instructionsEn: instructionsEn || instructionsKm,
        instructionsKm: instructionsKm || instructionsEn,
        attachmentUrl: attachmentUrlRaw || null,
        dueDaysAfterCompletion,
      });
    }
  }

  return {
    ok: true,
    data: {
      subjectId,
      chapterId,
      titleEn,
      titleKm,
      descriptionEn,
      descriptionKm,
      objectivesEn,
      objectivesKm,
      youtubeInput,
      youtubeVideoId,
      thumbnailUrl,
      durationSeconds,
      isPublished,
      assignToAll,
      assignedStudentIds,
      allowManualCompletion,
      materials,
      assignments,
    },
  };
}

export function isLessonAccessibleToStudent(
  lesson: {
    isPublished: boolean;
    assignToAll: boolean;
    studentTargets: Array<{ studentId: number }>;
  },
  studentId: number,
): boolean {
  if (!lesson.isPublished) return false;
  if (lesson.assignToAll) return true;
  return lesson.studentTargets.some((target) => target.studentId === studentId);
}

export function getAdjacentLessons<T extends { id: number }>(
  orderedLessons: T[],
  currentLessonId: number,
): { previousLesson: T | null; nextLesson: T | null } {
  const index = orderedLessons.findIndex((item) => item.id === currentLessonId);
  if (index === -1) {
    return { previousLesson: null, nextLesson: null };
  }
  return {
    previousLesson: index > 0 ? orderedLessons[index - 1] : null,
    nextLesson: index < orderedLessons.length - 1 ? orderedLessons[index + 1] : null,
  };
}

export function sanitizeAssignmentForStudent<
  T extends {
    id: number;
    lessonId: number;
    titleEn: string;
    titleKm: string;
    instructionsEn: string;
    instructionsKm: string;
    attachmentUrl: string | null;
    dueDaysAfterCompletion: number | null;
  },
  S = unknown,
>(assignment: T, isLessonCompleted: boolean, submission: S | null = null) {
  if (!isLessonCompleted) {
    return {
      id: assignment.id,
      lessonId: assignment.lessonId,
      titleEn: assignment.titleEn,
      titleKm: assignment.titleKm,
      instructionsEn: "",
      instructionsKm: "",
      attachmentUrl: null,
      dueDaysAfterCompletion: assignment.dueDaysAfterCompletion,
      locked: true,
      submission: null,
    };
  }

  return {
    id: assignment.id,
    lessonId: assignment.lessonId,
    titleEn: assignment.titleEn,
    titleKm: assignment.titleKm,
    instructionsEn: assignment.instructionsEn,
    instructionsKm: assignment.instructionsKm,
    attachmentUrl: assignment.attachmentUrl,
    dueDaysAfterCompletion: assignment.dueDaysAfterCompletion,
    locked: false,
    submission,
  };
}

