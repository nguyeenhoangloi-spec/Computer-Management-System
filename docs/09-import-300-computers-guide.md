# Hướng dẫn Nhập Dữ liệu >300 Máy tính từ Excel

Quy trình 11 bước an toàn đảm bảo không ghi đè dữ liệu cũ khi chưa được kiểm tra và xác nhận:

1. Truy cập menu **Quản lý tài sản → Máy tính → Nhập Excel** (`/may-tinh/nhap-excel`).
2. Nhấn **Tải file mẫu (.xlsx)** (`GET /api/v1/may-tinh/nhap-excel/mau`).
3. Điền thông tin vào các cột chuẩn trong sheet `MayTinh`:
   - Bắt buộc: `maTaiSan`, `maMayTinh`, `tenMay`, `hostname`, `maKhoaPhong`, `loaiMay`, `trangThai`.
   - Khuyến nghị: `serialNumber`, `hangSanXuat`, `model`, `cpu`, `ramGb`, `loaiOCung`, `dungLuongOCungGb`, `heDieuHanh`, `diaChiIp`, `diaChiMac`, `nguoiSuDung`, `hanBaoHanh` (`YYYY-MM-DD`).
4. Tải tệp `.xlsx` lên hệ thống (giới hạn kích thước ≤ 10MB, tối đa 2.000 dòng/lần).
5. Hệ thống tự động phân tích cấu trúc sheet và cột.
6. Kiểm tra định dạng IPv4/IPv6, MAC (`AA:BB:CC:DD:EE:FF`), ngày tháng và số nguyên.
7. Kiểm tra trường bắt buộc và sự tồn tại của `maKhoaPhong` (thuộc phạm vi người dùng được phép).
8. Đối chiếu trùng `maTaiSan`, `maMayTinh`, `serialNumber` trong file và với PostgreSQL.
9. Hiển thị bảng **Xem trước dữ liệu** đánh dấu màu rõ ràng dòng Hợp lệ, dòng Cảnh báo trùng, dòng Lỗi.
10. Người dùng tự quyết định **Bỏ qua dòng trùng** (mặc định an toàn) hoặc chọn **Xác nhận ghi đè bản ghi trùng**, sau đó bấm **Xác nhận Import**.
11. Hệ thống chạy Transaction theo lô và hiển thị báo cáo số dòng tạo mới, cập nhật, bỏ qua và danh sách lỗi chi tiết (đồng thời ghi `nhat_ky_hoat_dong`).
