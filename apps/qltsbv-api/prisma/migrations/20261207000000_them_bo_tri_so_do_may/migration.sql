-- Bảng đồng bộ vị trí (x, y) & hướng đặt màn hình máy tính trên sơ đồ chi tiết phòng toàn hệ thống
CREATE TABLE IF NOT EXISTS "bo_tri_may_so_do" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "may_tinh_id" UUID NOT NULL,
  "khoa_phong_id" UUID NOT NULL,
  "khoa_phong_key" VARCHAR(120) NOT NULL,
  "toa_do_x" DOUBLE PRECISION,
  "toa_do_y" DOUBLE PRECISION,
  "huong_quay" INTEGER,
  "da_thiet_lap_huong" BOOLEAN NOT NULL DEFAULT true,
  "kieu_ban" VARCHAR(32) NOT NULL DEFAULT 'ban-may',
  "an_khoi_so_do" BOOLEAN NOT NULL DEFAULT false,
  "mo_ta_vi_tri" VARCHAR(300),
  "nguoi_cap_nhat_id" UUID,
  "ngay_cap_nhat" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "bo_tri_may_so_do_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "bo_tri_may_so_do_may_tinh_id_key" UNIQUE ("may_tinh_id"),
  CONSTRAINT "bo_tri_may_so_do_may_tinh_id_fkey" FOREIGN KEY ("may_tinh_id") REFERENCES "may_tinh"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "bo_tri_may_so_do_khoa_phong_id_fkey" FOREIGN KEY ("khoa_phong_id") REFERENCES "khoa_phong"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "bo_tri_may_so_do_khoa_phong_id_khoa_phong_key_idx"
  ON "bo_tri_may_so_do"("khoa_phong_id", "khoa_phong_key");
