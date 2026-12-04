-- CreateEnum
CREATE TYPE "NhomThietBiCntt" AS ENUM ('HA_TANG_CNTT', 'MAY_IN_NGOAI_VI', 'DUNG_CU_KY_THUAT', 'NOI_THAT_VAN_PHONG');

-- CreateEnum
CREATE TYPE "TanSuatSuDung" AS ENUM ('THUONG_XUYEN', 'IT_SU_DUNG', 'KHONG_SU_DUNG');

-- CreateTable
CREATE TABLE "thiet_bi_phong_cntt" (
    "id" UUID NOT NULL,
    "thu_tu" INTEGER NOT NULL DEFAULT 1,
    "ten_thiet_bi" TEXT NOT NULL,
    "nhom_thiet_bi" "NhomThietBiCntt" NOT NULL DEFAULT 'HA_TANG_CNTT',
    "model" VARCHAR(160),
    "serial_number" VARCHAR(120),
    "hang_san_xuat" VARCHAR(120),
    "xuat_xu" VARCHAR(120),
    "nam_san_xuat" INTEGER,
    "so_luong_ban_giao" INTEGER NOT NULL DEFAULT 1,
    "so_luong_thuc_te" INTEGER,
    "so_luong_hong" INTEGER NOT NULL DEFAULT 0,
    "tan_suat_su_dung" "TanSuatSuDung",
    "nguoi_phu_trach" VARCHAR(160),
    "ghi_chu" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "nguoi_tao_id" UUID,
    "nguoi_cap_nhat_id" UUID,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "thiet_bi_phong_cntt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "thiet_bi_phong_cntt_nhom_thiet_bi_ngay_luu_tru_idx" ON "thiet_bi_phong_cntt"("nhom_thiet_bi", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "thiet_bi_phong_cntt_thu_tu_idx" ON "thiet_bi_phong_cntt"("thu_tu");
