-- AlterTable
ALTER TABLE "ColonyObjective" ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "ColonyObjective_sortOrder_idx" ON "ColonyObjective"("sortOrder");
