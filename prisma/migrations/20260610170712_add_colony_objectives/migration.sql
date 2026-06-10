-- CreateEnum
CREATE TYPE "ObjectiveStatus" AS ENUM ('planned', 'inProgress', 'blocked', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "ObjectiveCategory" AS ENUM ('survival', 'defense', 'production', 'research', 'colonists', 'resources', 'construction', 'other');

-- CreateTable
CREATE TABLE "ColonyObjective" (
    "id" TEXT NOT NULL,
    "colonyId" TEXT NOT NULL,
    "assignedColonistId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "ObjectiveCategory" NOT NULL DEFAULT 'other',
    "status" "ObjectiveStatus" NOT NULL DEFAULT 'planned',
    "priority" INTEGER NOT NULL DEFAULT 3,
    "dueDay" INTEGER,
    "dueYear" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ColonyObjective_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ColonyObjective_colonyId_idx" ON "ColonyObjective"("colonyId");

-- CreateIndex
CREATE INDEX "ColonyObjective_assignedColonistId_idx" ON "ColonyObjective"("assignedColonistId");

-- CreateIndex
CREATE INDEX "ColonyObjective_status_idx" ON "ColonyObjective"("status");

-- CreateIndex
CREATE INDEX "ColonyObjective_priority_idx" ON "ColonyObjective"("priority");

-- CreateIndex
CREATE INDEX "ColonyObjective_category_idx" ON "ColonyObjective"("category");

-- AddForeignKey
ALTER TABLE "ColonyObjective" ADD CONSTRAINT "ColonyObjective_colonyId_fkey" FOREIGN KEY ("colonyId") REFERENCES "Colony"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ColonyObjective" ADD CONSTRAINT "ColonyObjective_assignedColonistId_fkey" FOREIGN KEY ("assignedColonistId") REFERENCES "Colonist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
