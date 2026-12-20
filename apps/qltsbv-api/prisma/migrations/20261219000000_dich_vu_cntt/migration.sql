-- CreateEnum
CREATE TYPE "PhamViDichVuCntt" AS ENUM ('CA_NHAN', 'DON_VI_HE_THONG');

-- CreateEnum
CREATE TYPE "TrangThaiHopDongCntt" AS ENUM ('HIEU_LUC', 'SAP_HET_HAN', 'HET_HAN', 'THANH_LY');

-- CreateEnum
CREATE TYPE "TrangThaiLamViec" AS ENUM ('DANG_LAM_VIEC', 'DA_NGHI_VIEC');

-- CreateEnum
CREATE TYPE "TinhTrangThuHoiDichVu" AS ENUM ('KHONG_AP_DUNG', 'CHUA_THU_HOI', 'DANG_THU_HOI', 'DA_THU_HOI');

-- CreateEnum
CREATE TYPE "NguonNhacHanGmail" AS ENUM ('NHAN_VIEN', 'HE_THONG');

-- CreateEnum
CREATE TYPE "CheDoGuiNhacGmail" AS ENUM ('TU_DONG', 'THU_CONG', 'KIEM_TRA');

-- CreateEnum
CREATE TYPE "TrangThaiGuiNhacGmail" AS ENUM ('THANH_CONG', 'THAT_BAI');

-- CreateTable
CREATE TABLE "danh_muc_dich_vu_cntt" (
    "id" UUID NOT NULL,
    "ma_khoa" VARCHAR(80) NOT NULL,
    "ma_dich_vu" VARCHAR(20) NOT NULL,
    "ten_dich_vu" VARCHAR(160) NOT NULL,
    "mo_ta_quan_ly" VARCHAR(400) NOT NULL DEFAULT '',
    "nhan_thong_tin_chinh" VARCHAR(160) NOT NULL DEFAULT 'Thông tin quản lý',
    "placeholder_thong_tin_chinh" VARCHAR(240) NOT NULL DEFAULT '',
    "pham_vi" "PhamViDichVuCntt" NOT NULL DEFAULT 'CA_NHAN',
    "mac_dinh_co_thoi_han" BOOLEAN NOT NULL DEFAULT true,
    "mac_dinh_hien_thi_nhan_vien" BOOLEAN NOT NULL DEFAULT false,
    "dang_su_dung" BOOLEAN NOT NULL DEFAULT true,
    "thu_tu" INTEGER NOT NULL DEFAULT 1,
    "truong_thong_tin" JSONB NOT NULL DEFAULT '[]',
    "nguoi_phu_trach_mac_dinh" VARCHAR(160),
    "email_thong_bao_mac_dinh" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "danh_muc_dich_vu_cntt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hop_dong_dich_vu_cntt" (
    "id" UUID NOT NULL,
    "ma_hop_dong" VARCHAR(80) NOT NULL,
    "ten_hop_dong" VARCHAR(300) NOT NULL,
    "nha_cung_cap" VARCHAR(240) NOT NULL,
    "nha_cung_cap_id" UUID,
    "gia_tri_vnd" DECIMAL(16,2) NOT NULL DEFAULT 0,
    "ngay_ky" DATE NOT NULL,
    "ngay_bat_dau" DATE NOT NULL,
    "ngay_het_han" DATE NOT NULL,
    "nguoi_phu_trach" VARCHAR(160) NOT NULL DEFAULT '',
    "email_lien_he" VARCHAR(200),
    "trang_thai" "TrangThaiHopDongCntt" NOT NULL DEFAULT 'HIEU_LUC',
    "ghi_chu" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "hop_dong_dich_vu_cntt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hop_dong_dich_vu_lien_ket" (
    "id" UUID NOT NULL,
    "hop_dong_id" UUID NOT NULL,
    "danh_muc_dich_vu_id" UUID NOT NULL,

    CONSTRAINT "hop_dong_dich_vu_lien_ket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhan_vien_benh_vien" (
    "id" UUID NOT NULL,
    "ma_nhan_vien" VARCHAR(40) NOT NULL,
    "ho_ten" VARCHAR(160) NOT NULL,
    "so_cccd" VARCHAR(20) NOT NULL,
    "ngay_sinh" DATE,
    "gioi_tinh" VARCHAR(16),
    "khoa_phong_id" UUID,
    "ten_khoa_phong" VARCHAR(200) NOT NULL,
    "chuc_danh" VARCHAR(160) NOT NULL DEFAULT '',
    "so_dien_thoai" VARCHAR(32),
    "email_ca_nhan" VARCHAR(160),
    "trang_thai_lam_viec" "TrangThaiLamViec" NOT NULL DEFAULT 'DANG_LAM_VIEC',
    "ngay_nghi_viec" DATE,
    "ly_do_nghi_viec" VARCHAR(500),
    "da_hoan_tat_thu_hoi" BOOLEAN NOT NULL DEFAULT false,
    "ngay_hoan_tat_thu_hoi" DATE,
    "nguoi_xac_nhan_thu_hoi" VARCHAR(160),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "nhan_vien_benh_vien_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dich_vu_nhan_vien" (
    "id" UUID NOT NULL,
    "nhan_vien_id" UUID NOT NULL,
    "danh_muc_dich_vu_id" UUID NOT NULL,
    "hop_dong_id" UUID,
    "da_cap" BOOLEAN NOT NULL DEFAULT false,
    "da_kich_hoat" BOOLEAN NOT NULL DEFAULT false,
    "thong_tin_quan_ly" VARCHAR(400) NOT NULL DEFAULT '',
    "chi_tiet_phu" VARCHAR(400),
    "ngay_cap" DATE,
    "ngay_het_han" DATE,
    "tinh_trang_thu_hoi" "TinhTrangThuHoiDichVu" NOT NULL DEFAULT 'KHONG_AP_DUNG',
    "ngay_thu_hoi" DATE,
    "ghi_chu_thu_hoi" VARCHAR(500),
    "nguoi_phu_trach" VARCHAR(160),
    "email_thong_bao" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gia_tri_truong" JSONB NOT NULL DEFAULT '{}',
    "ghi_chu" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "dich_vu_nhan_vien_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dich_vu_he_thong_cntt" (
    "id" UUID NOT NULL,
    "danh_muc_dich_vu_id" UUID NOT NULL,
    "khoa_phong_id" UUID,
    "don_vi_su_dung" VARCHAR(200) NOT NULL,
    "ten_doi_tuong" VARCHAR(240) NOT NULL,
    "thong_tin_quan_ly" VARCHAR(400) NOT NULL,
    "chi_tiet_phu" VARCHAR(400),
    "da_kich_hoat" BOOLEAN NOT NULL DEFAULT true,
    "ngay_bat_dau" DATE,
    "ngay_het_han" DATE,
    "hop_dong_id" UUID,
    "nguoi_phu_trach" VARCHAR(160) NOT NULL DEFAULT '',
    "email_thong_bao" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gia_tri_truong" JSONB NOT NULL DEFAULT '{}',
    "ghi_chu" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "dich_vu_he_thong_cntt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lich_su_gia_han_dich_vu" (
    "id" UUID NOT NULL,
    "dich_vu_nhan_vien_id" UUID,
    "dich_vu_he_thong_id" UUID,
    "ngay_gia_han" DATE NOT NULL,
    "han_cu" DATE,
    "han_moi" DATE NOT NULL,
    "nguoi_thuc_hien" VARCHAR(160) NOT NULL,
    "nguoi_thuc_hien_id" UUID,
    "ghi_chu" VARCHAR(500),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_gia_han_dich_vu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhat_ky_nhac_han_gmail" (
    "id" UUID NOT NULL,
    "nguon" "NguonNhacHanGmail" NOT NULL,
    "dich_vu_nhan_vien_id" UUID,
    "dich_vu_he_thong_id" UUID,
    "danh_muc_dich_vu_id" UUID,
    "ten_dich_vu" VARCHAR(160) NOT NULL,
    "doi_tuong" VARCHAR(240) NOT NULL,
    "moc_id" VARCHAR(64) NOT NULL,
    "moc_nhan" VARCHAR(120) NOT NULL,
    "so_ngay_con_lai" INTEGER NOT NULL,
    "ngay_quet" VARCHAR(10) NOT NULL,
    "che_do_gui" "CheDoGuiNhacGmail" NOT NULL DEFAULT 'THU_CONG',
    "email_nhan" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tieu_de" VARCHAR(300) NOT NULL,
    "trang_thai_gui" "TrangThaiGuiNhacGmail" NOT NULL,
    "smtp_message_id" VARCHAR(240),
    "thong_bao_loi" TEXT,
    "nguoi_gui_id" UUID,
    "thoi_gian_gui" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nhat_ky_nhac_han_gmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "danh_muc_dich_vu_cntt_ma_khoa_key" ON "danh_muc_dich_vu_cntt"("ma_khoa");

-- CreateIndex
CREATE UNIQUE INDEX "danh_muc_dich_vu_cntt_ma_dich_vu_key" ON "danh_muc_dich_vu_cntt"("ma_dich_vu");

-- CreateIndex
CREATE INDEX "danh_muc_dich_vu_cntt_dang_su_dung_thu_tu_idx" ON "danh_muc_dich_vu_cntt"("dang_su_dung", "thu_tu");

-- CreateIndex
CREATE INDEX "danh_muc_dich_vu_cntt_ngay_luu_tru_idx" ON "danh_muc_dich_vu_cntt"("ngay_luu_tru");

-- CreateIndex
CREATE UNIQUE INDEX "hop_dong_dich_vu_cntt_ma_hop_dong_key" ON "hop_dong_dich_vu_cntt"("ma_hop_dong");

-- CreateIndex
CREATE INDEX "hop_dong_dich_vu_cntt_ngay_het_han_ngay_luu_tru_idx" ON "hop_dong_dich_vu_cntt"("ngay_het_han", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "hop_dong_dich_vu_cntt_trang_thai_ngay_luu_tru_idx" ON "hop_dong_dich_vu_cntt"("trang_thai", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "hop_dong_dich_vu_lien_ket_danh_muc_dich_vu_id_idx" ON "hop_dong_dich_vu_lien_ket"("danh_muc_dich_vu_id");

-- CreateIndex
CREATE UNIQUE INDEX "hop_dong_dich_vu_lien_ket_hop_dong_id_danh_muc_dich_vu_id_key" ON "hop_dong_dich_vu_lien_ket"("hop_dong_id", "danh_muc_dich_vu_id");

-- CreateIndex
CREATE UNIQUE INDEX "nhan_vien_benh_vien_ma_nhan_vien_key" ON "nhan_vien_benh_vien"("ma_nhan_vien");

-- CreateIndex
CREATE UNIQUE INDEX "nhan_vien_benh_vien_so_cccd_key" ON "nhan_vien_benh_vien"("so_cccd");

-- CreateIndex
CREATE INDEX "nhan_vien_benh_vien_khoa_phong_id_trang_thai_lam_viec_ngay__idx" ON "nhan_vien_benh_vien"("khoa_phong_id", "trang_thai_lam_viec", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "nhan_vien_benh_vien_trang_thai_lam_viec_da_hoan_tat_thu_hoi_idx" ON "nhan_vien_benh_vien"("trang_thai_lam_viec", "da_hoan_tat_thu_hoi");

-- CreateIndex
CREATE INDEX "nhan_vien_benh_vien_ngay_luu_tru_idx" ON "nhan_vien_benh_vien"("ngay_luu_tru");

-- CreateIndex
CREATE INDEX "dich_vu_nhan_vien_ngay_het_han_da_cap_da_kich_hoat_idx" ON "dich_vu_nhan_vien"("ngay_het_han", "da_cap", "da_kich_hoat");

-- CreateIndex
CREATE INDEX "dich_vu_nhan_vien_danh_muc_dich_vu_id_idx" ON "dich_vu_nhan_vien"("danh_muc_dich_vu_id");

-- CreateIndex
CREATE INDEX "dich_vu_nhan_vien_hop_dong_id_idx" ON "dich_vu_nhan_vien"("hop_dong_id");

-- CreateIndex
CREATE UNIQUE INDEX "dich_vu_nhan_vien_nhan_vien_id_danh_muc_dich_vu_id_key" ON "dich_vu_nhan_vien"("nhan_vien_id", "danh_muc_dich_vu_id");

-- CreateIndex
CREATE INDEX "dich_vu_he_thong_cntt_ngay_het_han_da_kich_hoat_ngay_luu_tr_idx" ON "dich_vu_he_thong_cntt"("ngay_het_han", "da_kich_hoat", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "dich_vu_he_thong_cntt_danh_muc_dich_vu_id_ngay_luu_tru_idx" ON "dich_vu_he_thong_cntt"("danh_muc_dich_vu_id", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "dich_vu_he_thong_cntt_khoa_phong_id_idx" ON "dich_vu_he_thong_cntt"("khoa_phong_id");

-- CreateIndex
CREATE INDEX "dich_vu_he_thong_cntt_hop_dong_id_idx" ON "dich_vu_he_thong_cntt"("hop_dong_id");

-- CreateIndex
CREATE INDEX "lich_su_gia_han_dich_vu_dich_vu_nhan_vien_id_ngay_tao_idx" ON "lich_su_gia_han_dich_vu"("dich_vu_nhan_vien_id", "ngay_tao");

-- CreateIndex
CREATE INDEX "lich_su_gia_han_dich_vu_dich_vu_he_thong_id_ngay_tao_idx" ON "lich_su_gia_han_dich_vu"("dich_vu_he_thong_id", "ngay_tao");

-- CreateIndex
CREATE INDEX "nhat_ky_nhac_han_gmail_ngay_quet_moc_id_dich_vu_nhan_vien_i_idx" ON "nhat_ky_nhac_han_gmail"("ngay_quet", "moc_id", "dich_vu_nhan_vien_id", "dich_vu_he_thong_id");

-- CreateIndex
CREATE INDEX "nhat_ky_nhac_han_gmail_thoi_gian_gui_idx" ON "nhat_ky_nhac_han_gmail"("thoi_gian_gui");

-- AddForeignKey
ALTER TABLE "hop_dong_dich_vu_cntt" ADD CONSTRAINT "hop_dong_dich_vu_cntt_nha_cung_cap_id_fkey" FOREIGN KEY ("nha_cung_cap_id") REFERENCES "nha_cung_cap"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hop_dong_dich_vu_lien_ket" ADD CONSTRAINT "hop_dong_dich_vu_lien_ket_hop_dong_id_fkey" FOREIGN KEY ("hop_dong_id") REFERENCES "hop_dong_dich_vu_cntt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hop_dong_dich_vu_lien_ket" ADD CONSTRAINT "hop_dong_dich_vu_lien_ket_danh_muc_dich_vu_id_fkey" FOREIGN KEY ("danh_muc_dich_vu_id") REFERENCES "danh_muc_dich_vu_cntt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nhan_vien_benh_vien" ADD CONSTRAINT "nhan_vien_benh_vien_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_nhan_vien" ADD CONSTRAINT "dich_vu_nhan_vien_nhan_vien_id_fkey" FOREIGN KEY ("nhan_vien_id") REFERENCES "nhan_vien_benh_vien"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_nhan_vien" ADD CONSTRAINT "dich_vu_nhan_vien_danh_muc_dich_vu_id_fkey" FOREIGN KEY ("danh_muc_dich_vu_id") REFERENCES "danh_muc_dich_vu_cntt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_nhan_vien" ADD CONSTRAINT "dich_vu_nhan_vien_hop_dong_id_fkey" FOREIGN KEY ("hop_dong_id") REFERENCES "hop_dong_dich_vu_cntt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_he_thong_cntt" ADD CONSTRAINT "dich_vu_he_thong_cntt_danh_muc_dich_vu_id_fkey" FOREIGN KEY ("danh_muc_dich_vu_id") REFERENCES "danh_muc_dich_vu_cntt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_he_thong_cntt" ADD CONSTRAINT "dich_vu_he_thong_cntt_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dich_vu_he_thong_cntt" ADD CONSTRAINT "dich_vu_he_thong_cntt_hop_dong_id_fkey" FOREIGN KEY ("hop_dong_id") REFERENCES "hop_dong_dich_vu_cntt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_gia_han_dich_vu" ADD CONSTRAINT "lich_su_gia_han_dich_vu_dich_vu_nhan_vien_id_fkey" FOREIGN KEY ("dich_vu_nhan_vien_id") REFERENCES "dich_vu_nhan_vien"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_gia_han_dich_vu" ADD CONSTRAINT "lich_su_gia_han_dich_vu_dich_vu_he_thong_id_fkey" FOREIGN KEY ("dich_vu_he_thong_id") REFERENCES "dich_vu_he_thong_cntt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================================
-- KHOI TAO QUYEN PHAN HE DICH VU CNTT (IDEMPOTENT)
-- ============================================================================

INSERT INTO "quyen" ("id", "ma_quyen", "ten_quyen", "nhom_quyen", "mo_ta")
VALUES
  (
    gen_random_uuid(),
    'dich_vu_cntt.xem',
    'Xem danh sách dịch vụ CNTT & nhân viên',
    'dich_vu_cntt',
    'Tra cứu danh mục dịch vụ CNTT, hợp đồng, hồ sơ nhân viên, thời hạn và lịch sử nhắc Gmail.'
  ),
  (
    gen_random_uuid(),
    'dich_vu_cntt.quan_ly',
    'Quản lý dịch vụ CNTT, gia hạn & thu hồi',
    'dich_vu_cntt',
    'Quản lý danh mục dịch vụ động, hợp đồng, hồ sơ nhân viên, cấp phát, gia hạn, thu hồi nghỉ việc và gửi nhắc hạn.'
  )
ON CONFLICT ("ma_quyen") DO NOTHING;

INSERT INTO "vai_tro_quyen" ("vai_tro_id", "quyen_id")
SELECT vt."id", q."id"
FROM "vai_tro" vt
JOIN "quyen" q ON q."ma_quyen" IN ('dich_vu_cntt.xem', 'dich_vu_cntt.quan_ly')
WHERE vt."ma_vai_tro" IN ('root', 'quan_tri_co_ban')
ON CONFLICT ("vai_tro_id", "quyen_id") DO NOTHING;

-- ============================================================================
-- KHOI TAO 9 DANH MUC DICH VU CNTT CHUAN (KHONG CO DU LIEU GIA LAP)
-- ============================================================================

INSERT INTO "danh_muc_dich_vu_cntt" (
  "id",
  "ma_khoa",
  "ma_dich_vu",
  "ten_dich_vu",
  "mo_ta_quan_ly",
  "nhan_thong_tin_chinh",
  "placeholder_thong_tin_chinh",
  "pham_vi",
  "mac_dinh_co_thoi_han",
  "mac_dinh_hien_thi_nhan_vien",
  "dang_su_dung",
  "thu_tu",
  "truong_thong_tin",
  "nguoi_phu_trach_mac_dinh",
  "email_thong_bao_mac_dinh",
  "ngay_tao",
  "ngay_cap_nhat"
)
VALUES
  (
    gen_random_uuid(),
    'HIS_VIETTEL',
    '01',
    'HIS Viettel',
    'Tài khoản, trạng thái hoạt động',
    'Tài khoản HIS',
    'Nhập tên tài khoản HIS',
    'CA_NHAN',
    false,
    true,
    true,
    1,
    '[{"id":"his-nhom-quyen","maTruong":"nhomQuyen","nhan":"Nhóm quyền / Phân hệ","loai":"text","placeholder":"VD: Bác sĩ điều trị, Kê đơn ngoại trú","batBuoc":false,"hienThiTomTat":true}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'CHU_KY_SO',
    '02',
    'Chữ ký số',
    'Chứng thư số, hạn sử dụng',
    'Chứng thư số / Serial',
    'Nhập mã chứng thư số hoặc serial',
    'CA_NHAN',
    true,
    true,
    true,
    2,
    '[{"id":"cks-nha-cung-cap","maTruong":"nhaCungCapCa","nhan":"Nhà cung cấp CA","loai":"select","tuyChon":["Viettel-CA","VNPT-CA","BKAV-CA","FPT-CA","Khác"],"batBuoc":false,"hienThiTomTat":true},{"id":"cks-hinh-thuc","maTruong":"hinhThucKy","nhan":"Hình thức ký","loai":"select","tuyChon":["Chữ ký số từ xa (MySign / SmartCA)","USB Token","SIM PKI"],"batBuoc":false,"hienThiTomTat":false}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'GMAIL',
    '03',
    'Gmail',
    'Email, trạng thái tài khoản',
    'Địa chỉ email',
    'Nhập địa chỉ email công vụ',
    'CA_NHAN',
    false,
    true,
    true,
    3,
    '[{"id":"gmail-2fa","maTruong":"xacThuc2Lop","nhan":"Xác thực 2 lớp (2FA)","loai":"select","tuyChon":["Đã bật 2FA","Chưa bật 2FA"],"batBuoc":false,"hienThiTomTat":false}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'WINDOWS',
    '04',
    'Windows',
    'Bản quyền, kích hoạt',
    'Bản quyền Windows',
    'Nhập phiên bản bản quyền và mã máy',
    'CA_NHAN',
    false,
    true,
    true,
    4,
    '[{"id":"win-thiet-bi","maTruong":"maThietBi","nhan":"Mã máy tính gắn bản quyền","loai":"text","placeholder":"Nhập mã máy tính","batBuoc":false,"hienThiTomTat":false}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'MICROSOFT_OFFICE',
    '05',
    'Microsoft Office',
    'Bản quyền, kích hoạt',
    'Bản quyền Microsoft Office',
    'Nhập gói và mã bản quyền Office',
    'CA_NHAN',
    true,
    true,
    true,
    5,
    '[{"id":"office-goi","maTruong":"goiBanQuyen","nhan":"Gói bản quyền","loai":"select","tuyChon":["Microsoft 365 Business","Office 2024 LTSC","Office 2021 LTSC","Khác"],"batBuoc":false,"hienThiTomTat":false}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'TAI_KHOAN_AI',
    '06',
    'Tài khoản AI',
    'ChatGPT, Gemini, Claude…',
    'Tài khoản / Gói AI',
    'Nhập nền tảng và tài khoản AI',
    'CA_NHAN',
    true,
    false,
    true,
    6,
    '[{"id":"ai-nen-tang","maTruong":"nenTangAi","nhan":"Nền tảng AI","loai":"select","tuyChon":["ChatGPT","Gemini","Claude","Microsoft Copilot","Khác"],"batBuoc":true,"hienThiTomTat":true},{"id":"ai-goi","maTruong":"goiAi","nhan":"Gói thuê bao","loai":"text","placeholder":"VD: Team, Enterprise, Pro","batBuoc":false,"hienThiTomTat":true}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DIET_VIRUS',
    '07',
    'Phần mềm diệt virus',
    'Bản quyền, thiết bị, hạn sử dụng',
    'Bản quyền diệt virus',
    'Nhập tên sản phẩm và mã bản quyền',
    'CA_NHAN',
    true,
    false,
    true,
    7,
    '[{"id":"av-hang","maTruong":"sanPhamAv","nhan":"Sản phẩm bảo mật","loai":"select","tuyChon":["Kaspersky Endpoint","Bitdefender GravityZone","ESET PROTECT","Khác"],"batBuoc":false,"hienThiTomTat":true},{"id":"av-thiet-bi","maTruong":"thietBiCaiDat","nhan":"Thiết bị cài đặt","loai":"text","placeholder":"Nhập mã máy hoặc số lượng thiết bị","batBuoc":false,"hienThiTomTat":true}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DOMAIN_TEN_MIEN',
    '08',
    'Domain – Tên miền',
    'Nhà cung cấp, ngày hết hạn',
    'Tên miền / Dịch vụ DNS',
    'Nhập tên miền hoặc dịch vụ DNS',
    'DON_VI_HE_THONG',
    true,
    false,
    true,
    8,
    '[{"id":"dom-ncc","maTruong":"nhaCungCapDomain","nhan":"Nhà cung cấp tên miền","loai":"text","placeholder":"Nhập tên nhà cung cấp tên miền","batBuoc":true,"hienThiTomTat":true},{"id":"dom-ssl","maTruong":"chungChiSsl","nhan":"Chứng chỉ SSL / DNS","loai":"text","placeholder":"Nhập thông tin SSL hoặc DNS","batBuoc":false,"hienThiTomTat":true}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DICH_VU_KHAC',
    '09',
    'Dịch vụ khác',
    'Cho phép tự định nghĩa và bổ sung',
    'Tên gói / Mã tài nguyên',
    'Nhập tên gói dịch vụ hoặc mã tài nguyên',
    'DON_VI_HE_THONG',
    true,
    false,
    true,
    9,
    '[{"id":"khac-ncc","maTruong":"nhaCungCap","nhan":"Nhà cung cấp","loai":"text","placeholder":"Nhập tên nhà cung cấp dịch vụ","batBuoc":false,"hienThiTomTat":true}]'::jsonb,
    NULL,
    ARRAY[]::TEXT[],
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  )
ON CONFLICT ("ma_khoa") DO NOTHING;

-- ============================================================================
-- KHOI TAO CAU HINH NHAC HAN & SMTP GMAIL MAC DINH (IDEMPOTENT)
-- ============================================================================

INSERT INTO "cau_hinh_he_thong" ("id", "khoa_cau_hinh", "gia_tri", "mo_ta", "nhom", "ngay_cap_nhat")
VALUES
  (
    gen_random_uuid(),
    'DVCNTT_REMINDER_ENABLED',
    'false',
    'Bật/tắt lịch tự động quét và gửi Gmail nhắc gia hạn dịch vụ CNTT hằng ngày',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_REMINDER_TIME_HHMM',
    '08:00',
    'Giờ quét tự động gửi nhắc gia hạn dịch vụ CNTT hằng ngày (HH:mm, múi giờ Asia/Ho_Chi_Minh)',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_REMINDER_DEFAULT_EMAILS',
    '[]',
    'Danh sách email mặc định nhận thông báo nhắc hạn dịch vụ CNTT (JSON array)',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_REMINDER_MILESTONES_JSON',
    '[{"id":"moc-0","soNgayToiDa":0,"nhan":"Hết hạn","tone":"red","guiGmail":true},{"id":"moc-3","soNgayToiDa":3,"nhan":"Khẩn cấp","tone":"red","guiGmail":true},{"id":"moc-7","soNgayToiDa":7,"nhan":"Sắp hết hạn","tone":"orange","guiGmail":true},{"id":"moc-15","soNgayToiDa":15,"nhan":"Cần gia hạn","tone":"yellow","guiGmail":true},{"id":"moc-30","soNgayToiDa":30,"nhan":"Sắp đến hạn","tone":"blue","guiGmail":true}]',
    'Cấu hình các mốc số ngày cảnh báo thời hạn dịch vụ CNTT (JSON array)',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_SMTP_HOST',
    'smtp.gmail.com',
    'Địa chỉ máy chủ SMTP gửi nhắc gia hạn dịch vụ CNTT',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_SMTP_PORT',
    '465',
    'Cổng máy chủ SMTP (465 cho SMTPS hoặc 587 cho STARTTLS)',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_SMTP_SECURE',
    'true',
    'Sử dụng kết nối TLS trực tiếp (true cho cổng 465, false cho STARTTLS cổng 587)',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_SMTP_USER',
    '',
    'Tài khoản Gmail dùng để gửi email nhắc gia hạn dịch vụ CNTT',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  ),
  (
    gen_random_uuid(),
    'DVCNTT_SMTP_FROM_NAME',
    'Phòng CNTT Bệnh viện',
    'Tên hiển thị của người gửi trong email nhắc hạn dịch vụ CNTT',
    'DICH_VU_CNTT',
    CURRENT_TIMESTAMP
  )
ON CONFLICT ("khoa_cau_hinh") DO NOTHING;
