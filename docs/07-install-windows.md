# Hướng dẫn Cài đặt & Chạy Phát triển trên Windows

## 1. Yêu cầu tiên quyết

- **Node.js**: v20 LTS trở lên (đã kiểm chứng trên v26.13.0) và npm v10+.
- **PostgreSQL**: v16+ chạy cục bộ (mặc định cổng `5432`) hoặc qua Docker Desktop.
- **Redis** *(tùy chọn cho dev, khuyến nghị cho staging/production)*: v7+.

> **Lưu ý PowerShell ExecutionPolicy**: Nếu Windows chặn `npm.ps1`, chạy các lệnh bằng `npm.cmd` và `npx.cmd` hoặc qua Command Prompt (`cmd`).

## 2. Các bước cài đặt

1. **Sao chép cấu hình môi trường**:
   ```cmd
   copy .env.example .env
   copy .env.example apps\qltsbv-api\.env
   ```
   Cập nhật `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `APP_ENCRYPTION_KEY` (64 hex chars), và `SEED_DEFAULT_PASSWORD` (tối thiểu 12 ký tự đủ mạnh).

2. **Cài đặt dependencies toàn Monorepo**:
   ```cmd
   npm.cmd install
   ```

3. **Tạo dữ liệu cấu trúc DB & Seed dữ liệu mẫu phát triển (350 máy tính, 20 khoa phòng)**:
   ```cmd
   npm.cmd run build --workspace=@qltsbv/types --workspace=@qltsbv/validation
   npm.cmd run prisma:generate
   npm.cmd run prisma:migrate
   npm.cmd run prisma:seed
   ```

4. **Khởi chạy phát triển**:
   - Terminal 1 (Backend API cổng `4000`): `npm.cmd run dev:api`
   - Terminal 2 (Frontend Web cổng `3000`): `npm.cmd run dev:web`

5. **Truy cập**:
   - Giao diện web: `http://localhost:3000/dang-nhap`
   - Swagger API Docs (dev): `http://localhost:4000/api/docs`
   - Health check API: `http://localhost:4000/api/v1/health`
