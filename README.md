# Hệ thống Quản lý Tài sản Bệnh viện (QLTSBV)

## Yêu cầu trên máy mới

- **Node.js >= 24.7.0** (khuyến nghị `v26.x`)
- **PostgreSQL 18** *(khuyến nghị cài đúng bản 18 như máy nguồn để Restore không lỗi phiên bản, cài kèm **pgAdmin 4**, cổng `5432`)*

> Windows dùng `npm.cmd` (Linux/macOS dùng `npm`).

## 1. Xuất SQL từ máy hiện tại (pgAdmin 4)

1. Mở **pgAdmin 4**, chuột phải vào DB `quan_ly_tai_san_benh_vien` → **Backup...**
2. Đặt tên file (VD: `qltsbv.backup`), chọn **Format: Custom** *(hoặc **Plain** nếu muốn file `.sql`)*.
3. Ở tab **Data Options → Do not save**, bật **Owner** → bấm **Backup**.
4. Chép file vừa xuất cùng thư mục dự án *(bỏ qua `node_modules`, `.next`, `dist`)* sang máy mới.

## 2. Tạo DB & nạp SQL trên máy mới (pgAdmin 4)

1. Chuột phải **Databases → Create → Database...**, đặt tên `quan_ly_tai_san_benh_vien`.
2. Chuột phải vào DB vừa tạo → **Restore...** → chọn file `qltsbv.backup` → tab **Data Options → Do not save**, bật **Owner** → bấm **Restore**.
   *(Nếu xuất dạng `.sql`: mở **Query Tool** trên DB vừa tạo, mở file `.sql` và bấm **Execute**.)*

## 3. Cấu hình `.env` trên máy mới

Tạo 2 tệp cấu hình giống nhau từ mẫu:

```powershell
Copy-Item .env.example .env
Copy-Item .env.example apps\qltsbv-api\.env
```

Sinh 3 khóa bí mật:

```powershell
node -e "const c=require('node:crypto'); console.log('JWT_ACCESS_SECRET='+c.randomBytes(32).toString('hex')); console.log('JWT_REFRESH_SECRET='+c.randomBytes(32).toString('hex')); console.log('APP_ENCRYPTION_KEY='+c.randomBytes(32).toString('hex'));"
```

Mở cả `.env` và `apps\qltsbv-api\.env`, sửa:
- `DATABASE_URL` *(thay `MAT_KHAU_POSTGRES` bằng mật khẩu đặt lúc cài PostgreSQL trên máy mới)*:
  ```env
  DATABASE_URL=postgresql://postgres:MAT_KHAU_POSTGRES@localhost:5432/quan_ly_tai_san_benh_vien?schema=public&connection_limit=20
  ```
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `APP_ENCRYPTION_KEY`: dán 3 dòng vừa sinh.
  *(Nếu muốn giữ nguyên cấu hình **Zabbix / Gmail SMTP / MFA** đã lưu trong DB cũ, dùng đúng `APP_ENCRYPTION_KEY` của máy nguồn.)*

## 4. Cài đặt & khởi chạy

Chạy tại thư mục gốc dự án *(không chạy `prisma:seed` vì dữ liệu đã được Restore ở bước 2)*:

```powershell
npm.cmd install
npm.cmd run build --workspace=@qltsbv/types --workspace=@qltsbv/validation
npm.cmd run prisma:generate
```

Khởi chạy cả Backend (cổng `4000`) và Frontend (cổng `3000`) chỉ bằng **1 lệnh**:

```powershell
npm.cmd run dev
```

*(Nếu muốn gõ `npm run dev` trực tiếp trên PowerShell mà không cần `.cmd`, mở PowerShell chạy 1 lần: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.)*

- Truy cập: `http://localhost:3000/dang-nhap`
- Đăng nhập bằng **tài khoản và mật khẩu đang dùng trên máy hiện tại**.
- Nhấn `Ctrl + C` trong terminal để dừng cả Backend và Frontend cùng lúc.

## 5. Cấu hình Gmail để gửi thông báo nhắc hạn

### Lấy Mật khẩu ứng dụng (16 ký tự) trên Google

1. Đăng nhập tài khoản Gmail dùng để gửi thư tại `https://myaccount.google.com/security`.
2. Bật **Xác minh 2 bước (2-Step Verification)** *(bắt buộc Google mới cho tạo Mật khẩu ứng dụng)*.
3. Mở `https://myaccount.google.com/apppasswords` *(hoặc gõ **Mật khẩu ứng dụng** / **App passwords** vào ô tìm kiếm của Tài khoản Google)*.
4. Đặt tên (VD: `QLTSBV`) → bấm **Tạo (Create)** → sao chép chuỗi **16 ký tự** hiện ra.

### Nhập vào hệ thống & gửi thử

1. Trên web QLTSBV, mở **Cấu hình hệ thống → Nhắc hạn & Gmail SMTP → Gmail SMTP**.
2. Điền **Email gửi** *(địa chỉ Gmail vừa tạo mã)*, **Tên hiển thị**, và dán chuỗi 16 ký tự vào ô **Mật khẩu ứng dụng** *(không dùng mật khẩu đăng nhập Gmail thường; giữ nguyên máy chủ mặc định `smtp.gmail.com`, cổng `465`, bật TLS)*.
3. Bấm **Lưu kết nối**, sau đó nhập email bất kỳ ở mục **Gửi thử** → bấm **Gửi thử** để xác nhận gửi thành công.
