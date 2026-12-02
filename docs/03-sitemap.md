# Sitemap Hệ thống — QLTSBV

Tất cả đường dẫn URL sử dụng tiếng Việt không dấu theo quy ước `kebab-case`. Menu điều hướng tự động ẩn các chức năng mà người dùng không có quyền và không hiển thị các route chưa triển khai.

| Nhóm | Route | Mô tả chức năng | Trạng thái |
|---|---|---|---|
| Xác thực | `/dang-nhap` | Đăng nhập nội bộ, xử lý lockout & xác thực MFA/TOTP | Giai đoạn 1 |
| Xác thực | `/quen-mat-khau` | Hướng dẫn & quy trình khôi phục truy cập qua Quản trị CNTT | Giai đoạn 1 |
| Hồ sơ | `/ho-so` | Hồ sơ cá nhân, đổi mật khẩu, cài đặt MFA/TOTP, quản lý & thu hồi phiên đăng nhập từ xa | Giai đoạn 1 |
| Tổng quan | `/tong-quan` | Dashboard điều hành dữ liệu thực PostgreSQL, bộ lọc đa chiều, KPI click-to-filter | Giai đoạn 1 |
| Quản lý tài sản | `/tai-san` | Danh sách tài sản chung toàn hệ thống | Giai đoạn 1 |
| Quản lý tài sản | `/may-tinh` | Data Table máy tính nâng cao (pagination/sort/filter server-side, bulk update, export, QR) | Giai đoạn 1 |
| Quản lý tài sản | `/may-tinh/[id]` | Hồ sơ Tài sản Kỹ thuật số (header spec, thông số mono, tabs dữ liệu, timeline vòng đời) | Giai đoạn 1 |
| Quản lý tài sản | `/may-tinh/nhap-excel` | Wizard nhập hàng loạt >300 máy tính từ Excel (tải mẫu, kiểm tra trùng, xem trước, import) | Giai đoạn 1 |
| Quản lý tài sản | `/nhom-tai-san` | Danh mục nhóm tài sản (Máy tính, Máy in, Máy chủ, Thiết bị mạng...) | Giai đoạn 1 |
| Quản lý tài sản | `/vi-tri` | Danh sách phòng làm việc & vị trí đặt tài sản | Giai đoạn 1 |
| Quản trị | `/khoa-phong` | Tree View & Table View cơ cấu Bệnh viện → Cơ sở → Tòa nhà → Tầng → Khoa phòng | Giai đoạn 1 |
| Quản trị | `/quan-tri/nguoi-dung` | Quản trị người dùng, khóa/mở khóa, gán vai trò & phạm vi khoa phòng | Giai đoạn 1 |
| Quản trị | `/quan-tri/vai-tro` | Quản trị vai trò hệ thống & vai trò tùy chỉnh | Giai đoạn 1 |
| Quản trị | `/quan-tri/phan-quyen` | Ma trận phân quyền trực quan (Vai trò × 22 Quyền nghiệp vụ) | Giai đoạn 1 |
| Quản trị | `/quan-tri/nhat-ky` | Nhật ký hoạt động (chỉ đọc, xem diff trước/sau, tìm theo requestId) | Giai đoạn 1 |
| Quản trị | `/quan-tri/cau-hinh` | Cấu hình tham số cảnh báo (số ngày hết bảo hành, tiêu chí nâng cấp, heartbeat) | Giai đoạn 1 |
| Vòng đời & Vận hành | `/ban-giao`, `/dieu-chuyen`, `/thu-hoi`, `/thanh-ly`, `/bao-tri`, `/sua-chua`, `/ho-tro-ky-thuat`, `/kiem-ke`, `/quet-qr`, `/bao-cao` | Nghiệp vụ phê duyệt, bảo trì định kỳ, helpdesk SLA, kiểm kê QR & báo cáo chuyên sâu | Lộ trình GĐ 2 |
| Tự động hóa CNTT | `/giam-sat`, `/phan-mem`, `/ban-quyen` | Windows Inventory Agent, Heartbeat, quản lý phần mềm & License | Lộ trình GĐ 3 |
