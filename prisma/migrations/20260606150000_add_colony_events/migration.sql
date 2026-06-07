-- CreateEnum
CREATE TYPE "ColonyEventType" AS ENUM ('raid', 'disease', 'death', 'recruitment', 'birth', 'resource', 'research', 'construction', 'diplomacy', 'quest', 'weather', 'social', 'other');

-- CreateEnum
CREATE TYPE "ColonyEventSeverity" AS ENUM ('info', 'positive', 'warning', 'danger', 'critical');

-- CreateTable
CREATE TABLE "ColonyEvent" (
    "id" TEXT NOT NULL,
    "colonyId" TEXT NOT NULL,
    "relatedColonistId" TEXT,
    "title" TEXT NOT NULL,
    "type" "ColonyEventType" NOT NULL DEFAULT 'other',
    "severity" "ColonyEventSeverity" NOT NULL DEFAULT 'info',
    "eventDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ColonyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ColonyEvent_colonyId_idx" ON "ColonyEvent"("colonyId");

-- CreateIndex
CREATE INDEX "ColonyEvent_relatedColonistId_idx" ON "ColonyEvent"("relatedColonistId");

-- CreateIndex
CREATE INDEX "ColonyEvent_type_idx" ON "ColonyEvent"("type");

-- CreateIndex
CREATE INDEX "ColonyEvent_severity_idx" ON "ColonyEvent"("severity");

-- CreateIndex
CREATE INDEX "ColonyEvent_eventDate_idx" ON "ColonyEvent"("eventDate");

-- AddForeignKey
ALTER TABLE "ColonyEvent" ADD CONSTRAINT "ColonyEvent_colonyId_fkey" FOREIGN KEY ("colonyId") REFERENCES "Colony"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ColonyEvent" ADD CONSTRAINT "ColonyEvent_relatedColonistId_fkey" FOREIGN KEY ("relatedColonistId") REFERENCES "Colonist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
