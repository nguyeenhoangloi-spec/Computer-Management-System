-- CreateEnum
CREATE TYPE "TrangThaiMuonThietBiCntt" AS ENUM ('DANG_MUON', 'DA_TRA');

-- CreateEnum
CREATE TYPE "TinhTrangTraThietBi" AS ENUM ('BINH_THUONG', 'HU_HONG');

-- CreateTable
CREATE TABLE "phieu_muon_thiet_bi_cntt" (
    "id" UUID NOT NULL,
    "thiet_bi_id" UUID NOT NULL,
    "so_luong" INTEGER NOT NULL DEFAULT 1,
    "khoa_phong_id" UUID,
    "don_vi_muon" VARCHAR(200) NOT NULL,
    "nguoi_muon" VARCHAR(160) NOT NULL,
    "so_dien_thoai" VARCHAR(32),
    "tu_ngay" DATE NOT NULL,
    "den_ngay" DATE,
    "ngay_tra_thuc_te" DATE,
    "trang_thai" "TrangThaiMuonThietBiCntt" NOT NULL DEFAULT 'DANG_MUON',
    "tinh_trang_luc_tra" "TinhTrangTraThietBi",
    "nguoi_cho_muon" VARCHAR(160),
    "nguoi_nhan_tra" VARCHAR(160),
    "ghi_chu" TEXT,
    "ghi_chu_tra" TEXT,
    "nguoi_tao_id" UUID,
    "nguoi_cap_nhat_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "phieu_muon_thiet_bi_cntt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "phieu_muon_thiet_bi_cntt_thiet_bi_id_trang_thai_ngay_luu_tr_idx" ON "phieu_muon_thiet_bi_cntt"("thiet_bi_id", "trang_thai", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "phieu_muon_thiet_bi_cntt_trang_thai_den_ngay_ngay_luu_tru_idx" ON "phieu_muon_thiet_bi_cntt"("trang_thai", "den_ngay", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "phieu_muon_thiet_bi_cntt_tu_ngay_idx" ON "phieu_muon_thiet_bi_cntt"("tu_ngay");

-- CreateIndex
CREATE INDEX "phieu_muon_thiet_bi_cntt_khoa_phong_id_idx" ON "phieu_muon_thiet_bi_cntt"("khoa_phong_id");

-- AddForeignKey
ALTER TABLE "phieu_muon_thiet_bi_cntt" ADD CONSTRAINT "phieu_muon_thiet_bi_cntt_thiet_bi_id_fkey" FOREIGN KEY ("thiet_bi_id") REFERENCES "thiet_bi_phong_cntt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_muon_thiet_bi_cntt" ADD CONSTRAINT "phieu_muon_thiet_bi_cntt_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE SET NULL ON UPDATE CASCADE;
