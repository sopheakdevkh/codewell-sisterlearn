-- CreateTable
CREATE TABLE "TeamMember" (
    "id" SERIAL NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKm" TEXT NOT NULL,
    "roleEn" TEXT NOT NULL,
    "roleKm" TEXT NOT NULL,
    "headlineEn" TEXT NOT NULL DEFAULT '',
    "headlineKm" TEXT NOT NULL DEFAULT '',
    "badgeEn" TEXT NOT NULL DEFAULT '',
    "badgeKm" TEXT NOT NULL DEFAULT '',
    "statusEn" TEXT NOT NULL DEFAULT 'Active',
    "statusKm" TEXT NOT NULL DEFAULT 'សកម្ម',
    "imageSrc" TEXT NOT NULL,
    "imageAlt" TEXT NOT NULL DEFAULT '',
    "accent" TEXT NOT NULL DEFAULT 'emerald',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TeamMember_sortOrder_idx" ON "TeamMember"("sortOrder");

-- CreateIndex
CREATE INDEX "TeamMember_isPublished_idx" ON "TeamMember"("isPublished");
