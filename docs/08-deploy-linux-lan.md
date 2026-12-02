# Hướng dẫn Triển khai Linux & Mạng Nội bộ Bệnh viện (Docker + Nginx TLS)

## 1. Nguyên tắc Hạ tầng Bệnh viện

- **Không mở PostgreSQL (5432) và Redis (6379) ra Internet hoặc LAN công cộng**: Chỉ giao tiếp trong bridge network nội bộ `qltsbv-network`.
- Chỉ công bố cổng `80` (tự chuyển hướng HTTPS) và `443` qua Nginx Reverse Proxy với chứng chỉ TLS nội bộ (CA nội bộ bệnh viện hoặc SSL chuẩn).
- Không lưu thông tin bệnh nhân, hồ sơ bệnh án vào hệ thống QLTSBV.

## 2. Các bước triển khai trên Ubuntu/RHEL Server

1. Cài đặt Docker Engine & Docker Compose plugin.
2. Tạo thư mục chứng chỉ `infrastructure/nginx/certs/` chứa `qltsbv.crt` và `qltsbv.key` (quyền `600`).
3. Tạo tệp `.env` từ `.env.example`:
   - Đặt `NODE_ENV=production`
   - Đặt `ENABLE_SWAGGER=false`
   - Đặt `COOKIE_SECURE=true`
   - Đặt `CORS_ORIGINS=https://qltsbv.benhvien.local`
   - Sinh khóa bí mật mới bằng `openssl rand -hex 32`.
4. Khởi chạy stack:
   ```bash
   docker compose up -d --build
   ```
5. Chạy Migration (tuyệt đối KHÔNG chạy seed ở Production):
   ```bash
   docker compose exec qltsbv-api npx prisma migrate deploy
   ```
6. Kiểm tra sức khỏe dịch vụ:
   ```bash
   curl -k https://localhost/api/v1/health
   ```
