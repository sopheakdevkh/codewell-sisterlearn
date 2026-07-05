-- CreateTable
CREATE TABLE "SiteContent" (
    "id" SERIAL NOT NULL,
    "locale" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteContent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SiteContent_locale_key" ON "SiteContent"("locale");
