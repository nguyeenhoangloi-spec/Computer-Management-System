-- Go tinh nang Hop dong dich vu CNTT khoi co so du lieu

-- DropForeignKey
ALTER TABLE "dich_vu_nhan_vien" DROP CONSTRAINT IF EXISTS "dich_vu_nhan_vien_hop_dong_id_fkey";

-- DropForeignKey
ALTER TABLE "dich_vu_he_thong_cntt" DROP CONSTRAINT IF EXISTS "dich_vu_he_thong_cntt_hop_dong_id_fkey";

-- DropForeignKey
ALTER TABLE "hop_dong_dich_vu_lien_ket" DROP CONSTRAINT IF EXISTS "hop_dong_dich_vu_lien_ket_hop_dong_id_fkey";

-- DropForeignKey
ALTER TABLE "hop_dong_dich_vu_lien_ket" DROP CONSTRAINT IF EXISTS "hop_dong_dich_vu_lien_ket_danh_muc_dich_vu_id_fkey";

-- DropForeignKey
ALTER TABLE "hop_dong_dich_vu_cntt" DROP CONSTRAINT IF EXISTS "hop_dong_dich_vu_cntt_nha_cung_cap_id_fkey";

-- DropIndex
DROP INDEX IF EXISTS "dich_vu_nhan_vien_hop_dong_id_idx";

-- DropIndex
DROP INDEX IF EXISTS "dich_vu_he_thong_cntt_hop_dong_id_idx";

-- AlterTable
ALTER TABLE "dich_vu_nhan_vien" DROP COLUMN IF EXISTS "hop_dong_id";

-- AlterTable
ALTER TABLE "dich_vu_he_thong_cntt" DROP COLUMN IF EXISTS "hop_dong_id";

-- DropTable
DROP TABLE IF EXISTS "hop_dong_dich_vu_lien_ket";

-- DropTable
DROP TABLE IF EXISTS "hop_dong_dich_vu_cntt";

-- DropEnum
DROP TYPE IF EXISTS "TrangThaiHopDongCntt";
