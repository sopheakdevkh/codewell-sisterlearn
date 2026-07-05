UPDATE "TeamMember" SET "statusEn" = 'WMAD' WHERE "statusEn" = 'Active';
UPDATE "TeamMember" SET "statusKm" = 'WMAD' WHERE "statusKm" = 'សកម្ម';

ALTER TABLE "TeamMember" ALTER COLUMN "statusEn" SET DEFAULT 'WMAD';
ALTER TABLE "TeamMember" ALTER COLUMN "statusKm" SET DEFAULT 'WMAD';
