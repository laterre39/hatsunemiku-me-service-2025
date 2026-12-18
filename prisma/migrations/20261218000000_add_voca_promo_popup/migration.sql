-- CreateTable
CREATE TABLE "voca_promo_popup" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "image_url" TEXT,
    "link_url" TEXT,
    "button_label" TEXT NOT NULL DEFAULT '자세히 보기',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "display_scope" TEXT NOT NULL DEFAULT 'all',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voca_promo_popup_pkey" PRIMARY KEY ("id")
);
