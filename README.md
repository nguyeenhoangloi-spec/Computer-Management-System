# Hệ thống Quản lý Tài sản Bệnh viện — QLTSBV

Nền tảng quản trị tài sản và hạ tầng CNTT bệnh viện theo định hướng **Enterprise Modular Monolith + Monorepo**, tập trung giai đoạn đầu quản lý >300 máy tính và sẵn sàng mở rộng lên >5.000 tài sản đa cơ sở, đa khoa phòng.

## Kiến trúc & Công nghệ

- **Frontend (`apps/qltsbv-web`)**: Next.js 16 App Router, TypeScript Strict, Tailwind CSS v4, Radix UI (`shadcn/ui` pattern), Lucide React, TanStack Query, TanStack Table, React Hook Form + Zod, Recharts, Zustand, next-intl (`vi`), Light/Dark Mode.
- **Backend (`apps/qltsbv-api`)**: NestJS 12, TypeScript Strict, Prisma ORM, PostgreSQL 16 (46 bảng chuẩn hóa), Argon2id (`node:crypto`), JWT HttpOnly Cookie + Refresh Token Rotation, CSRF Double-Submit, MFA/TOTP, RBAC Deny-by-Default + Phạm vi khoa phòng, Structured Logging (`nestjs-pino`), Swagger/OpenAPI, Rate Limiting, Health Check.
- **Shared Packages**: `@qltsbv/types`, `@qltsbv/validation`, `@qltsbv/ui`, `@qltsbv/config`.
- **Infrastructure**: Docker Compose (`qltsbv-network`), Nginx TLS reverse proxy, script sao lưu mã hóa & khôi phục PostgreSQL.

## Trạng thái Triển khai

- **Đã hoàn thành (Giai đoạn 1)**:
  - Design System & 2 màn hình mẫu trên Figma (`FvBhkNDMHaqSKzpQIyWOwb`) đồng bộ sang `packages/ui/src/tokens.css`.
  - Cơ sở dữ liệu PostgreSQL 46 bảng (`prisma/schema.prisma`), Migration SQL khởi tạo và Seed Script (20 khoa phòng, 350 máy tính giả lập, 9 vai trò, 22 quyền).
  - Backend API `/api/v1`: `health`, `xac-thuc` (Login, Lockout, Refresh Rotation, MFA/TOTP, Phiên đăng nhập), `nguoi-dung`, `vai-tro`, `phan-quyen`, `khoa-phong`, `vi-tri`, `tai-san`, `may-tinh` (CRUD, đa ổ cứng/card mạng/ngoại vi, server-side pagination/filter/sort, Optimistic Locking, Bulk Update, Import Excel 11 bước, Export Excel/CSV chống Formula Injection), `tong-quan`, `nhat-ky`, `cau-hinh`.
  - Frontend Web: Đăng nhập + MFA, Application Shell (Sidebar lọc theo quyền + Header + `Ctrl+K`), Dashboard Điều hành, Danh sách Máy tính Data Table nâng cao + In tem QR, Wizard Nhập Excel, Hồ sơ Chi tiết Máy tính, Cây/Bảng Khoa phòng & Vị trí, Quản trị Người dùng / Vai trò / Ma trận Phân quyền / Nhật ký / Cấu hình / Hồ sơ cá nhân.
- **Lộ trình tiếp theo (Giai đoạn 2–4)**:
  - Giai đoạn 2: Quy trình phê duyệt Bàn giao / Điều chuyển / Thu hồi / Thanh lý, Bảo trì định kỳ, Sửa chữa & Helpdesk SLA, Đợt kiểm kê QR, Báo cáo tổng hợp.
  - Giai đoạn 3: Windows Inventory Agent, Heartbeat giám sát, Quản lý Phần mềm & Bản quyền mã hóa.
  - Giai đoạn 4: Mở rộng Máy in, Máy chủ, Thiết bị mạng, Camera, UPS, Thiết bị y tế và tích hợp SSO/LDAP/HIS bệnh viện.

## Chạy nhanh (Môi trường phát triển)

Xem chi tiết tại [docs/07-install-windows.md](docs/07-install-windows.md) và [docs/08-deploy-linux-lan.md](docs/08-deploy-linux-lan.md).
