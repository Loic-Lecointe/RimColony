-- CreateEnum
CREATE TYPE "ColonyStatus" AS ENUM ('ongoing', 'completed', 'abandoned', 'lost', 'archived');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Colony" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "biome" TEXT,
    "storyteller" TEXT,
    "difficulty" TEXT,
    "currentDay" INTEGER,
    "currentYear" INTEGER,
    "status" "ColonyStatus" NOT NULL DEFAULT 'ongoing',
    "mainGoal" TEXT,
    "description" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Colony_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Colony_userId_idx" ON "Colony"("userId");

-- CreateIndex
CREATE INDEX "Colony_status_idx" ON "Colony"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Colony_userId_slug_key" ON "Colony"("userId", "slug");

-- AddForeignKey
ALTER TABLE "Colony" ADD CONSTRAINT "Colony_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
