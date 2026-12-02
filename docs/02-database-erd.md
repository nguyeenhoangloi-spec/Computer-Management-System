# Thiết kế Cơ sở Dữ liệu PostgreSQL (ERD) — `quan_ly_tai_san_benh_vien`

- **Hệ quản trị**: PostgreSQL 16+
- **Quy ước**: Tên bảng và cột dùng tiếng Việt không dấu `snake_case`, khóa chính `UUID`, thời gian lưu `timestamptz` chuẩn **UTC** (hiển thị tại UI theo `Asia/Ho_Chi_Minh`).
- **Quy mô thiết kế**: 46 bảng chuẩn hóa cho toàn bộ Giai đoạn 1–4.
- **Bảo vệ toàn vẹn**: `ma_tai_san` duy nhất (`UNIQUE`), Optimistic Locking bằng trường `phien_ban`, xóa mềm (`ngay_luu_tru`) đối với tài sản đã phát sinh lịch sử.

```mermaid
erDiagram
  co_so ||--o{ toa_nha : gom
  toa_nha ||--o{ tang : gom
  tang ||--o{ khoa_phong : dat
  khoa_phong ||--o{ phong_lam_viec : gom
  phong_lam_viec ||--o{ vi_tri : chi_tiet

  nguoi_dung ||--o{ nguoi_dung_vai_tro : gan
  vai_tro ||--o{ nguoi_dung_vai_tro : co
  vai_tro ||--o{ vai_tro_quyen : so_huu
  quyen ||--o{ vai_tro_quyen : thuoc
  nguoi_dung ||--o{ pham_vi_khoa_phong : truy_cap
  khoa_phong ||--o{ pham_vi_khoa_phong : pham_vi
  nguoi_dung ||--o{ phien_dang_nhap : giu

  nhom_tai_san ||--o{ tai_san : phan_loai
  khoa_phong ||--o{ tai_san : quan_ly
  vi_tri ||--o{ tai_san : dat_tai
  nha_cung_cap ||--o{ tai_san : cung_cap

  tai_san ||--o| may_tinh : mo_rong_1_1
  may_tinh ||--o| cau_hinh_may_tinh : chi_tiet
  may_tinh ||--o{ lich_su_cau_hinh : bien_dong
  may_tinh ||--o{ o_cung : gan_nhieu
  may_tinh ||--o{ card_mang : ket_noi
  may_tinh ||--o{ thiet_bi_ngoai_vi : kem_theo

  tai_san ||--o{ bao_hanh : bao_hanh
  tai_san ||--o{ lich_su_trang_thai : vong_doi
  tai_san ||--o{ ban_giao_tai_san : ban_giao
  tai_san ||--o{ dieu_chuyen_tai_san : dieu_chuyen
  tai_san ||--o{ thu_hoi_tai_san : thu_hoi
  tai_san ||--o{ thanh_ly_tai_san : thanh_ly
  tai_san ||--o{ ke_hoach_bao_tri : ke_hoach
  tai_san ||--o{ lich_su_bao_tri : bao_tri
  tai_san ||--o{ phieu_sua_chua : sua_chua
  tai_san ||--o{ yeu_cau_ho_tro : ho_tro
  may_tinh ||--o{ phan_mem_cai_dat : cai_dat
  phan_mem ||--o{ phan_mem_cai_dat : tham_chieu
  phan_mem ||--o{ ban_quyen : cap_phep
  dot_kiem_ke ||--o{ chi_tiet_kiem_ke : gom
  tai_san ||--o{ chi_tiet_kiem_ke : doi_chieu
  may_tinh ||--o| agent_giam_sat : dang_ky
  agent_giam_sat ||--o{ lich_su_heartbeat : nhip_song
```

## Danh sách đầy đủ 46 bảng chuẩn hóa

1. **Xác thực & Phân quyền (7 bảng)**: `nguoi_dung`, `vai_tro`, `quyen`, `nguoi_dung_vai_tro`, `vai_tro_quyen`, `pham_vi_khoa_phong`, `phien_dang_nhap`.
2. **Tổ chức & Vị trí (6 bảng)**: `co_so`, `toa_nha`, `tang`, `khoa_phong`, `phong_lam_viec`, `vi_tri`.
3. **Tài sản & Máy tính mở rộng (11 bảng)**: `nhom_tai_san`, `tai_san`, `may_tinh`, `cau_hinh_may_tinh`, `lich_su_cau_hinh`, `o_cung`, `card_mang`, `thiet_bi_ngoai_vi`, `lien_ket_tai_san`, `nha_cung_cap`, `bao_hanh`.
4. **Vòng đời tài sản (5 bảng)**: `ban_giao_tai_san`, `dieu_chuyen_tai_san`, `lich_su_trang_thai`, `thu_hoi_tai_san`, `thanh_ly_tai_san`.
5. **Bảo trì, Sửa chữa & Helpdesk (6 bảng)**: `ke_hoach_bao_tri`, `lich_su_bao_tri`, `phieu_sua_chua`, `yeu_cau_ho_tro`, `binh_luan_ho_tro`, `linh_kien_thay_the`.
6. **Phần mềm, Kiểm kê & Giám sát (7 bảng)**: `phan_mem`, `phan_mem_cai_dat`, `ban_quyen`, `dot_kiem_ke`, `chi_tiet_kiem_ke`, `agent_giam_sat`, `lich_su_heartbeat`.
7. **Thông báo, Tệp & Nhật ký hệ thống (4 bảng)**: `thong_bao`, `tep_dinh_kem`, `nhat_ky_hoat_dong`, `cau_hinh_he_thong`.

## Chỉ mục tối ưu truy vấn (>5.000 tài sản)

- `tai_san(khoa_phong_id, trang_thai, ngay_luu_tru)`
- `tai_san(nhom_tai_san_id, trang_thai, ngay_luu_tru)`
- `tai_san(serial_number)`
- `may_tinh(hostname)`
- `card_mang(dia_chi_ip)` và `card_mang(dia_chi_mac)`
- `bao_hanh(ngay_ket_thuc)`
- `nhat_ky_hoat_dong(ngay_tao, doi_tuong)`
