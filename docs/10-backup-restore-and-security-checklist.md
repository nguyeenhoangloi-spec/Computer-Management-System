# Hướng dẫn Sao lưu, Khôi phục & Checklist Bảo mật Production (OWASP ASVS)

## 1. Quy trình Sao lưu & Khôi phục PostgreSQL

### Sao lưu mã hóa (Linux/Docker)
```bash
export BACKUP_PASSPHRASE="passphrase-manh-luu-ngoai-may-chu"
./infrastructure/backup/backup-postgres.sh
```
Tạo ra tệp `.dump.enc` (AES-256-CBC + PBKDF2 100.000 vòng) kèm tệp `.sha256` để kiểm tra toàn vẹn.

### Khôi phục dữ liệu
```bash
export BACKUP_PASSPHRASE="passphrase-manh-luu-ngoai-may-chu"
./infrastructure/backup/restore-postgres.sh /backups/output/quan_ly_tai_san_benh_vien_YYYYMMDDTHHMMSSZ.dump.enc
```
Khôi phục trong `--single-transaction` và tự kiểm tra checksum `.sha256` trước khi nạp.

### Diễn tập khôi phục định kỳ
Khuyến nghị kiểm thử khôi phục tối thiểu 1 lần/tháng trên máy chủ dự phòng để xác nhận RPO/RTO thực tế.

---

## 2. Checklist Bảo mật Production (Trước khi Go-Live)

- [ ] **Định danh & Xác thực**: Đặt `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `APP_ENCRYPTION_KEY` mới ngẫu nhiên ≥ 32 bytes; bật bắt buộc MFA/TOTP cho các vai trò Quản trị hệ thống, Trưởng phòng CNTT, Quản trị CNTT.
- [ ] **Cookie & Transport**: Đặt `COOKIE_SECURE=true`, chạy toàn bộ qua HTTPS TLS 1.2/1.3 tại Nginx, kiểm tra tiêu đề `HSTS`, `CSP`, `X-Frame-Options: DENY`.
- [ ] **Phân quyền & Dữ liệu**: Kiểm tra lại ma trận quyền; tắt `ENABLE_SWAGGER=false`; xác nhận KHÔNG chạy `prisma:seed` trong môi trường Production; đổi toàn bộ mật khẩu tài khoản khởi tạo.
- [ ] **Cơ sở dữ liệu & Hạ tầng**: Kiểm tra port `5432` và `6379` KHÔNG mở ra ngoài host/LAN; cấu hình lịch sao lưu tự động hàng ngày ra lưu trữ ngoại vi được mã hóa.
- [ ] **Log & Bí mật**: Kiểm tra log Pino không ghi cookie, token, mật khẩu hoặc license key; xác nhận không có tệp `.env` thật trong kho lưu trữ.
- [ ] **Kiểm thử tải & Nghiệm thu**: Thực hiện Load Test thực tế trên hạ tầng bệnh viện trước khi bàn giao vận hành chính thức.
