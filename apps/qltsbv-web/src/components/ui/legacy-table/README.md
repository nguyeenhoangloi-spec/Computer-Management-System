# Legacy DataTable Package (`mac-table-full`)

Thư mục này đóng gói nguyên bản hệ thống bảng dữ liệu cũ (phong cách macOS Finder xen kẽ 2 màu dòng, không kẻ ô) trước khi hệ thống chuyển sang bảng tính chuẩn **NocoDB** (`NocoDataGrid` + `DataTable` chuẩn NocoDB).

## Thành phần đóng gói
- `legacy-data-table.tsx`: toàn bộ component bảng cũ (`LegacyDataTable*` cùng alias `DataTable*` tương thích 1:1).
- `legacy-data-table.css`: bản lưu độc lập của bộ CSS `.mac-table-full`.
- `index.ts`: điểm xuất tập trung.

## Cách lấy lại dùng khi cần
1. **Dùng lại cho một trang/panel cụ thể:** đổi đường dẫn import:
   ```ts
   // Từ:
   import { DataTable, DataTableCard, ... } from '@/components/ui/data-table';
   // Sang:
   import { DataTable, DataTableCard, ... } from '@/components/ui/legacy-table';
   ```
2. **Nếu `.mac-table-full` sau này không còn trong `globals.css`:** thêm `import '@/components/ui/legacy-table/legacy-data-table.css';` vào layout hoặc file sử dụng.
