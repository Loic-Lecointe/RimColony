-- CreateEnum
CREATE TYPE "ResourceCategory" AS ENUM ('food', 'medicine', 'material', 'component', 'weapon', 'apparel', 'power', 'animal', 'other');

-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "colonyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ResourceCategory" NOT NULL DEFAULT 'other',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "criticalThreshold" INTEGER NOT NULL DEFAULT 0,
    "unit" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resource_colonyId_idx" ON "Resource"("colonyId");

-- CreateIndex
CREATE INDEX "Resource_category_idx" ON "Resource"("category");

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_colonyId_fkey" FOREIGN KEY ("colonyId") REFERENCES "Colony"("id") ON DELETE CASCADE ON UPDATE CASCADE;
