/*
  Warnings:

  - You are about to drop the column `imageUrl` on the `ad_campaigns` table. All the data in the column will be lost.
  - You are about to drop the column `photoUrl` on the `journalist_profiles` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ad_campaigns" DROP COLUMN "imageUrl",
ADD COLUMN     "creativeMediaId" UUID;

-- AlterTable
ALTER TABLE "journalist_profiles" DROP COLUMN "photoUrl",
ADD COLUMN     "photoMediaId" UUID;

-- CreateTable
CREATE TABLE "outbox" (
    "id" UUID NOT NULL,
    "recipient" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "outbox_sentAt_nextAttemptAt_idx" ON "outbox"("sentAt", "nextAttemptAt");

-- AddForeignKey
ALTER TABLE "ad_campaigns" ADD CONSTRAINT "ad_campaigns_creativeMediaId_fkey" FOREIGN KEY ("creativeMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_profiles" ADD CONSTRAINT "journalist_profiles_photoMediaId_fkey" FOREIGN KEY ("photoMediaId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
