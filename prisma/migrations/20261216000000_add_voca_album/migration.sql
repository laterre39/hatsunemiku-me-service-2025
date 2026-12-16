-- CreateTable
CREATE TABLE "voca_album" (
    "id" SERIAL NOT NULL,
    "vocadb_id" INTEGER NOT NULL,
    "comment" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "voca_album_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "voca_album_vocadb_id_key" ON "voca_album"("vocadb_id");
