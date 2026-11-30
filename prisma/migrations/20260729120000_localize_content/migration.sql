-- Локализация контента: базовое поле — английский, *Ru — русский.
-- Существующие строки заполнены по-русски, поэтому переносим их в *Ru;
-- английские значения приезжают при пересеве (npm run db:seed).

-- AlterTable Movie
ALTER TABLE "Movie" ADD COLUMN     "titleRu" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionRu" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reviewRu" TEXT NOT NULL DEFAULT '';

UPDATE "Movie" SET "titleRu" = "title", "descriptionRu" = "description", "reviewRu" = "review";

ALTER TABLE "Movie" ALTER COLUMN "titleRu" DROP DEFAULT,
ALTER COLUMN "descriptionRu" DROP DEFAULT,
ALTER COLUMN "reviewRu" DROP DEFAULT;

-- AlterTable Genre
ALTER TABLE "Genre" ADD COLUMN     "nameRu" TEXT NOT NULL DEFAULT '';

UPDATE "Genre" SET "nameRu" = "name";

ALTER TABLE "Genre" ALTER COLUMN "nameRu" DROP DEFAULT;

-- AlterTable Country
ALTER TABLE "Country" ADD COLUMN     "nameRu" TEXT NOT NULL DEFAULT '';

UPDATE "Country" SET "nameRu" = "name";

ALTER TABLE "Country" ALTER COLUMN "nameRu" DROP DEFAULT;

-- AlterTable Healing
ALTER TABLE "Healing" ADD COLUMN     "titleRu" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionRu" TEXT;

UPDATE "Healing" SET "titleRu" = "title", "descriptionRu" = "description";

ALTER TABLE "Healing" ALTER COLUMN "titleRu" DROP DEFAULT;
