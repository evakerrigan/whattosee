-- CreateEnum
CREATE TYPE "MovieMood" AS ENUM ('UPLIFTING', 'HEAVY');

-- AlterTable
ALTER TABLE "Movie" ADD COLUMN     "mood" "MovieMood";
