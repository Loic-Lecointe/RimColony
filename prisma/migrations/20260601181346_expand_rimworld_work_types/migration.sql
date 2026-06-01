/*
  Warnings:

  - The values [fire,cooking,construction,mining,plants,animals,crafting,cleaning,hauling] on the enum `WorkType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "CombatRole" AS ENUM ('none', 'ranged', 'melee', 'support', 'pacifist');

-- AlterEnum
BEGIN;
CREATE TYPE "WorkType_new" AS ENUM ('firefight', 'patient', 'doctor', 'bedRest', 'basic', 'warden', 'handle', 'cook', 'hunt', 'construct', 'grow', 'mine', 'plantCut', 'smith', 'tailor', 'art', 'craft', 'haul', 'clean', 'research');
ALTER TABLE "WorkPriority" ALTER COLUMN "workType" TYPE "WorkType_new" USING ("workType"::text::"WorkType_new");
ALTER TYPE "WorkType" RENAME TO "WorkType_old";
ALTER TYPE "WorkType_new" RENAME TO "WorkType";
DROP TYPE "public"."WorkType_old";
COMMIT;

-- AlterTable
ALTER TABLE "Colonist" ADD COLUMN     "adulthoodBackstory" TEXT,
ADD COLUMN     "childhoodBackstory" TEXT,
ADD COLUMN     "combatRole" "CombatRole",
ADD COLUMN     "gearNotes" TEXT,
ADD COLUMN     "incapableOf" TEXT,
ADD COLUMN     "moodNotes" TEXT;
