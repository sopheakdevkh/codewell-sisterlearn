-- Drop unused legacy tables and enums
DROP TABLE IF EXISTS "WarmWish" CASCADE;
DROP TABLE IF EXISTS "Donation" CASCADE;
DROP TABLE IF EXISTS "CommunityPost" CASCADE;
DROP TABLE IF EXISTS "SiteContent" CASCADE;
DROP TYPE IF EXISTS "PaymentType";
DROP TYPE IF EXISTS "DonationStatus";

-- CreateEnum
CREATE TYPE "MaterialType" AS ENUM ('PDF', 'DOCUMENT', 'LINK', 'SLIDE', 'WORKSHEET');

-- CreateEnum
CREATE TYPE "LessonProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "Subject" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKm" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionKm" TEXT NOT NULL DEFAULT '',
    "gradeLevel" INTEGER NOT NULL DEFAULT 9,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chapter" (
    "id" SERIAL NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKm" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionKm" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Chapter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoLesson" (
    "id" SERIAL NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "chapterId" INTEGER NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKm" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionKm" TEXT NOT NULL DEFAULT '',
    "objectivesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "objectivesKm" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "youtubeInput" TEXT NOT NULL,
    "youtubeVideoId" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "durationSeconds" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "assignToAll" BOOLEAN NOT NULL DEFAULT true,
    "allowManualCompletion" BOOLEAN NOT NULL DEFAULT false,
    "createdById" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoLesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonMaterial" (
    "id" SERIAL NOT NULL,
    "lessonId" INTEGER NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKm" TEXT NOT NULL,
    "materialType" "MaterialType" NOT NULL DEFAULT 'DOCUMENT',
    "fileUrl" TEXT NOT NULL,
    "fileSizeBytes" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonAssignment" (
    "id" SERIAL NOT NULL,
    "lessonId" INTEGER NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKm" TEXT NOT NULL,
    "instructionsEn" TEXT NOT NULL DEFAULT '',
    "instructionsKm" TEXT NOT NULL DEFAULT '',
    "attachmentUrl" TEXT,
    "dueDaysAfterCompletion" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentAssignmentSubmission" (
    "id" SERIAL NOT NULL,
    "assignmentId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "submissionText" TEXT,
    "attachmentUrl" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentAssignmentSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonStudentTarget" (
    "id" SERIAL NOT NULL,
    "lessonId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonStudentTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentLessonProgress" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "lessonId" INTEGER NOT NULL,
    "status" "LessonProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "watchedSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastPositionSeconds" INTEGER NOT NULL DEFAULT 0,
    "completionPercentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trackingAvailable" BOOLEAN NOT NULL DEFAULT true,
    "manualCompletionApproved" BOOLEAN NOT NULL DEFAULT false,
    "manualCompletionRequested" BOOLEAN NOT NULL DEFAULT false,
    "manualCompletionReason" TEXT,
    "completedByManual" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "lastWatchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentLessonProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentLessonBookmark" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "lessonId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentLessonBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Subject_code_key" ON "Subject"("code");
CREATE INDEX "Subject_gradeLevel_sortOrder_idx" ON "Subject"("gradeLevel", "sortOrder");
CREATE INDEX "Chapter_subjectId_sortOrder_idx" ON "Chapter"("subjectId", "sortOrder");
CREATE INDEX "VideoLesson_subjectId_chapterId_sortOrder_idx" ON "VideoLesson"("subjectId", "chapterId", "sortOrder");
CREATE INDEX "VideoLesson_isPublished_sortOrder_idx" ON "VideoLesson"("isPublished", "sortOrder");
CREATE INDEX "LessonMaterial_lessonId_sortOrder_idx" ON "LessonMaterial"("lessonId", "sortOrder");
CREATE INDEX "LessonAssignment_lessonId_sortOrder_idx" ON "LessonAssignment"("lessonId", "sortOrder");
CREATE UNIQUE INDEX "StudentAssignmentSubmission_assignmentId_studentId_key" ON "StudentAssignmentSubmission"("assignmentId", "studentId");
CREATE INDEX "StudentAssignmentSubmission_studentId_idx" ON "StudentAssignmentSubmission"("studentId");
CREATE UNIQUE INDEX "LessonStudentTarget_lessonId_studentId_key" ON "LessonStudentTarget"("lessonId", "studentId");
CREATE INDEX "LessonStudentTarget_studentId_idx" ON "LessonStudentTarget"("studentId");
CREATE UNIQUE INDEX "StudentLessonProgress_studentId_lessonId_key" ON "StudentLessonProgress"("studentId", "lessonId");
CREATE INDEX "StudentLessonProgress_studentId_status_idx" ON "StudentLessonProgress"("studentId", "status");
CREATE INDEX "StudentLessonProgress_lessonId_status_idx" ON "StudentLessonProgress"("lessonId", "status");
CREATE UNIQUE INDEX "StudentLessonBookmark_studentId_lessonId_key" ON "StudentLessonBookmark"("studentId", "lessonId");
CREATE INDEX "StudentLessonBookmark_studentId_idx" ON "StudentLessonBookmark"("studentId");

-- AddForeignKey
ALTER TABLE "Chapter" ADD CONSTRAINT "Chapter_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VideoLesson" ADD CONSTRAINT "VideoLesson_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VideoLesson" ADD CONSTRAINT "VideoLesson_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VideoLesson" ADD CONSTRAINT "VideoLesson_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LessonMaterial" ADD CONSTRAINT "LessonMaterial_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "VideoLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonAssignment" ADD CONSTRAINT "LessonAssignment_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "VideoLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentAssignmentSubmission" ADD CONSTRAINT "StudentAssignmentSubmission_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "LessonAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentAssignmentSubmission" ADD CONSTRAINT "StudentAssignmentSubmission_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonStudentTarget" ADD CONSTRAINT "LessonStudentTarget_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "VideoLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonStudentTarget" ADD CONSTRAINT "LessonStudentTarget_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentLessonProgress" ADD CONSTRAINT "StudentLessonProgress_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentLessonProgress" ADD CONSTRAINT "StudentLessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "VideoLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentLessonBookmark" ADD CONSTRAINT "StudentLessonBookmark_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentLessonBookmark" ADD CONSTRAINT "StudentLessonBookmark_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "VideoLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

