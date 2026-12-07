import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCompletionPercentage,
  canStudentCompleteLesson,
  extractYouTubeVideoId,
  formatDuration,
  getAdjacentLessons,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isEligibleForCompletion,
  isLessonAccessibleToStudent,
  mergeProgressUpdate,
  parseDurationInput,
  pickLocalizedList,
  pickLocalizedText,
  sanitizeAssignmentForStudent,
  validateLessonPayload,
} from "../lib/video-learning.ts";

test("extractYouTubeVideoId parses URLs and raw 11-char IDs", () => {
  assert.equal(extractYouTubeVideoId("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(
    extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s"),
    "dQw4w9WgXcQ",
  );
  assert.equal(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?si=abc"), "dQw4w9WgXcQ");
  assert.equal(
    extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ",
  );
  assert.equal(
    extractYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ",
  );
  assert.equal(
    extractYouTubeVideoId("https://m.youtube.com/watch?v=abc123_-XYZ"),
    "abc123_-XYZ",
  );
  assert.equal(extractYouTubeVideoId("https://vimeo.com/123456"), null);
  assert.equal(extractYouTubeVideoId("short"), null);
  assert.equal(extractYouTubeVideoId(""), null);
});

test("getYouTubeEmbedUrl disables autoplay and uses privacy-enhanced host", () => {
  const embed = getYouTubeEmbedUrl("dQw4w9WgXcQ");
  assert.ok(embed.startsWith("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"));
  assert.ok(embed.includes("autoplay=0"));
  assert.ok(!embed.includes("autoplay=1"));
  assert.equal(
    getYouTubeThumbnailUrl("dQw4w9WgXcQ", "mq"),
    "https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg",
  );
});

test("duration formatting and parsing support seconds and MM:SS / HH:MM:SS", () => {
  assert.equal(parseDurationInput(600), 600);
  assert.equal(parseDurationInput("10:00"), 600);
  assert.equal(parseDurationInput("1:05:30"), 3930);
  assert.equal(parseDurationInput("0"), null);
  assert.equal(parseDurationInput("-10"), null);
  assert.equal(formatDuration(65), "1:05");
  assert.equal(formatDuration(3930), "1:05:30");
});

test("90% watched completion eligibility and manual fallback rules", () => {
  assert.equal(calculateCompletionPercentage(0, 100), 0);
  assert.equal(calculateCompletionPercentage(89, 100), 89);
  assert.equal(calculateCompletionPercentage(90, 100), 90);
  assert.equal(calculateCompletionPercentage(150, 100), 100);

  assert.equal(isEligibleForCompletion(89, 100), false);
  assert.equal(isEligibleForCompletion(90, 100), true);
  assert.equal(isEligibleForCompletion(540, 600), true);

  // Tracked below 90% must be rejected even if allowManualCompletion is true
  const trackedNotEnough = canStudentCompleteLesson({
    watchedSeconds: 50,
    durationSeconds: 100,
    trackingAvailable: true,
    allowManualCompletion: true,
    manualCompletionApproved: false,
  });
  assert.deepEqual(trackedNotEnough, {
    allowed: false,
    mode: null,
    reason: "WATCH_THRESHOLD_NOT_MET",
  });

  // Tracked >= 90% is allowed
  const trackedReady = canStudentCompleteLesson({
    watchedSeconds: 90,
    durationSeconds: 100,
    trackingAvailable: true,
    allowManualCompletion: false,
    manualCompletionApproved: false,
  });
  assert.deepEqual(trackedReady, {
    allowed: true,
    mode: "TRACKED",
    reason: "ELIGIBLE",
  });

  // Tracking unavailable without admin approval is blocked
  const unavailableUnapproved = canStudentCompleteLesson({
    watchedSeconds: 0,
    durationSeconds: 100,
    trackingAvailable: false,
    allowManualCompletion: false,
    manualCompletionApproved: false,
  });
  assert.deepEqual(unavailableUnapproved, {
    allowed: false,
    mode: null,
    reason: "MANUAL_APPROVAL_REQUIRED",
  });

  // Tracking unavailable with lesson-level or student-level admin approval is allowed
  const unavailableApproved = canStudentCompleteLesson({
    watchedSeconds: 0,
    durationSeconds: 100,
    trackingAvailable: false,
    allowManualCompletion: true,
    manualCompletionApproved: false,
  });
  assert.deepEqual(unavailableApproved, {
    allowed: true,
    mode: "MANUAL",
    reason: "ELIGIBLE",
  });
});

test("mergeProgressUpdate keeps monotonic watchedSeconds and updates resume position", () => {
  const first = mergeProgressUpdate(
    {
      status: "NOT_STARTED",
      watchedSeconds: 0,
      lastPositionSeconds: 0,
      completionPercentage: 0,
      trackingAvailable: true,
    },
    { watchedSeconds: 45, lastPositionSeconds: 45 },
    100,
  );
  assert.equal(first.status, "IN_PROGRESS");
  assert.equal(first.watchedSeconds, 45);
  assert.equal(first.lastPositionSeconds, 45);
  assert.equal(first.completionPercentage, 45);

  // Rewinding to re-watch at 10s must keep watchedSeconds at 45s while saving 10s position
  const rewound = mergeProgressUpdate(first, { watchedSeconds: 20, lastPositionSeconds: 10 }, 100);
  assert.equal(rewound.watchedSeconds, 45);
  assert.equal(rewound.lastPositionSeconds, 10);
});

test("validateLessonPayload validates bilingual lesson, materials, assignments, and targeting", () => {
  const valid = validateLessonPayload({
    subjectId: 1,
    chapterId: 2,
    titleEn: "Linear Equations",
    titleKm: "សមីការដឺក្រេទី១",
    descriptionEn: "Learn linear equations.",
    descriptionKm: "រៀនអំពីសមីការដឺក្រេទី១។",
    objectivesEn: ["Solve ax + b = 0"],
    objectivesKm: ["ដោះស្រាយ ax + b = 0"],
    youtubeInput: "https://youtu.be/dQw4w9WgXcQ",
    durationSeconds: "12:00",
    isPublished: true,
    assignToAll: false,
    assignedStudentIds: [10, 11],
    allowManualCompletion: true,
    materials: [
      {
        titleEn: "Worksheet PDF",
        titleKm: "សន្លឹកកិច្ចការ",
        materialType: "PDF",
        fileUrl: "/uploads/123-abc.pdf",
      },
    ],
    assignments: [
      {
        titleEn: "Practice Set 1",
        titleKm: "លំហាត់ទី១",
        instructionsEn: "Solve exercises 1 to 5.",
        instructionsKm: "ដោះស្រាយលំហាត់ ១ ដល់ ៥។",
      },
    ],
  });

  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.youtubeVideoId, "dQw4w9WgXcQ");
    assert.equal(valid.data.durationSeconds, 720);
    assert.deepEqual(valid.data.assignedStudentIds, [10, 11]);
    assert.equal(valid.data.materials.length, 1);
    assert.equal(valid.data.assignments.length, 1);
  }

  const invalidYoutube = validateLessonPayload({
    subjectId: 1,
    chapterId: 2,
    titleEn: "Bad Video",
    youtubeInput: "https://example.com/not-youtube",
    durationSeconds: 300,
  });
  assert.equal(invalidYoutube.ok, false);

  const invalidTargets = validateLessonPayload({
    subjectId: 1,
    chapterId: 2,
    titleEn: "No Students",
    youtubeInput: "dQw4w9WgXcQ",
    durationSeconds: 300,
    assignToAll: false,
    assignedStudentIds: [],
  });
  assert.equal(invalidTargets.ok, false);
});

test("lesson visibility, prev/next navigation, localization, and assignment locking", () => {
  assert.equal(
    isLessonAccessibleToStudent(
      { isPublished: false, assignToAll: true, studentTargets: [] },
      5,
    ),
    false,
  );
  assert.equal(
    isLessonAccessibleToStudent(
      { isPublished: true, assignToAll: false, studentTargets: [{ studentId: 7 }] },
      5,
    ),
    false,
  );
  assert.equal(
    isLessonAccessibleToStudent(
      { isPublished: true, assignToAll: false, studentTargets: [{ studentId: 5 }] },
      5,
    ),
    true,
  );

  const nav = getAdjacentLessons([{ id: 10 }, { id: 20 }, { id: 30 }], 20);
  assert.equal(nav.previousLesson?.id, 10);
  assert.equal(nav.nextLesson?.id, 30);

  const lockedAsg = sanitizeAssignmentForStudent(
    {
      id: 1,
      lessonId: 20,
      titleEn: "Homework",
      titleKm: "កិច្ចការផ្ទះ",
      instructionsEn: "Secret answers/instructions",
      instructionsKm: "សេចក្តីណែនាំ",
      attachmentUrl: "/uploads/123-ws.pdf",
      dueDaysAfterCompletion: 3,
    },
    false,
  );
  assert.equal(lockedAsg.locked, true);
  assert.equal(lockedAsg.instructionsEn, "");
  assert.equal(lockedAsg.attachmentUrl, null);

  const unlockedAsg = sanitizeAssignmentForStudent(
    {
      id: 1,
      lessonId: 20,
      titleEn: "Homework",
      titleKm: "កិច្ចការផ្ទះ",
      instructionsEn: "Full instructions",
      instructionsKm: "សេចក្តីណែនាំពេញ",
      attachmentUrl: "/uploads/123-ws.pdf",
      dueDaysAfterCompletion: 3,
    },
    true,
  );
  assert.equal(unlockedAsg.locked, false);
  assert.equal(unlockedAsg.instructionsEn, "Full instructions");
  assert.equal(unlockedAsg.attachmentUrl, "/uploads/123-ws.pdf");

  assert.equal(pickLocalizedText("English", "ខ្មែរ", "km"), "ខ្មែរ");
  assert.equal(pickLocalizedText("English", "", "km"), "English");
  assert.deepEqual(pickLocalizedList(["Obj 1"], ["គោលបំណង ១"], "km"), ["គោលបំណង ១"]);
});

