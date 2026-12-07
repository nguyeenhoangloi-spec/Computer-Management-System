-- CreateEnum
CREATE TYPE "CheDoQuyenRieng" AS ENUM ('CAP_THEM', 'THU_HOI');

-- AlterTable
ALTER TABLE "nguoi_dung"
    ADD COLUMN "buoc_doi_mat_khau" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "nguoi_dung_quyen" (
    "nguoi_dung_id" UUID NOT NULL,
    "quyen_id" UUID NOT NULL,
    "che_do" "CheDoQuyenRieng" NOT NULL DEFAULT 'CAP_THEM',
    "ly_do" VARCHAR(300),
    "nguoi_cap_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "nguoi_dung_quyen_pkey" PRIMARY KEY ("nguoi_dung_id","quyen_id")
);

-- CreateIndex
CREATE INDEX "nguoi_dung_quyen_nguoi_dung_id_che_do_idx" ON "nguoi_dung_quyen"("nguoi_dung_id", "che_do");

-- AddForeignKey
ALTER TABLE "nguoi_dung_quyen" ADD CONSTRAINT "nguoi_dung_quyen_nguoi_dung_id_fkey" FOREIGN KEY ("nguoi_dung_id") REFERENCES "nguoi_dung"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nguoi_dung_quyen" ADD CONSTRAINT "nguoi_dung_quyen_quyen_id_fkey" FOREIGN KEY ("quyen_id") REFERENCES "quyen"("id") ON DELETE CASCADE ON UPDATE CASCADE;
