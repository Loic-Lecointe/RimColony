-- CreateEnum
CREATE TYPE "ResearchStatus" AS ENUM ('planned', 'inProgress', 'completed', 'paused', 'skipped');

-- CreateEnum
CREATE TYPE "ResearchCategory" AS ENUM ('production', 'defense', 'medicine', 'power', 'comfort', 'travel', 'ship', 'other');

-- CreateTable
CREATE TABLE "ResearchItem" (
    "id" TEXT NOT NULL,
    "colonyId" TEXT NOT NULL,
    "assignedColonistId" TEXT,
    "name" TEXT NOT NULL,
    "category" "ResearchCategory" NOT NULL DEFAULT 'other',
    "status" "ResearchStatus" NOT NULL DEFAULT 'planned',
    "priority" INTEGER NOT NULL DEFAULT 3,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ResearchItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ResearchItem_colonyId_idx" ON "ResearchItem"("colonyId");

-- CreateIndex
CREATE INDEX "ResearchItem_assignedColonistId_idx" ON "ResearchItem"("assignedColonistId");

-- CreateIndex
CREATE INDEX "ResearchItem_status_idx" ON "ResearchItem"("status");

-- CreateIndex
CREATE INDEX "ResearchItem_priority_idx" ON "ResearchItem"("priority");

-- AddForeignKey
ALTER TABLE "ResearchItem" ADD CONSTRAINT "ResearchItem_colonyId_fkey" FOREIGN KEY ("colonyId") REFERENCES "Colony"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResearchItem" ADD CONSTRAINT "ResearchItem_assignedColonistId_fkey" FOREIGN KEY ("assignedColonistId") REFERENCES "Colonist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
