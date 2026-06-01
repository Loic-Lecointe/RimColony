-- CreateEnum
CREATE TYPE "WorkType" AS ENUM ('fire', 'patient', 'doctor', 'cooking', 'construction', 'mining', 'plants', 'animals', 'crafting', 'cleaning', 'hauling', 'research');

-- CreateTable
CREATE TABLE "WorkPriority" (
    "id" TEXT NOT NULL,
    "colonistId" TEXT NOT NULL,
    "workType" "WorkType" NOT NULL,
    "priority" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkPriority_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WorkPriority_colonistId_idx" ON "WorkPriority"("colonistId");

-- CreateIndex
CREATE INDEX "WorkPriority_workType_idx" ON "WorkPriority"("workType");

-- CreateIndex
CREATE UNIQUE INDEX "WorkPriority_colonistId_workType_key" ON "WorkPriority"("colonistId", "workType");

-- AddForeignKey
ALTER TABLE "WorkPriority" ADD CONSTRAINT "WorkPriority_colonistId_fkey" FOREIGN KEY ("colonistId") REFERENCES "Colonist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
