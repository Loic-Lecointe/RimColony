/*
  Expands RimWorld work types and adds advanced colonist profile fields.
  Existing local data using the old work type enum is migrated to the closest
  new value so this migration does not require a database reset.
*/

-- CreateEnum
CREATE TYPE "CombatRole" AS ENUM ('none', 'ranged', 'melee', 'support', 'pacifist');

-- AlterEnum with value mapping
BEGIN;
CREATE TYPE "WorkType_new" AS ENUM ('firefight', 'patient', 'doctor', 'bedRest', 'basic', 'warden', 'handle', 'cook', 'hunt', 'construct', 'grow', 'mine', 'plantCut', 'smith', 'tailor', 'art', 'craft', 'haul', 'clean', 'research');
ALTER TABLE "WorkPriority" ALTER COLUMN "workType" TYPE "WorkType_new" USING (
  CASE "workType"::text
    WHEN 'fire' THEN 'firefight'
    WHEN 'cooking' THEN 'cook'
    WHEN 'construction' THEN 'construct'
    WHEN 'mining' THEN 'mine'
    WHEN 'plants' THEN 'grow'
    WHEN 'animals' THEN 'handle'
    WHEN 'crafting' THEN 'craft'
    WHEN 'cleaning' THEN 'clean'
    WHEN 'hauling' THEN 'haul'
    ELSE "workType"::text
  END
)::"WorkType_new";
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
