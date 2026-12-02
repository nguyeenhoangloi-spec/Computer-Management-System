# Design System — QLTSBV (Chuẩn macOS 27 Liquid Glass + Đồng bộ Figma)

## 1. Nguồn thiết kế & Trạng thái đồng bộ Figma

- **Tệp Figma chính**: `FvBhkNDMHaqSKzpQIyWOwb` (`https://www.figma.com/design/FvBhkNDMHaqSKzpQIyWOwb/Untitled`)
- **Đã tạo trực tiếp trên Figma trước khi chạm giới hạn Figma MCP Starter**:
  - **Variable Collections**: `Primitives` (`VariableCollectionId:4:2`), `Color Light` (`VariableCollectionId:4:3`), `Color Dark` (`VariableCollectionId:4:4`), `Spacing & Radius` (`VariableCollectionId:4:5`).
  - **Text Styles & Effect Styles**: 9 kiểu chữ (`Be Vietnam Pro` & `JetBrains Mono`) và 2 kiểu đổ bóng (`Elevation/Subtle`, `Elevation/Popover`).
  - **Trang `01 · Design System & Components` (`0:1`)**: Foundations Board (`5:2`), 8 SVG Lucide icon components (`5:104..5:134`) và 5 Component Sets (`Button` `5:150`, `StatusBadge` `5:169`, `InputField` `5:176`, `SidebarNavItem` `5:189`, `KpiCell` `5:190`).
  - **Trang `02 · Screens — Desktop 1440` (`7:8`)**: Màn hình `01 · Đăng nhập` (`7:9`) và `02 · Bảng điều khiển (Dashboard)` (`7:47`).
- **Mở rộng chuẩn macOS 27 (đã triển khai hoàn chỉnh trong mã nguồn, chờ đồng bộ ngược lên Figma)**:
  - Đã nâng cấp trọn vẹn `packages/ui/src/tokens.css`, `apps/qltsbv-web/src/app/globals.css`, Logo/Icon (`qltsbv-icons.tsx`), UI Primitives và các màn hình `qltsbv-web` theo **Apple HIG — macOS 27 Liquid Glass** (tinh chỉnh tương phản WCAG 2.2 AA).
  - Việc đẩy lại biến Glass Layer, Motion Tokens, Logo & Icon mới lên Figma via MCP đang **`BLOCKED`** do tài khoản Figma ở gói Starter (`mcp_rate_limit_paywall`). Khi hạn mức được khôi phục, có thể đồng bộ 1:1 theo các mục bên dưới.

## 2. Logo & Bộ Icon Chuẩn macOS 27

- **App Logo mới tạo**:
  - Tệp PNG độ phân giải cao (`512×512`): `apps/qltsbv-web/public/brand/qltsbv-app-icon.png` (phong cách Apple macOS 27 Icon Composer: nền chuyển sắc xanh ngọc y tế `#09563A` → `#0E6B45` → `#1FA36A`, khiên thủy tinh lỏng 3D trong suốt với viền sáng specular lồng ghép màn hình máy tính, đường mạch và dấu thập y tế trắng ngà).
  - Favicon đồng bộ vector: `apps/qltsbv-web/src/app/icon.svg`.
  - Component chuẩn: `<LogoQltsbv size="sm | md | lg" />` và `<MacIconTile tone="..." size="..." />` trong `apps/qltsbv-web/src/components/icons/qltsbv-icons.tsx`.
- **Bộ 57 Icon SVG macOS 27 Hierarchical Glass (`qltsbv-icons.tsx`)**:
  - Thay thế toàn bộ 23 tệp đang nhập icon mặc định từ `lucide-react` sang bộ icon SVG vẽ mới theo quy chuẩn lưới `24×24`, nét tròn `strokeWidth={1.7}`, gồm 2 tầng độ sâu (**lớp kính bán trong suốt `fillOpacity: 0.14–0.22`** kết hợp đường nét sắc nét).
  - Nút chuyển độ trong suốt kính trên Toolbar dùng biểu tượng 2 lớp kính chồng đặc trưng (`Contrast`).

## 3. Vật liệu Kính lỏng, Progressive Blur & Chuyển động Vật lý

1. **Navigation Layer Rule + Top Progressive Blur**:
   - **Lớp Kính lỏng (`backdrop-filter: blur(28px) saturate(185%)`)** chỉ áp dụng cho lớp điều hướng & nổi: Floating Sidebar (`.mac-glass-sidebar`), Floating Toolbar (`.mac-glass-toolbar`), Dialog / Popover / Dropdown (`.mac-glass-surface`) và khung cửa sổ Đăng nhập / Khôi phục truy cập.
   - **Top Progressive Scroll Blur (`.mac-top-progressive-blur`)**: dải 4 tầng `backdrop-filter` mask mờ dần (`2px → 6px → 14px → 22px`) nằm ngay dưới Toolbar nổi, tự ẩn ở chế độ `data-glass="tinted"` hoặc `prefers-reduced-transparency: reduce`.
   - **Lớp Nội dung (Content Layer)**: bảng dữ liệu, biểu đồ Recharts và biểu mẫu giữ nền đặc `--bg-surface`.
2. **Hình học đồng tâm macOS 27 (`tokens.css`)**:
   - `--radius-4`: `8px`, `--radius-6`: `12px`, `--radius-8`: `16px`, `--radius-12`: `20px`, `--radius-toolbar`: `20px`, `--radius-window`: `26px`, `--radius-sheet`: `28px`, `--radius-pill`: `9999px`.
3. **Motion Physics Tokens (`tokens.css` & `globals.css`)**:
   - Đường cong: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
   - Chỉ animate `transform` & `opacity` trên GPU: modal (`.mac-dialog-content` `240ms`), popover neo theo `--radix-dropdown-menu-content-transform-origin` (`170ms`), mobile drawer (`240ms`), phản hồi nhấn nút cục bộ `.mac-btn-glass-press` (`130ms`, `scale(0.97)` + đốm sáng specular theo tọa độ con trỏ `--press-x`/`--press-y`).
   - Spotlight Command Palette (`Ctrl+K` / `⌘K`) mở/đóng tức thì (`khongHieuUng`) tuân thủ nguyên tắc thao tác phím tần suất cao.
   - Tôn trọng đầy đủ `@media (prefers-reduced-motion: reduce)` và `@media (prefers-reduced-transparency: reduce)`.

## 4. Hạn chế chữ, dùng đúng lúc đúng thời điểm & Contrast WCAG 2.2 AA

- Tiêu đề trang súc tích (`Tổng quan`, `Máy tính`, `Tất cả tài sản`, `Khoa phòng`, `Vị trí`, `Người dùng`, `Vai trò`, `Phân quyền`, `Nhật ký`, `Cấu hình`, `Đăng nhập`), chỉ hiển thị ô MFA, cảnh báo kỹ thuật hay lỗi ngay tại thời điểm ngữ cảnh phát sinh.
- Toàn bộ bề mặt nút chính (`--primary-solid: #0E6B45`) và nút hủy (`--error-solid: #DC2626` Light / `#B91C1C` Dark) dùng chữ `#FFFFFF` đạt tỷ lệ tương phản `>= 4.83:1` (từ `6.47:1` đến `6.55:1` ở Dark Mode).
