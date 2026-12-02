# Kiến trúc Hệ thống — Quản lý Tài sản Bệnh viện (QLTSBV)

## 1. Tổng quan Kiến trúc

**Quan Ly Tai San Benh Vien (QLTSBV)** được thiết kế theo mô hình **Modular Monolith kết hợp Monorepo**, cho phép phát triển nhanh, kiểm soát chặt chẽ tính toàn vẹn giao dịch (ACID) trong cùng cơ sở dữ liệu PostgreSQL, đồng thời tách biệt ranh giới module để sẵn sàng tách microservice khi bệnh viện mở rộng sang nhiều cơ sở và hơn 5.000 tài sản.

```mermaid
flowchart TB
  User["Trình duyệt người dùng / Máy quét QR / Nhân viên CNTT"]
  Nginx["Nginx Reverse Proxy\nTLS 1.2/1.3 · CSP · HSTS · Rate Limit"]
  Web["qltsbv-web\nNext.js App Router · Tailwind · TanStack · Recharts"]
  Api["qltsbv-api\nNestJS Modular Monolith · /api/v1"]
  Sec["Pipeline Bảo mật\nJWT HttpOnly · CSRF · RBAC · Scope Khoa phòng · AuditLog"]
  Pg[("PostgreSQL 16\nquan_ly_tai_san_benh_vien\n(46 bảng chuẩn hóa, chỉ nội bộ)")]
  Redis[("Redis 7\nCache / Session / Job Queue")]

  User -->|HTTPS 443| Nginx
  Nginx -->|"/"| Web
  Nginx -->|"/api/v1/*"| Api
  Web -->|REST + HttpOnly Cookie + X-CSRF-Token| Api
  Api --> Sec
  Sec --> Pg
  Api --> Redis
```

## 2. Cấu trúc Monorepo

- `apps/qltsbv-web`: Ứng dụng Frontend Next.js App Router (TypeScript Strict), đồng bộ Design Tokens từ Figma (`FvBhkNDMHaqSKzpQIyWOwb`), hỗ trợ Light/Dark Mode, tiếng Việt (`next-intl`, locale `vi-VN`, múi giờ `Asia/Ho_Chi_Minh`).
- `apps/qltsbv-api`: Backend NestJS RESTful API (`/api/v1`), tách lớp rõ ràng: `Controller` → `Service` → `Repository (Prisma)` + `DTO / Zod Validation`.
- `packages/types`: Hợp đồng API, enum trạng thái, mã quyền (`MA_QUYEN`), mã vai trò (`MA_VAI_TRO`) dùng chung giữa Frontend và Backend.
- `packages/validation`: Hàm chuẩn hóa (`maTaiSan`, `serialNumber`, `IP`, `MAC`), phòng chống CSV/Excel Formula Injection và toàn bộ Zod schemas dùng chung.
- `packages/ui`: Nguồn chân lý CSS Custom Properties (`tokens.css`) đồng bộ 1:1 với Figma Variables.
- `packages/config`: Cấu hình TypeScript chuẩn cho Library, NestJS và Next.js.

## 3. Phân tách Module Backend (Giai đoạn 1 vs Mở rộng)

| Nhóm Module | Trạng thái | Vai trò |
|---|---|---|
| `xac-thuc` | Hoàn thành GĐ 1 | Đăng nhập Argon2id, HttpOnly Cookie JWT + Refresh Rotation, CSRF, MFA/TOTP, khóa tài khoản chống brute-force, quản lý phiên & đăng xuất từ xa, cổng tích hợp AD/LDAP/SSO |
| `nguoi-dung`, `vai-tro`, `phan-quyen` | Hoàn thành GĐ 1 | Quản trị tài khoản nội bộ (không đăng ký công khai), ma trận RBAC động, phạm vi dữ liệu theo khoa phòng |
| `khoa-phong`, `vi-tri` | Hoàn thành GĐ 1 | Phân cấp Cơ sở → Tòa nhà → Tầng → Khoa phòng → Phòng → Vị trí, chặn xóa khoa phòng đang gắn tài sản |
| `tai-san`, `may-tinh` | Hoàn thành GĐ 1 | Quản trị >300 máy tính, đa ổ cứng/card mạng/ngoại vi, server-side pagination/sort/filter, Optimistic Locking (`phien_ban`), Import Excel 11 bước, Export Excel/CSV an toàn |
| `tong-quan` | Hoàn thành GĐ 1 | KPI điều hành & biểu đồ truy vấn tổng hợp trực tiếp từ PostgreSQL |
| `nhat-ky`, `cau-hinh-he-thong`, `health` | Hoàn thành GĐ 1 | Audit Log append-only (lọc bí mật), tham số cảnh báo hệ thống, health check DB |
| `ban-giao`, `dieu-chuyen`, `bao-tri`, `sua-chua`, `ho-tro-ky-thuat`, `kiem-ke`, `bao-cao` | Lộ trình GĐ 2 (Đã thiết kế bảng DB) | Vòng đời phê duyệt bàn giao/điều chuyển/thu hồi/thanh lý, helpdesk SLA, đợt kiểm kê QR |
| `giam-sat`, `phan-mem`, `ban-quyen` | Lộ trình GĐ 3 (Đã thiết kế bảng DB) | Windows Inventory Agent, Heartbeat, danh mục phần mềm & mã hóa License Key |
