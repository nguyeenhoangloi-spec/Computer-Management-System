-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TrangThaiTaiSan" AS ENUM ('DANG_SU_DUNG', 'DU_PHONG', 'DANG_SUA_CHUA', 'DANG_BAO_TRI', 'HU_HONG', 'CHO_THANH_LY', 'DA_THANH_LY', 'DA_THU_HOI');

-- CreateEnum
CREATE TYPE "MucDoQuanTrong" AS ENUM ('THAP', 'TRUNG_BINH', 'CAO', 'THIET_YEU');

-- CreateEnum
CREATE TYPE "LoaiMayTinh" AS ENUM ('MAY_BAN', 'LAPTOP', 'ALL_IN_ONE', 'MAY_TRAM', 'MINI_PC');

-- CreateEnum
CREATE TYPE "LoaiOCung" AS ENUM ('NVME', 'SSD', 'HDD');

-- CreateEnum
CREATE TYPE "PhamViDuLieu" AS ENUM ('TOAN_BENH_VIEN', 'THEO_CO_SO', 'THEO_KHOA_PHONG');

-- CreateEnum
CREATE TYPE "TrangThaiPhieu" AS ENUM ('MOI_TAO', 'CHO_TIEP_NHAN', 'DA_TIEP_NHAN', 'DANG_XU_LY', 'CHO_LINH_KIEN', 'CHO_XAC_NHAN', 'HOAN_THANH', 'DA_DONG', 'DA_HUY');

-- CreateEnum
CREATE TYPE "TrangThaiPheDuyet" AS ENUM ('CHO_DUYET', 'DA_DUYET', 'TU_CHOI', 'HOAN_THANH');

-- CreateEnum
CREATE TYPE "KetQuaNhatKy" AS ENUM ('THANH_CONG', 'THAT_BAI', 'TU_CHOI');

-- CreateTable
CREATE TABLE "nguoi_dung" (
    "id" UUID NOT NULL,
    "ten_dang_nhap" VARCHAR(64) NOT NULL,
    "ho_ten" VARCHAR(120) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "mat_khau_hash" TEXT NOT NULL,
    "chuc_danh" VARCHAR(120),
    "so_dien_thoai" VARCHAR(32),
    "dang_hoat_dong" BOOLEAN NOT NULL DEFAULT true,
    "da_khoa" BOOLEAN NOT NULL DEFAULT false,
    "khoa_den_luc" TIMESTAMPTZ(6),
    "so_lan_dang_nhap_sai" INTEGER NOT NULL DEFAULT 0,
    "lan_dang_nhap_sai_cuoi" TIMESTAMPTZ(6),
    "lan_dang_nhap_cuoi" TIMESTAMPTZ(6),
    "ip_dang_nhap_cuoi" VARCHAR(64),
    "mfa_da_bat" BOOLEAN NOT NULL DEFAULT false,
    "mfa_bi_mat_ma_hoa" TEXT,
    "nha_cung_cap_xac_thuc" VARCHAR(32) NOT NULL DEFAULT 'NOI_BO',
    "ma_dinh_danh_ngoai" VARCHAR(160),
    "pham_vi_du_lieu" "PhamViDuLieu" NOT NULL DEFAULT 'THEO_KHOA_PHONG',
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "nguoi_tao_id" UUID,
    "nguoi_cap_nhat_id" UUID,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "nguoi_dung_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vai_tro" (
    "id" UUID NOT NULL,
    "ma_vai_tro" VARCHAR(64) NOT NULL,
    "ten_vai_tro" VARCHAR(120) NOT NULL,
    "mo_ta" VARCHAR(500),
    "la_he_thong" BOOLEAN NOT NULL DEFAULT false,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "vai_tro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quyen" (
    "id" UUID NOT NULL,
    "ma_quyen" VARCHAR(80) NOT NULL,
    "ten_quyen" VARCHAR(160) NOT NULL,
    "nhom_quyen" VARCHAR(64) NOT NULL,
    "mo_ta" VARCHAR(400),

    CONSTRAINT "quyen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nguoi_dung_vai_tro" (
    "nguoi_dung_id" UUID NOT NULL,
    "vai_tro_id" UUID NOT NULL,
    "ngay_gan" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nguoi_dung_vai_tro_pkey" PRIMARY KEY ("nguoi_dung_id","vai_tro_id")
);

-- CreateTable
CREATE TABLE "vai_tro_quyen" (
    "vai_tro_id" UUID NOT NULL,
    "quyen_id" UUID NOT NULL,

    CONSTRAINT "vai_tro_quyen_pkey" PRIMARY KEY ("vai_tro_id","quyen_id")
);

-- CreateTable
CREATE TABLE "pham_vi_khoa_phong" (
    "id" UUID NOT NULL,
    "nguoi_dung_id" UUID NOT NULL,
    "khoa_phong_id" UUID,
    "co_so_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pham_vi_khoa_phong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phien_dang_nhap" (
    "id" UUID NOT NULL,
    "nguoi_dung_id" UUID NOT NULL,
    "refresh_token_hash" VARCHAR(128) NOT NULL,
    "user_agent" VARCHAR(400),
    "dia_chi_ip" VARCHAR(64),
    "ghi_nho" BOOLEAN NOT NULL DEFAULT false,
    "het_han_luc" TIMESTAMPTZ(6) NOT NULL,
    "da_thu_hoi_luc" TIMESTAMPTZ(6),
    "ly_do_thu_hoi" VARCHAR(200),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lan_dung_cuoi" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phien_dang_nhap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "co_so" (
    "id" UUID NOT NULL,
    "ma_co_so" VARCHAR(32) NOT NULL,
    "ten_co_so" VARCHAR(160) NOT NULL,
    "dia_chi" VARCHAR(300),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "co_so_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "toa_nha" (
    "id" UUID NOT NULL,
    "co_so_id" UUID NOT NULL,
    "ma_toa_nha" VARCHAR(32) NOT NULL,
    "ten_toa_nha" VARCHAR(160) NOT NULL,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "toa_nha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tang" (
    "id" UUID NOT NULL,
    "toa_nha_id" UUID NOT NULL,
    "ma_tang" VARCHAR(32) NOT NULL,
    "ten_tang" VARCHAR(80) NOT NULL,
    "thu_tu" INTEGER NOT NULL DEFAULT 0,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tang_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "khoa_phong" (
    "id" UUID NOT NULL,
    "ma_khoa_phong" VARCHAR(32) NOT NULL,
    "ten_khoa_phong" VARCHAR(160) NOT NULL,
    "co_so_id" UUID,
    "toa_nha_id" UUID,
    "tang_id" UUID,
    "truong_khoa" VARCHAR(120),
    "so_dien_thoai" VARCHAR(32),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "nguoi_tao_id" UUID,
    "nguoi_cap_nhat_id" UUID,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "khoa_phong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phong_lam_viec" (
    "id" UUID NOT NULL,
    "khoa_phong_id" UUID NOT NULL,
    "tang_id" UUID,
    "ma_phong" VARCHAR(32) NOT NULL,
    "ten_phong" VARCHAR(160) NOT NULL,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phong_lam_viec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vi_tri" (
    "id" UUID NOT NULL,
    "phong_lam_viec_id" UUID NOT NULL,
    "ma_vi_tri" VARCHAR(40) NOT NULL,
    "ten_vi_tri" VARCHAR(160) NOT NULL,
    "mo_ta" VARCHAR(300),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vi_tri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhom_tai_san" (
    "id" UUID NOT NULL,
    "ma_nhom" VARCHAR(40) NOT NULL,
    "ten_nhom" VARCHAR(120) NOT NULL,
    "mo_ta" VARCHAR(400),
    "la_may_tinh" BOOLEAN NOT NULL DEFAULT false,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nhom_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nha_cung_cap" (
    "id" UUID NOT NULL,
    "ma_nha_cung_cap" VARCHAR(40) NOT NULL,
    "ten_nha_cung_cap" VARCHAR(200) NOT NULL,
    "so_dien_thoai" VARCHAR(32),
    "email" VARCHAR(160),
    "dia_chi" VARCHAR(300),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nha_cung_cap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tai_san" (
    "id" UUID NOT NULL,
    "ma_tai_san" VARCHAR(50) NOT NULL,
    "ten_tai_san" VARCHAR(180) NOT NULL,
    "nhom_tai_san_id" UUID NOT NULL,
    "khoa_phong_id" UUID NOT NULL,
    "vi_tri_id" UUID,
    "nha_cung_cap_id" UUID,
    "serial_number" VARCHAR(100),
    "hang_san_xuat" VARCHAR(100),
    "model" VARCHAR(120),
    "qr_code" VARCHAR(100),
    "barcode" VARCHAR(100),
    "hinh_anh_url" VARCHAR(400),
    "nguoi_su_dung" VARCHAR(120),
    "nguoi_phu_trach" VARCHAR(120),
    "muc_dich_su_dung" VARCHAR(240),
    "trang_thai" "TrangThaiTaiSan" NOT NULL DEFAULT 'DANG_SU_DUNG',
    "muc_do_quan_trong" "MucDoQuanTrong" NOT NULL DEFAULT 'TRUNG_BINH',
    "ngay_mua" TIMESTAMPTZ(6),
    "ngay_dua_vao_su_dung" TIMESTAMPTZ(6),
    "gia_tri_mua" DECIMAL(14,2),
    "han_bao_hanh" TIMESTAMPTZ(6),
    "ghi_chu_ky_thuat" TEXT,
    "du_lieu_gia_lap" BOOLEAN NOT NULL DEFAULT false,
    "phien_ban" INTEGER NOT NULL DEFAULT 1,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,
    "nguoi_tao_id" UUID,
    "nguoi_cap_nhat_id" UUID,
    "ngay_luu_tru" TIMESTAMPTZ(6),

    CONSTRAINT "tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "may_tinh" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "ma_may_tinh" VARCHAR(50) NOT NULL,
    "ten_may" VARCHAR(160) NOT NULL,
    "hostname" VARCHAR(120) NOT NULL,
    "loai_may" "LoaiMayTinh" NOT NULL DEFAULT 'MAY_BAN',
    "thoi_diem_ket_noi_cuoi" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "may_tinh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cau_hinh_may_tinh" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "cpu" VARCHAR(160),
    "the_he_cpu" VARCHAR(80),
    "so_nhan" INTEGER,
    "so_luong" INTEGER,
    "ram_gb" INTEGER,
    "loai_ram" VARCHAR(64),
    "so_khe_ram" INTEGER,
    "mainboard" VARCHAR(160),
    "bios_uefi" VARCHAR(120),
    "gpu" VARCHAR(160),
    "tpm_phien_ban" VARCHAR(32),
    "secure_boot" BOOLEAN NOT NULL DEFAULT false,
    "man_hinh" VARCHAR(160),
    "ban_phim" VARCHAR(120),
    "chuot" VARCHAR(120),
    "domain_workgroup" VARCHAR(120),
    "he_dieu_hanh" VARCHAR(120),
    "phien_ban_os" VARCHAR(80),
    "os_build" VARCHAR(64),
    "kien_truc_os" VARCHAR(32),
    "trang_thai_kich_hoat_os" VARCHAR(64),
    "antivirus" VARCHAR(120),
    "phien_ban_antivirus" VARCHAR(64),
    "trang_thai_cap_nhat" VARCHAR(64),
    "ma_hoa_o_dia" BOOLEAN NOT NULL DEFAULT false,
    "trang_thai_bao_mat" VARCHAR(64),
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "cau_hinh_may_tinh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lich_su_cau_hinh" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "tom_tat_thay_doi" VARCHAR(500) NOT NULL,
    "du_lieu_truoc" JSONB,
    "du_lieu_sau" JSONB,
    "nguon_cap_nhat" VARCHAR(32) NOT NULL DEFAULT 'THU_CONG',
    "nguoi_thuc_hien_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_cau_hinh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "o_cung" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "ten_o_cung" VARCHAR(120) NOT NULL,
    "loai_o_cung" "LoaiOCung" NOT NULL,
    "dung_luong_gb" INTEGER NOT NULL,
    "con_trong_gb" INTEGER,
    "suc_khoe_smart" VARCHAR(64),

    CONSTRAINT "o_cung_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_mang" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "ten_adapter" VARCHAR(120) NOT NULL,
    "dia_chi_ip" VARCHAR(64),
    "dia_chi_ipv6" VARCHAR(64),
    "dia_chi_mac" VARCHAR(32),
    "gateway" VARCHAR(64),
    "dns" VARCHAR(128),
    "vlan" VARCHAR(32),
    "la_card_chinh" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "card_mang_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "thiet_bi_ngoai_vi" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "loai_thiet_bi" VARCHAR(64) NOT NULL,
    "ten_thiet_bi" VARCHAR(160) NOT NULL,
    "hang_san_xuat" VARCHAR(80),
    "serial_number" VARCHAR(100),
    "tinhTrang" VARCHAR(64),

    CONSTRAINT "thiet_bi_ngoai_vi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lien_ket_tai_san" (
    "id" UUID NOT NULL,
    "tai_san_nguon_id" UUID NOT NULL,
    "tai_san_dich_id" UUID NOT NULL,
    "loai_lien_ket" VARCHAR(64) NOT NULL,
    "ghi_chu" VARCHAR(300),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lien_ket_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bao_hanh" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "nha_cung_cap_id" UUID,
    "so_hop_dong" VARCHAR(80),
    "ngay_bat_dau" TIMESTAMPTZ(6) NOT NULL,
    "ngay_ket_thuc" TIMESTAMPTZ(6) NOT NULL,
    "dieu_khoan" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bao_hanh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ban_giao_tai_san" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "khoa_phong_id" UUID NOT NULL,
    "nguoi_nhan" VARCHAR(120) NOT NULL,
    "nguoi_giao_id" UUID NOT NULL,
    "so_bien_ban" VARCHAR(64),
    "ngay_ban_giao" TIMESTAMPTZ(6) NOT NULL,
    "ghi_chu" TEXT,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ban_giao_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dieu_chuyen_tai_san" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "tu_khoa_phong_id" UUID NOT NULL,
    "den_khoa_phong_id" UUID NOT NULL,
    "lyDo" VARCHAR(500) NOT NULL,
    "trang_thai" "TrangThaiPheDuyet" NOT NULL DEFAULT 'CHO_DUYET',
    "nguoi_de_xuat_id" UUID NOT NULL,
    "nguoi_phe_duyet_id" UUID,
    "ngay_dieu_chuyen" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dieu_chuyen_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lich_su_trang_thai" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "trang_thai_truoc" "TrangThaiTaiSan",
    "trang_thai_sau" "TrangThaiTaiSan" NOT NULL,
    "ly_do" VARCHAR(500),
    "nguoi_thuc_hien_id" UUID NOT NULL,
    "nguoi_phe_duyet_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_trang_thai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "thu_hoi_tai_san" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "lyDo" VARCHAR(500) NOT NULL,
    "trang_thai" "TrangThaiPheDuyet" NOT NULL DEFAULT 'CHO_DUYET',
    "nguoi_thu_hoi_id" UUID NOT NULL,
    "nguoi_phe_duyet_id" UUID,
    "ngay_thu_hoi" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "thu_hoi_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "thanh_ly_tai_san" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "lyDo" VARCHAR(500) NOT NULL,
    "gia_tri_thu_hoi" DECIMAL(14,2),
    "trang_thai" "TrangThaiPheDuyet" NOT NULL DEFAULT 'CHO_DUYET',
    "nguoi_de_xuat_id" UUID NOT NULL,
    "nguoi_phe_duyet_id" UUID,
    "ngay_thanh_ly" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "thanh_ly_tai_san_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ke_hoach_bao_tri" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "tieu_de" VARCHAR(200) NOT NULL,
    "chu_ky_thang" INTEGER NOT NULL DEFAULT 6,
    "ngay_ke_tiep" TIMESTAMPTZ(6) NOT NULL,
    "checklist" JSONB,
    "dang_kich_hoat" BOOLEAN NOT NULL DEFAULT true,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ke_hoach_bao_tri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lich_su_bao_tri" (
    "id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "noi_dung" TEXT NOT NULL,
    "ket_qua" VARCHAR(120) NOT NULL,
    "chi_phi" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "nguoi_thuc_hien_id" UUID,
    "ngay_bao_tri" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_bao_tri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phieu_sua_chua" (
    "id" UUID NOT NULL,
    "ma_phieu" VARCHAR(40) NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "mo_ta_su_co" TEXT NOT NULL,
    "nguyenNhan" TEXT,
    "bien_phap_xu_ly" TEXT,
    "trang_thai" "TrangThaiPhieu" NOT NULL DEFAULT 'MOI_TAO',
    "muc_do_uu_tien" "MucDoQuanTrong" NOT NULL DEFAULT 'TRUNG_BINH',
    "ky_thuat_vien_id" UUID,
    "chi_phi" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "han_sla" TIMESTAMPTZ(6),
    "ngay_hoan_thanh" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phieu_sua_chua_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yeu_cau_ho_tro" (
    "id" UUID NOT NULL,
    "ma_yeu_cau" VARCHAR(40) NOT NULL,
    "tai_san_id" UUID,
    "tieu_de" VARCHAR(200) NOT NULL,
    "moTa" TEXT NOT NULL,
    "loai_su_co" VARCHAR(80) NOT NULL,
    "muc_do_uu_tien" "MucDoQuanTrong" NOT NULL DEFAULT 'TRUNG_BINH',
    "trang_thai" "TrangThaiPhieu" NOT NULL DEFAULT 'MOI_TAO',
    "nguoi_tao_id" UUID NOT NULL,
    "ky_thuat_vien_id" UUID,
    "han_sla" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "yeu_cau_ho_tro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "binh_luan_ho_tro" (
    "id" UUID NOT NULL,
    "yeu_cau_id" UUID NOT NULL,
    "nguoi_gui_id" UUID NOT NULL,
    "noi_dung" TEXT NOT NULL,
    "la_ghi_chu_noi_bo" BOOLEAN NOT NULL DEFAULT false,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "binh_luan_ho_tro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "linh_kien_thay_the" (
    "id" UUID NOT NULL,
    "phieu_sua_chua_id" UUID NOT NULL,
    "ten_linh_kien" VARCHAR(160) NOT NULL,
    "so_luong" INTEGER NOT NULL DEFAULT 1,
    "don_gia" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "serial_moi" VARCHAR(100),

    CONSTRAINT "linh_kien_thay_the_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phan_mem" (
    "id" UUID NOT NULL,
    "ten_phan_mem" VARCHAR(160) NOT NULL,
    "nha_phat_hanh" VARCHAR(120),
    "duoc_phep_su_dung" BOOLEAN NOT NULL DEFAULT true,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phan_mem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phan_mem_cai_dat" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "phan_mem_id" UUID NOT NULL,
    "phien_ban" VARCHAR(64),
    "ngay_cai_dat" TIMESTAMPTZ(6),
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "phan_mem_cai_dat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ban_quyen" (
    "id" UUID NOT NULL,
    "phan_mem_id" UUID NOT NULL,
    "loai_ban_quyen" VARCHAR(64) NOT NULL,
    "khoa_ban_quyen_ma_hoa" TEXT,
    "so_luong_mua" INTEGER NOT NULL,
    "so_luong_dang_dung" INTEGER NOT NULL DEFAULT 0,
    "ngay_het_han" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ban_quyen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dot_kiem_ke" (
    "id" UUID NOT NULL,
    "ma_dot" VARCHAR(40) NOT NULL,
    "ten_dot" VARCHAR(180) NOT NULL,
    "khoa_phong_id" UUID,
    "ngay_bat_dau" TIMESTAMPTZ(6) NOT NULL,
    "ngay_ket_thuc" TIMESTAMPTZ(6) NOT NULL,
    "trang_thai" VARCHAR(32) NOT NULL DEFAULT 'DANG_THUC_HIEN',
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dot_kiem_ke_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chi_tiet_kiem_ke" (
    "id" UUID NOT NULL,
    "dot_kiem_ke_id" UUID NOT NULL,
    "tai_san_id" UUID NOT NULL,
    "da_kiem_ke" BOOLEAN NOT NULL DEFAULT false,
    "tinh_trang_thuc_te" "TrangThaiTaiSan",
    "ghi_nhan_sai_lech" VARCHAR(500),
    "nguoi_kiem_ke_id" UUID,
    "thoi_gian_quet" TIMESTAMPTZ(6),

    CONSTRAINT "chi_tiet_kiem_ke_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_giam_sat" (
    "id" UUID NOT NULL,
    "may_tinh_id" UUID NOT NULL,
    "ma_thiet_bi_agent" VARCHAR(80) NOT NULL,
    "token_hash" VARCHAR(128) NOT NULL,
    "phien_ban_agent" VARCHAR(32),
    "da_thu_hoi" BOOLEAN NOT NULL DEFAULT false,
    "heartbeat_cuoi" TIMESTAMPTZ(6),
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_giam_sat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lich_su_heartbeat" (
    "id" UUID NOT NULL,
    "agent_id" UUID NOT NULL,
    "trang_thai" VARCHAR(32) NOT NULL,
    "du_lieu_tom_tat" JSONB,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lich_su_heartbeat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "thong_bao" (
    "id" UUID NOT NULL,
    "nguoi_nhan_id" UUID NOT NULL,
    "tieu_de" VARCHAR(200) NOT NULL,
    "noi_dung" TEXT NOT NULL,
    "muc_do" VARCHAR(32) NOT NULL DEFAULT 'TRUNG_BINH',
    "loai" VARCHAR(64) NOT NULL,
    "lien_ket" VARCHAR(300),
    "da_doc" BOOLEAN NOT NULL DEFAULT false,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "thong_bao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tep_dinh_kem" (
    "id" UUID NOT NULL,
    "doi_tuong" VARCHAR(64) NOT NULL,
    "doi_tuong_id" UUID NOT NULL,
    "ten_tep_goc" VARCHAR(255) NOT NULL,
    "duong_dan" VARCHAR(500) NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "kich_thuoc" INTEGER NOT NULL,
    "sha256" VARCHAR(64) NOT NULL,
    "nguoi_tai_id" UUID,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tep_dinh_kem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhat_ky_hoat_dong" (
    "id" UUID NOT NULL,
    "nguoi_thuc_hien_id" UUID,
    "ten_nguoi_thuc_hien" VARCHAR(120) NOT NULL,
    "hanh_dong" VARCHAR(80) NOT NULL,
    "doi_tuong" VARCHAR(80) NOT NULL,
    "doi_tuong_id" VARCHAR(80),
    "ket_qua" "KetQuaNhatKy" NOT NULL DEFAULT 'THANH_CONG',
    "request_id" VARCHAR(80),
    "dia_chi_ip" VARCHAR(64),
    "du_lieu_truoc" JSONB,
    "du_lieu_sau" JSONB,
    "ngay_tao" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nhat_ky_hoat_dong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cau_hinh_he_thong" (
    "id" UUID NOT NULL,
    "khoa_cau_hinh" VARCHAR(100) NOT NULL,
    "gia_tri" TEXT NOT NULL,
    "mo_ta" VARCHAR(400),
    "nhom" VARCHAR(64) NOT NULL DEFAULT 'CHUNG',
    "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "cau_hinh_he_thong_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nguoi_dung_ten_dang_nhap_key" ON "nguoi_dung"("ten_dang_nhap");

-- CreateIndex
CREATE UNIQUE INDEX "nguoi_dung_email_key" ON "nguoi_dung"("email");

-- CreateIndex
CREATE INDEX "nguoi_dung_dang_hoat_dong_da_khoa_idx" ON "nguoi_dung"("dang_hoat_dong", "da_khoa");

-- CreateIndex
CREATE UNIQUE INDEX "vai_tro_ma_vai_tro_key" ON "vai_tro"("ma_vai_tro");

-- CreateIndex
CREATE UNIQUE INDEX "quyen_ma_quyen_key" ON "quyen"("ma_quyen");

-- CreateIndex
CREATE INDEX "pham_vi_khoa_phong_nguoi_dung_id_idx" ON "pham_vi_khoa_phong"("nguoi_dung_id");

-- CreateIndex
CREATE UNIQUE INDEX "pham_vi_khoa_phong_nguoi_dung_id_khoa_phong_id_key" ON "pham_vi_khoa_phong"("nguoi_dung_id", "khoa_phong_id");

-- CreateIndex
CREATE INDEX "phien_dang_nhap_nguoi_dung_id_da_thu_hoi_luc_idx" ON "phien_dang_nhap"("nguoi_dung_id", "da_thu_hoi_luc");

-- CreateIndex
CREATE UNIQUE INDEX "co_so_ma_co_so_key" ON "co_so"("ma_co_so");

-- CreateIndex
CREATE UNIQUE INDEX "toa_nha_co_so_id_ma_toa_nha_key" ON "toa_nha"("co_so_id", "ma_toa_nha");

-- CreateIndex
CREATE UNIQUE INDEX "tang_toa_nha_id_ma_tang_key" ON "tang"("toa_nha_id", "ma_tang");

-- CreateIndex
CREATE UNIQUE INDEX "khoa_phong_ma_khoa_phong_key" ON "khoa_phong"("ma_khoa_phong");

-- CreateIndex
CREATE UNIQUE INDEX "phong_lam_viec_khoa_phong_id_ma_phong_key" ON "phong_lam_viec"("khoa_phong_id", "ma_phong");

-- CreateIndex
CREATE UNIQUE INDEX "vi_tri_phong_lam_viec_id_ma_vi_tri_key" ON "vi_tri"("phong_lam_viec_id", "ma_vi_tri");

-- CreateIndex
CREATE UNIQUE INDEX "nhom_tai_san_ma_nhom_key" ON "nhom_tai_san"("ma_nhom");

-- CreateIndex
CREATE UNIQUE INDEX "nha_cung_cap_ma_nha_cung_cap_key" ON "nha_cung_cap"("ma_nha_cung_cap");

-- CreateIndex
CREATE UNIQUE INDEX "tai_san_ma_tai_san_key" ON "tai_san"("ma_tai_san");

-- CreateIndex
CREATE UNIQUE INDEX "tai_san_qr_code_key" ON "tai_san"("qr_code");

-- CreateIndex
CREATE INDEX "tai_san_khoa_phong_id_trang_thai_ngay_luu_tru_idx" ON "tai_san"("khoa_phong_id", "trang_thai", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "tai_san_nhom_tai_san_id_trang_thai_ngay_luu_tru_idx" ON "tai_san"("nhom_tai_san_id", "trang_thai", "ngay_luu_tru");

-- CreateIndex
CREATE INDEX "tai_san_serial_number_idx" ON "tai_san"("serial_number");

-- CreateIndex
CREATE INDEX "tai_san_han_bao_hanh_idx" ON "tai_san"("han_bao_hanh");

-- CreateIndex
CREATE UNIQUE INDEX "may_tinh_tai_san_id_key" ON "may_tinh"("tai_san_id");

-- CreateIndex
CREATE UNIQUE INDEX "may_tinh_ma_may_tinh_key" ON "may_tinh"("ma_may_tinh");

-- CreateIndex
CREATE INDEX "may_tinh_hostname_idx" ON "may_tinh"("hostname");

-- CreateIndex
CREATE UNIQUE INDEX "cau_hinh_may_tinh_may_tinh_id_key" ON "cau_hinh_may_tinh"("may_tinh_id");

-- CreateIndex
CREATE INDEX "cau_hinh_may_tinh_cpu_idx" ON "cau_hinh_may_tinh"("cpu");

-- CreateIndex
CREATE INDEX "cau_hinh_may_tinh_ram_gb_idx" ON "cau_hinh_may_tinh"("ram_gb");

-- CreateIndex
CREATE INDEX "cau_hinh_may_tinh_he_dieu_hanh_idx" ON "cau_hinh_may_tinh"("he_dieu_hanh");

-- CreateIndex
CREATE INDEX "lich_su_cau_hinh_may_tinh_id_ngay_tao_idx" ON "lich_su_cau_hinh"("may_tinh_id", "ngay_tao");

-- CreateIndex
CREATE INDEX "o_cung_may_tinh_id_idx" ON "o_cung"("may_tinh_id");

-- CreateIndex
CREATE INDEX "card_mang_may_tinh_id_idx" ON "card_mang"("may_tinh_id");

-- CreateIndex
CREATE INDEX "card_mang_dia_chi_ip_idx" ON "card_mang"("dia_chi_ip");

-- CreateIndex
CREATE INDEX "card_mang_dia_chi_mac_idx" ON "card_mang"("dia_chi_mac");

-- CreateIndex
CREATE INDEX "thiet_bi_ngoai_vi_may_tinh_id_idx" ON "thiet_bi_ngoai_vi"("may_tinh_id");

-- CreateIndex
CREATE UNIQUE INDEX "lien_ket_tai_san_tai_san_nguon_id_tai_san_dich_id_loai_lien_key" ON "lien_ket_tai_san"("tai_san_nguon_id", "tai_san_dich_id", "loai_lien_ket");

-- CreateIndex
CREATE INDEX "bao_hanh_tai_san_id_ngay_ket_thuc_idx" ON "bao_hanh"("tai_san_id", "ngay_ket_thuc");

-- CreateIndex
CREATE INDEX "ban_giao_tai_san_tai_san_id_idx" ON "ban_giao_tai_san"("tai_san_id");

-- CreateIndex
CREATE INDEX "dieu_chuyen_tai_san_tai_san_id_ngay_dieu_chuyen_idx" ON "dieu_chuyen_tai_san"("tai_san_id", "ngay_dieu_chuyen");

-- CreateIndex
CREATE INDEX "lich_su_trang_thai_tai_san_id_ngay_tao_idx" ON "lich_su_trang_thai"("tai_san_id", "ngay_tao");

-- CreateIndex
CREATE INDEX "thu_hoi_tai_san_tai_san_id_idx" ON "thu_hoi_tai_san"("tai_san_id");

-- CreateIndex
CREATE INDEX "thanh_ly_tai_san_tai_san_id_idx" ON "thanh_ly_tai_san"("tai_san_id");

-- CreateIndex
CREATE INDEX "ke_hoach_bao_tri_ngay_ke_tiep_idx" ON "ke_hoach_bao_tri"("ngay_ke_tiep");

-- CreateIndex
CREATE INDEX "lich_su_bao_tri_tai_san_id_ngay_bao_tri_idx" ON "lich_su_bao_tri"("tai_san_id", "ngay_bao_tri");

-- CreateIndex
CREATE UNIQUE INDEX "phieu_sua_chua_ma_phieu_key" ON "phieu_sua_chua"("ma_phieu");

-- CreateIndex
CREATE INDEX "phieu_sua_chua_tai_san_id_trang_thai_idx" ON "phieu_sua_chua"("tai_san_id", "trang_thai");

-- CreateIndex
CREATE INDEX "phieu_sua_chua_ngay_tao_idx" ON "phieu_sua_chua"("ngay_tao");

-- CreateIndex
CREATE UNIQUE INDEX "yeu_cau_ho_tro_ma_yeu_cau_key" ON "yeu_cau_ho_tro"("ma_yeu_cau");

-- CreateIndex
CREATE INDEX "yeu_cau_ho_tro_trang_thai_ngay_tao_idx" ON "yeu_cau_ho_tro"("trang_thai", "ngay_tao");

-- CreateIndex
CREATE UNIQUE INDEX "phan_mem_ten_phan_mem_nha_phat_hanh_key" ON "phan_mem"("ten_phan_mem", "nha_phat_hanh");

-- CreateIndex
CREATE UNIQUE INDEX "phan_mem_cai_dat_may_tinh_id_phan_mem_id_key" ON "phan_mem_cai_dat"("may_tinh_id", "phan_mem_id");

-- CreateIndex
CREATE UNIQUE INDEX "dot_kiem_ke_ma_dot_key" ON "dot_kiem_ke"("ma_dot");

-- CreateIndex
CREATE UNIQUE INDEX "chi_tiet_kiem_ke_dot_kiem_ke_id_tai_san_id_key" ON "chi_tiet_kiem_ke"("dot_kiem_ke_id", "tai_san_id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_giam_sat_may_tinh_id_key" ON "agent_giam_sat"("may_tinh_id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_giam_sat_ma_thiet_bi_agent_key" ON "agent_giam_sat"("ma_thiet_bi_agent");

-- CreateIndex
CREATE INDEX "lich_su_heartbeat_agent_id_ngay_tao_idx" ON "lich_su_heartbeat"("agent_id", "ngay_tao");

-- CreateIndex
CREATE INDEX "thong_bao_nguoi_nhan_id_da_doc_ngay_tao_idx" ON "thong_bao"("nguoi_nhan_id", "da_doc", "ngay_tao");

-- CreateIndex
CREATE INDEX "tep_dinh_kem_doi_tuong_doi_tuong_id_idx" ON "tep_dinh_kem"("doi_tuong", "doi_tuong_id");

-- CreateIndex
CREATE INDEX "nhat_ky_hoat_dong_ngay_tao_doi_tuong_idx" ON "nhat_ky_hoat_dong"("ngay_tao", "doi_tuong");

-- CreateIndex
CREATE INDEX "nhat_ky_hoat_dong_nguoi_thuc_hien_id_ngay_tao_idx" ON "nhat_ky_hoat_dong"("nguoi_thuc_hien_id", "ngay_tao");

-- CreateIndex
CREATE UNIQUE INDEX "cau_hinh_he_thong_khoa_cau_hinh_key" ON "cau_hinh_he_thong"("khoa_cau_hinh");

-- AddForeignKey
ALTER TABLE "nguoi_dung_vai_tro" ADD CONSTRAINT "nguoi_dung_vai_tro_nguoi_dung_id_fkey" FOREIGN KEY ("nguoi_dung_id") REFERENCES "nguoi_dung"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nguoi_dung_vai_tro" ADD CONSTRAINT "nguoi_dung_vai_tro_vai_tro_id_fkey" FOREIGN KEY ("vai_tro_id") REFERENCES "vai_tro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vai_tro_quyen" ADD CONSTRAINT "vai_tro_quyen_vai_tro_id_fkey" FOREIGN KEY ("vai_tro_id") REFERENCES "vai_tro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vai_tro_quyen" ADD CONSTRAINT "vai_tro_quyen_quyen_id_fkey" FOREIGN KEY ("quyen_id") REFERENCES "quyen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pham_vi_khoa_phong" ADD CONSTRAINT "pham_vi_khoa_phong_nguoi_dung_id_fkey" FOREIGN KEY ("nguoi_dung_id") REFERENCES "nguoi_dung"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pham_vi_khoa_phong" ADD CONSTRAINT "pham_vi_khoa_phong_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pham_vi_khoa_phong" ADD CONSTRAINT "pham_vi_khoa_phong_co_so_id_fkey" FOREIGN KEY ("co_so_id") REFERENCES "co_so"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phien_dang_nhap" ADD CONSTRAINT "phien_dang_nhap_nguoi_dung_id_fkey" FOREIGN KEY ("nguoi_dung_id") REFERENCES "nguoi_dung"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "toa_nha" ADD CONSTRAINT "toa_nha_co_so_id_fkey" FOREIGN KEY ("co_so_id") REFERENCES "co_so"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tang" ADD CONSTRAINT "tang_toa_nha_id_fkey" FOREIGN KEY ("toa_nha_id") REFERENCES "toa_nha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "khoa_phong" ADD CONSTRAINT "khoa_phong_co_so_id_fkey" FOREIGN KEY ("co_so_id") REFERENCES "co_so"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "khoa_phong" ADD CONSTRAINT "khoa_phong_toa_nha_id_fkey" FOREIGN KEY ("toa_nha_id") REFERENCES "toa_nha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "khoa_phong" ADD CONSTRAINT "khoa_phong_tang_id_fkey" FOREIGN KEY ("tang_id") REFERENCES "tang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phong_lam_viec" ADD CONSTRAINT "phong_lam_viec_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phong_lam_viec" ADD CONSTRAINT "phong_lam_viec_tang_id_fkey" FOREIGN KEY ("tang_id") REFERENCES "tang"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vi_tri" ADD CONSTRAINT "vi_tri_phong_lam_viec_id_fkey" FOREIGN KEY ("phong_lam_viec_id") REFERENCES "phong_lam_viec"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tai_san" ADD CONSTRAINT "tai_san_nhom_tai_san_id_fkey" FOREIGN KEY ("nhom_tai_san_id") REFERENCES "nhom_tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tai_san" ADD CONSTRAINT "tai_san_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tai_san" ADD CONSTRAINT "tai_san_vi_tri_id_fkey" FOREIGN KEY ("vi_tri_id") REFERENCES "vi_tri"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tai_san" ADD CONSTRAINT "tai_san_nha_cung_cap_id_fkey" FOREIGN KEY ("nha_cung_cap_id") REFERENCES "nha_cung_cap"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "may_tinh" ADD CONSTRAINT "may_tinh_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cau_hinh_may_tinh" ADD CONSTRAINT "cau_hinh_may_tinh_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_cau_hinh" ADD CONSTRAINT "lich_su_cau_hinh_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "o_cung" ADD CONSTRAINT "o_cung_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_mang" ADD CONSTRAINT "card_mang_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thiet_bi_ngoai_vi" ADD CONSTRAINT "thiet_bi_ngoai_vi_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lien_ket_tai_san" ADD CONSTRAINT "lien_ket_tai_san_tai_san_nguon_id_fkey" FOREIGN KEY ("tai_san_nguon_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lien_ket_tai_san" ADD CONSTRAINT "lien_ket_tai_san_tai_san_dich_id_fkey" FOREIGN KEY ("tai_san_dich_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bao_hanh" ADD CONSTRAINT "bao_hanh_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bao_hanh" ADD CONSTRAINT "bao_hanh_nha_cung_cap_id_fkey" FOREIGN KEY ("nha_cung_cap_id") REFERENCES "nha_cung_cap"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ban_giao_tai_san" ADD CONSTRAINT "ban_giao_tai_san_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ban_giao_tai_san" ADD CONSTRAINT "ban_giao_tai_san_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dieu_chuyen_tai_san" ADD CONSTRAINT "dieu_chuyen_tai_san_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dieu_chuyen_tai_san" ADD CONSTRAINT "dieu_chuyen_tai_san_tu_khoa_phong_id_fkey" FOREIGN KEY ("tu_khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dieu_chuyen_tai_san" ADD CONSTRAINT "dieu_chuyen_tai_san_den_khoa_phong_id_fkey" FOREIGN KEY ("den_khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_trang_thai" ADD CONSTRAINT "lich_su_trang_thai_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thu_hoi_tai_san" ADD CONSTRAINT "thu_hoi_tai_san_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thanh_ly_tai_san" ADD CONSTRAINT "thanh_ly_tai_san_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ke_hoach_bao_tri" ADD CONSTRAINT "ke_hoach_bao_tri_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_bao_tri" ADD CONSTRAINT "lich_su_bao_tri_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phieu_sua_chua" ADD CONSTRAINT "phieu_sua_chua_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yeu_cau_ho_tro" ADD CONSTRAINT "yeu_cau_ho_tro_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yeu_cau_ho_tro" ADD CONSTRAINT "yeu_cau_ho_tro_nguoi_tao_id_fkey" FOREIGN KEY ("nguoi_tao_id") REFERENCES "nguoi_dung"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yeu_cau_ho_tro" ADD CONSTRAINT "yeu_cau_ho_tro_ky_thuat_vien_id_fkey" FOREIGN KEY ("ky_thuat_vien_id") REFERENCES "nguoi_dung"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binh_luan_ho_tro" ADD CONSTRAINT "binh_luan_ho_tro_yeu_cau_id_fkey" FOREIGN KEY ("yeu_cau_id") REFERENCES "yeu_cau_ho_tro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binh_luan_ho_tro" ADD CONSTRAINT "binh_luan_ho_tro_nguoi_gui_id_fkey" FOREIGN KEY ("nguoi_gui_id") REFERENCES "nguoi_dung"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "linh_kien_thay_the" ADD CONSTRAINT "linh_kien_thay_the_phieu_sua_chua_id_fkey" FOREIGN KEY ("phieu_sua_chua_id") REFERENCES "phieu_sua_chua"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phan_mem_cai_dat" ADD CONSTRAINT "phan_mem_cai_dat_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phan_mem_cai_dat" ADD CONSTRAINT "phan_mem_cai_dat_phan_mem_id_fkey" FOREIGN KEY ("phan_mem_id") REFERENCES "phan_mem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ban_quyen" ADD CONSTRAINT "ban_quyen_phan_mem_id_fkey" FOREIGN KEY ("phan_mem_id") REFERENCES "phan_mem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dot_kiem_ke" ADD CONSTRAINT "dot_kiem_ke_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_kiem_ke" ADD CONSTRAINT "chi_tiet_kiem_ke_dot_kiem_ke_id_fkey" FOREIGN KEY ("dot_kiem_ke_id") REFERENCES "dot_kiem_ke"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_tiet_kiem_ke" ADD CONSTRAINT "chi_tiet_kiem_ke_tai_san_id_fkey" FOREIGN KEY ("tai_san_id") REFERENCES "tai_san"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_giam_sat" ADD CONSTRAINT "agent_giam_sat_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lich_su_heartbeat" ADD CONSTRAINT "lich_su_heartbeat_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agent_giam_sat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thong_bao" ADD CONSTRAINT "thong_bao_nguoi_nhan_id_fkey" FOREIGN KEY ("nguoi_nhan_id") REFERENCES "nguoi_dung"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nhat_ky_hoat_dong" ADD CONSTRAINT "nhat_ky_hoat_dong_nguoi_thuc_hien_id_fkey" FOREIGN KEY ("nguoi_thuc_hien_id") REFERENCES "nguoi_dung"("id") ON DELETE SET NULL ON UPDATE CASCADE;

