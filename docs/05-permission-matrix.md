# Ma trận Phân quyền RBAC & Phạm vi Khoa phòng — QLTSBV

Áp dụng nguyên tắc **Deny by Default** và **Least Privilege**. Mọi kiểm tra được thực thi bắt buộc tại Backend API (`PermissionsGuard` + `KhoaPhongScopeHelper`).

## 1. Phạm vi Dữ liệu (`pham_vi_du_lieu`)

- `TOAN_BENH_VIEN`: Truy cập tài sản thuộc mọi cơ sở, khoa phòng.
- `THEO_CO_SO`: Chỉ truy cập tài sản thuộc cơ sở được gán trong `pham_vi_khoa_phong`.
- `THEO_KHOA_PHONG`: Chỉ truy cập tài sản thuộc các khoa phòng được cấp phép; mọi yêu cầu truy cập tài sản khoa khác trả về `403 Forbidden`.

## 2. Ma trận 9 Vai trò × 22 Quyền Nghiệp vụ

| Mã quyền | QT Hệ thống | TP CNTT | QT CNTT | KTV | NV QLTS | Trưởng Khoa | NV Kiểm kê | Kiểm toán | Chỉ xem |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Phạm vi mặc định | Toàn BV | Toàn BV | Toàn BV | Toàn BV | Toàn BV | Khoa mình | Toàn BV | Toàn BV | Khoa mình |
| `tong_quan.xem` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `tai_san.xem` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `tai_san.them` | ✓ | ✓ | ✓ | — | ✓ | — | — | — | — |
| `tai_san.sua` | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `tai_san.luu_tru` | ✓ | ✓ | ✓ | — | — | — | — | — | — |
| `tai_san.ban_giao` | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `tai_san.dieu_chuyen` | ✓ | ✓ | ✓ | — | ✓ | — | — | — | — |
| `tai_san.thanh_ly` | ✓ | ✓ | — | — | ✓ | — | — | — | — |
| `tai_san.nhap_du_lieu` | ✓ | ✓ | ✓ | — | ✓ | — | — | — | — |
| `tai_san.xuat_du_lieu` | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | ✓ | — |
| `may_tinh.xem` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `may_tinh.cap_nhat` | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `khoa_phong.xem` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `khoa_phong.quan_ly` | ✓ | ✓ | ✓ | — | — | — | — | — | — |
| `bao_tri.quan_ly` | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |
| `sua_chua.phan_cong` | ✓ | ✓ | ✓ | — | — | — | — | — | — |
| `kiem_ke.quan_ly` | ✓ | ✓ | — | — | ✓ | — | ✓ | — | — |
| `bao_cao.xuat` | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | ✓ | — |
| `nguoi_dung.quan_ly` | ✓ | — | — | — | — | — | — | — | — |
| `vai_tro.quan_ly` | ✓ | — | — | — | — | — | — | — | — |
| `nhat_ky.xem` | ✓ | ✓ | — | — | — | — | — | ✓ | — |
| `cau_hinh.quan_ly` | ✓ | ✓ | — | — | — | — | — | — | — |
