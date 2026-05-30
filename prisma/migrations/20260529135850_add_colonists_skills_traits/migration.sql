-- CreateEnum
CREATE TYPE "ColonistStatus" AS ENUM ('alive', 'dead', 'captured', 'banished', 'absent', 'prisoner');

-- CreateEnum
CREATE TYPE "ColonistRole" AS ENUM ('doctor', 'builder', 'researcher', 'cook', 'soldier', 'support', 'generalist');

-- CreateEnum
CREATE TYPE "PassionLevel" AS ENUM ('none', 'minor', 'major');

-- CreateEnum
CREATE TYPE "SkillName" AS ENUM ('shooting', 'melee', 'construction', 'mining', 'cooking', 'plants', 'animals', 'crafting', 'art', 'medicine', 'social', 'research');

-- CreateTable
CREATE TABLE "Colonist" (
    "id" TEXT NOT NULL,
    "colonyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nickname" TEXT,
    "biologicalAge" INTEGER,
    "role" "ColonistRole",
    "status" "ColonistStatus" NOT NULL DEFAULT 'alive',
    "healthNotes" TEXT,
    "personalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Colonist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "colonistId" TEXT NOT NULL,
    "name" "SkillName" NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 0,
    "passion" "PassionLevel" NOT NULL DEFAULT 'none',

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trait" (
    "id" TEXT NOT NULL,
    "colonistId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "Trait_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Colonist_colonyId_idx" ON "Colonist"("colonyId");

-- CreateIndex
CREATE INDEX "Colonist_status_idx" ON "Colonist"("status");

-- CreateIndex
CREATE INDEX "Colonist_role_idx" ON "Colonist"("role");

-- CreateIndex
CREATE INDEX "Skill_colonistId_idx" ON "Skill"("colonistId");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_colonistId_name_key" ON "Skill"("colonistId", "name");

-- CreateIndex
CREATE INDEX "Trait_colonistId_idx" ON "Trait"("colonistId");

-- AddForeignKey
ALTER TABLE "Colonist" ADD CONSTRAINT "Colonist_colonyId_fkey" FOREIGN KEY ("colonyId") REFERENCES "Colony"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_colonistId_fkey" FOREIGN KEY ("colonistId") REFERENCES "Colonist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trait" ADD CONSTRAINT "Trait_colonistId_fkey" FOREIGN KEY ("colonistId") REFERENCES "Colonist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
