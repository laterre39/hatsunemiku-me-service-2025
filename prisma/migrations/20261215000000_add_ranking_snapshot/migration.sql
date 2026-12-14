-- CreateTable
CREATE TABLE "voca_ranking_snapshot" (
    "id" SERIAL NOT NULL,
    "period" TEXT NOT NULL,
    "song_id" INTEGER NOT NULL,
    "rank" INTEGER NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voca_ranking_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "voca_ranking_snapshot_period_captured_at_idx" ON "voca_ranking_snapshot"("period", "captured_at");
