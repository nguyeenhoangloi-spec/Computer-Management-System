# Tài liệu API RESTful — QLTSBV (`/api/v1`)

## 1. Quy ước Chung

- **Tiền tố toàn cục**: `/api/v1`
- **Swagger / OpenAPI UI**: `/api/docs` (bật khi `ENABLE_SWAGGER=true` trong môi trường phát triển/staging, tắt trên Production).
- **Xác thực & Phiên**:
  - Access Token (`qltsbv_at`, JWT 15 phút) và Refresh Token (`qltsbv_rt`, 7 ngày) lưu trong **HttpOnly, SameSite, Secure Cookie** (không trả về để lưu `localStorage`).
  - Bảo vệ CSRF bằng Double-Submit Cookie (`qltsbv_csrf` đối chiếu header `X-CSRF-Token` trên mọi phương thức ghi `POST/PATCH/PUT/DELETE`).
- **Định dạng phản hồi chuẩn**:
  - Thành công: `{ "thanhCong": true, "duLieu": ..., "requestId": "..." }`
  - Lỗi: `{ "thanhCong": false, "maLoi": "...", "thongDiep": "...", "requestId": "..." }`
- **Kiểm soát xung đột đồng thời**: Cập nhật máy tính bắt buộc gửi kèm `phienBan`; nếu bản ghi đã thay đổi trên DB, API trả `409 Conflict`.

## 2. Danh sách Nhóm Endpoint Giai đoạn 1

| Nhóm | Endpoint chính | Quyền yêu cầu |
|---|---|---|
| `/api/v1/health` | `GET /` | Công khai (Kiểm tra API & PostgreSQL) |
| `/api/v1/xac-thuc` | `POST /dang-nhap`, `POST /lam-moi`, `POST /dang-xuat`, `GET /toi`, `POST /doi-mat-khau`, `POST /mfa/thiet-lap`, `POST /mfa/xac-nhan`, `POST /mfa/tat`, `GET /phien-dang-nhap`, `DELETE /phien-dang-nhap/:id` | Public (login/refresh) / Authenticated |
| `/api/v1/tong-quan` | `GET /dashboard` | `tong_quan.xem` + Phạm vi khoa phòng |
| `/api/v1/may-tinh` | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /cap-nhat-hang-loat`, `GET /nhap-excel/mau`, `POST /nhap-excel/kiem-tra`, `POST /nhap-excel/thuc-hien`, `GET /xuat` | `may_tinh.xem`, `tai_san.them`, `may_tinh.cap_nhat`, `tai_san.nhap_du_lieu`, `tai_san.xuat_du_lieu` |
| `/api/v1/tai-san` | `GET /`, `GET /nhom`, `POST /nhom`, `PATCH /:id/trang-thai`, `POST /:id/luu-tru` | `tai_san.xem`, `tai_san.sua`, `tai_san.luu_tru` |
| `/api/v1/khoa-phong` | `GET /`, `GET /cay-to-chuc`, `POST /`, `PATCH /:id`, `DELETE /:id` | `khoa_phong.xem`, `khoa_phong.quan_ly` |
| `/api/v1/vi-tri` | `GET /`, `POST /` | `khoa_phong.xem`, `khoa_phong.quan_ly` |
| `/api/v1/nguoi-dung` | `GET /`, `POST /`, `PATCH /:id` | `nguoi_dung.quan_ly` |
| `/api/v1/vai-tro` & `/api/v1/phan-quyen` | `GET /vai-tro`, `POST /vai-tro`, `PUT /vai-tro/:id/quyen`, `GET /phan-quyen` | `vai_tro.quan_ly` |
| `/api/v1/nhat-ky` | `GET /` (Chỉ đọc — Append-only) | `nhat_ky.xem` |
| `/api/v1/cau-hinh` | `GET /`, `PATCH /:khoa` | `cau_hinh.quan_ly` |
