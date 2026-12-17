# Thiết kế Hệ thống Icon Độc bản Chuẩn Instagram × Apple (Toàn hệ thống)

**Ngày:** 2026-12-10  
**Phạm vi:** Ứng dụng web `@qltsbv/web` (`apps/qltsbv-web`)  
**Trạng thái:** Chờ người dùng phê duyệt

---

## 1. Mục tiêu & Lý do (Intent & Why)

Hiện tại toàn bộ icon giao diện trong `qltsbv-icons.tsx` đang bọc trực tiếp bộ nét mảnh đại trà `lucide-react` (`strokeWidth=1.6`), gặp hai vấn đề lớn ảnh hưởng trực tiếp tới trải nghiệm sử dụng hằng ngày:

1. **Trùng lặp ngữ nghĩa nghiêm trọng ở nhiều nơi:**
   - `Boxes` bị dùng cho **4 khái niệm khác nhau (14 vị trí)**: *Tài sản* và *Nhóm tài sản* đứng sát nhau trên sidebar, *Mô hình 3D / Tổng thể / Xem 3D / Vị trí 3D*, cột *Nhóm* bảng Tài sản, và nền tab *Thiết bị ngoại vi*.
   - `LayoutDashboard` dùng chung cho cả *Tổng quan* (sidebar) lẫn *Thống kê* (segmented control trên `/tong-quan`).
   - `HardDrive` dùng chung cho cả *Thiết bị CNTT* (sidebar + trang `/thiet-bi-cntt`) lẫn *Ổ cứng* (hồ sơ máy tính).
   - `Settings2` và `SlidersHorizontal` quá giống nhau (đều là các thanh trượt ngang) khiến *Cấu hình* dễ lẫn với *Bộ lọc / Tùy biến cột*.
2. **Thiếu bản sắc & tín hiệu trạng thái rõ ràng kiểu Instagram:**
   - Vì hệ thống giữ sidebar và khay icon ở tông xám trung tính (không tô xanh mục sidebar), icon nét rỗng giống hệt nhau giữa trạng thái chưa chọn và đang chọn làm giảm độ nhận diện tức thì.
   - Người dùng mong muốn toàn bộ hệ thống sở hữu một bộ icon vẽ riêng có cá tính mềm mại, tinh xảo giống **Instagram × Apple** — chuyển mượt từ **Outline (nét rỗng)** sang **Solid (khối đặc khoét khoảng âm)** khi chọn, đồng thời xóa sạch mọi điểm lặp icon trên toàn hệ thống.

---

## 2. Mục tiêu cụ thể, Ngoài phạm vi & Ràng buộc

### Mục tiêu (Goals)
- **0% trùng lặp khái niệm:** Mỗi mục sidebar (12 mục), mỗi chế độ xem (Mô hình 3D, Sơ đồ tầng, Thống kê, Theo tầng, Danh sách, Sơ đồ cây, Lưới) và mỗi khái niệm nghiệp vụ đều có **1 biểu tượng riêng biệt không đụng hàng**.
- **Hệ icon vẽ tay đồng bộ 100% (Cách 1 đã chọn):** Thay toàn bộ ~75 icon bọc Lucide trong `qltsbv-icons.tsx` và bổ sung 6 icon mới (`Cube3D`, `BarChartStats`, `CategoryStack`, `ItHardware`, `Peripherals`, `ServerStack`) — tổng ~81 biểu tượng vẽ tay trên cùng 1 lưới quang học duy nhất.
- **Trạng thái Outline ↔ Solid kiểu Instagram:** Toàn bộ icon điều hướng, tab, segmented control và nút bật/tắt (toggle) hỗ trợ prop `filled?: boolean`. Khi `filled={true}`, icon chuyển sang khối đặc dùng `fill="currentColor"` và `fillRule="evenodd"` / `clipRule="evenodd"` để khoét khoảng âm trong suốt thật (tương thích hoàn hảo cả Sáng, Tối, nền kính mờ và nút xanh `#0E6B45`), kèm micro-pop nhẹ bằng GPU `transform`.
- **An toàn hợp đồng API 100%:** Giữ nguyên toàn bộ tên export hiện có từ `@/components/icons/qltsbv-icons`, không làm gãy bất kỳ trang hay component nào; giữ nguyên `LogoQltsbv`, `MacIconTile`, `IconChimNen` và bộ 46 icon khoa phòng 3D `bvdnc-*.svg` (xám chuẩn).

### Ngoài phạm vi (Non-goals)
- Không đổi màu thương hiệu `#0E6B45` của nút chính/badge/biểu đồ/3D và không đổi 46 file `bvdnc-*.svg` vừa chuẩn hóa xám.
- Không cài thêm hoặc gỡ bỏ gói npm nào trong `package.json` (`PACKAGE_CHANGES: ask` — giữ nguyên `lucide-react` trong `package.json` dù `qltsbv-icons.tsx` không còn phụ thuộc nó).
- Không đổi route, dữ liệu API, phân quyền hay cấu trúc layout hiện có.

### Phản mục tiêu (Anti-goals — điều làm giải pháp thất bại)
- Khoét khoảng âm giả bằng `fill="#ffffff"` hoặc `fill="#000000"` khiến icon vỡ màu trên Dark Mode, nền xám hoặc nút xanh.
- Đổi kích thước bounding box giữa bản Outline và bản Solid làm chữ cạnh icon bị giật ngang.
- Vẽ nét quá mảnh (`< 1.5px`) bị mờ trên màn hình `1x`, hoặc quá dày (`> 2.2px`) bị bệt ở kích thước `14px` (`h-3.5 w-3.5`).
- Bỏ qua `prefers-reduced-motion` cho hiệu ứng pop khi đổi trạng thái active.

---

## 3. Các hướng tiếp cận đã cân nhắc (Approaches)

| Hướng | Mô tả | Đánh đổi | Kết quả |
|---|---|---|---|
| **Cách 1 (Đã chọn)** | Tự dựng trọn bộ ~80 SVG vẽ tay đồng bộ 100% theo ngôn ngữ Instagram × Apple ngay trong dự án, có cặp `Outline ↔ Solid`, 0 gói ngoài. | Công vẽ & kiểm duyệt kỹ lớn hơn, nhưng đạt độ đồng bộ và bản sắc tuyệt đối, nhẹ bundle, không phụ thuộc thư viện. | **Người dùng chọn** |
| Cách 2 | Vẽ tay ~30 icon chính (Outline ↔ Solid) + giữ Lucide chuẩn hóa nét cho ~45 micro-icon thao tác nhỏ. | Nhanh hơn nhưng micro-icon Lucide vẫn hơi cứng khi đứng chung toolbar với icon vẽ tay. | Loại |
| Cách 3 | Cài thêm thư viện đa trọng lượng (như `@phosphor-icons/react`). | Cần cài package ngoài và vẫn là icon phổ thông đại trà, thiếu hình tượng riêng cho bệnh viện/CNTT. | Loại |

---

## 4. Ngôn ngữ Thiết kế Hình học & Chuyển động (Visual & Motion Spec)

### 4.1. Lưới quang học (Optical Grid)
- **ViewBox thống nhất:** `0 0 24 24`, `fill="none"`, vùng an toàn quang học `2px` (`20×20` cho hình tròn/đường chéo, `18×18` cho khối vuông/squircle đặc để cân trọng lượng thị giác khi xếp dọc trên sidebar).
- **Độ dày nét mặc định (`Outline`):** `strokeWidth = 1.85` (đằm và sắc hơn `1.6` cũ, tiệp phong cách Instagram/Apple; vẫn nhận prop `strokeWidth` từ caller để `IconChimNen` dùng `1.15` ở kích thước lớn `h-24 w-24` / `h-32 w-32` hoặc badge nhỏ dùng `2.15`).
- **Đầu nét & góc bo:** `strokeLinecap="round"`, `strokeLinejoin="round"`. Mọi hình chữ nhật/khối đều dùng đường bo hữu cơ mềm (`rx="2.5"` đến `rx="5"` tùy tỷ lệ) đồng điệu với squircle Apple/macOS.
- **Tông màu:** Luôn dùng `currentColor` — tuân thủ tuyệt đối quy ước không tô xanh vào icon (Sidebar xám chuẩn, `MacIconTile` xám chuẩn, `EmptyState` xám chuẩn; chỉ nhận màu trắng trên nút xanh solid hoặc màu ngữ nghĩa đỏ/vàng ở icon cảnh báo/lỗi).

### 4.2. Quy tắc chế độ Solid (Filled Active State)
- Chỉ kích hoạt khi caller truyền `filled={true}` (mặc định `false`).
- **Khoét khoảng âm thật (`evenodd`):** Mọi chi tiết bên trong (dấu tick trong khiên `ShieldCheck`, lỗ tròn trong `MapPin`, cửa/chữ thập y tế trong `Building2`, khung màn hình trong `Monitor`, rãnh khóa trong `Lock`, chấm trạng thái trong `ItHardware`, đường phân mặt trong `Cube3D`) đều khoét bằng compound path `fillRule="evenodd"` hoặc `<mask>` duy nhất an toàn SSR (ưu tiên **100% compound path `evenodd`** để không bao giờ đụng trùng ID `<mask>` khi cùng 1 icon render nhiều lần trong bảng!).
- **Tương thích nét không có diện tích đóng:** Các icon vốn chỉ gồm đường mở (như `History`, `Search`, `SlidersHorizontal`, `Network`, `Orbit`, `Move`) khi `filled={true}` tăng độ đằm quang học (`strokeWidth + 0.45` kết hợp đầu nút/tâm tròn tô đặc) giống cách Instagram xử lý icon **Search** khi active (vòng kính đậm hẳn lên!).

### 4.3. Vi tương tác bật trạng thái (Instagram Micro-Pop)
- Thêm 1 keyframe thuần GPU (`transform` only) trong `apps/qltsbv-web/src/app/globals.css`:
  ```css
  @keyframes macIconPop {
    0% { transform: scale(0.86); }
    55% { transform: scale(1.09); }
    100% { transform: scale(1); }
  }
  .mac-icon-pop {
    animation: macIconPop 260ms var(--ease-spring-popover) both;
  }
  ```
- Kích hoạt **chỉ khi `filled` chuyển từ `false → true`** sau lần mount đầu (không chạy khi mới tải trang và không gắn vào các icon có transform cross-fade riêng như `Sun`/`Moon` ở nút đổi theme Top Bar để tránh xung đột `transform: scale(...)`); tắt hẳn animation trong `@media (prefers-reduced-motion: reduce)`.

---

## 5. Bản đồ Icon Độc bản & Xóa Trùng lặp (Zero-Duplication Map)

### 5.1. 12 mục Sidebar (12 hình tượng riêng biệt, đều có Outline ↔ Solid)

| # | Mục Sidebar | Component | Hình tượng vẽ riêng (24×24) | Chuyển sang Solid khi active |
|---|---|---|---|---|
| 1 | Tổng quan | `LayoutDashboard` | 4 ô bento squircle bất đối xứng (ô trái trên cao, phải trên thấp, trái dưới thấp, phải dưới cao) | 4 khối đặc bo mềm, khoảng hở sắc nét |
| 2 | Tài sản | `Boxes` | Hộp tài sản/hồ sơ vuông bo mềm có nắp mở nhẹ + vạch nhãn mã tài sản ở mặt trước | Khối hộp đặc khoét khe nắp + vạch nhãn trong suốt |
| 3 | Máy tính | `Monitor` | Màn hình desktop kiểu Apple có cạnh dưới tinh gọn + chân đế cong thanh mảnh | Màn hình đặc khoét khung viền/ánh sáng + chân đế đậm |
| 4 | Thiết bị CNTT | `ItHardware` *(mới)* | Cụm thiết bị mạng/ngoại vi (thân router/switch bo mềm + 2 sóng tín hiệu phía trên + 2 đèn cổng) | Thân máy đặc khoét 2 đèn cổng + sóng tín hiệu đậm |
| 5 | Nhóm tài sản | `CategoryStack` *(mới)* | Xấp 2 thẻ phân loại xếp lớp (thẻ trước có tai nhãn thư mục, thẻ sau nhô nhẹ tạo chiều sâu) | Thẻ trước đặc khoét vạch nhãn + lớp sau đậm tạo bậc |
| 6 | Vị trí | `MapPin` | Ghim định vị giọt nước bo mềm, tâm tròn rộng | Thân giọt nước đặc khoét lỗ tâm tròn rộng |
| 7 | Khoa phòng | `Building2` | Dáng tòa nhà bệnh viện có khối trung tâm cao + 2 cánh thấp, chữ thập y tế tinh tế ở mặt đứng | Mặt đứng đặc khoét chữ thập y tế & ô cửa sảnh |
| 8 | Người dùng | `UsersRound` | Bóng người chính phía trước + bóng phụ lùi nhẹ bên phải, vai bo tròn hữu cơ | Hai hình người tô đặc tách khoảng âm giữa 2 vai |
| 9 | Vai trò | `ShieldCheck` | Khiên bo mềm hiện đại kèm dấu kiểm tròn ở giữa | Khiên đặc khoét dấu kiểm sắc nét |
| 10 | Phân quyền | `KeyRound` | Chìa khóa đầu tròn bo mềm, thân chéo 45° với 2 răng tròn | Đầu chìa đặc khoét lỗ tròn + thân răng đậm |
| 11 | Nhật ký | `History` | Cung tròn dòng thời gian có mũi tên quay ngược + kim đồng hồ góc mềm | Vòng cung đậm hơn + tâm tròn & kim rõ nét |
| 12 | Cấu hình | `Settings2` | Bánh răng cơ khí 6 cánh bo tròn kiểu Apple Settings, tâm tròn lớn (tách hẳn khỏi `SlidersHorizontal`) | Vành bánh răng đặc khoét lỗ tâm lớn |

### 5.2. Các icon Chế độ xem / Tính năng từng bị trùng (đều có Outline ↔ Solid)

| Chức năng / Vị trí hiện tại | Icon cũ (bị lặp) | Icon mới (độc bản) | Các nơi cập nhật |
|---|---|---|---|
| Mô hình 3D / Tổng thể / Xem 3D / Vị trí 3D | `Boxes` (lặp với Tài sản) | `Cube3D` *(mới — khối lập phương isometric 3D có độ sâu không gian, mặt trên sáng khi Solid)* | `tong-quan/page.tsx`, `khoa-phong/page.tsx`, `vi-tri/page.tsx` (4 chỗ), `may-tinh/[id]/page.tsx`, `mo-hinh-toa-nha-3d.tsx`, `so-do-cay-benh-vien.tsx` |
| Thống kê (tab trên Tổng quan) | `LayoutDashboard` (lặp với Tổng quan) | `BarChartStats` *(mới — 3 cột biểu đồ bo tròn tăng dần trên đường đáy)* | `tong-quan/page.tsx` |
| Nhóm tài sản (sidebar, empty state, cột Nhóm bảng Tài sản) | `Boxes` / `Layers` | `CategoryStack` *(mới)* | `khung-ung-dung.tsx`, `tai-san/page.tsx` (cột Nhóm), `nhom-tai-san/page.tsx` |
| Thiết bị CNTT (sidebar, trang `/thiet-bi-cntt`, nhóm quyền trong `/ho-so`) | `HardDrive` (lặp với Ổ cứng) | `ItHardware` *(mới)* | `khung-ung-dung.tsx`, `thiet-bi-cntt/page.tsx`, `ho-so/page.tsx` (`ICON_NHOM_QUYEN.thiet_bi_cntt`) |
| Máy chủ (nhóm tài sản `MAY_CHU` trên `/nhom-tai-san`) | `HardDrive` (lặp với Ổ cứng) | `ServerStack` *(mới — 2 khay tủ máy chủ rack bo tròn kèm chấm trạng thái)* | `nhom-tai-san/page.tsx` (`layIconNhomTaiSan`) |
| Thiết bị ngoại vi (nền tab trong `/may-tinh/[id]`) | `Boxes` | `Peripherals` *(mới — chuột + bàn phím/cổng USB tối giản)* | `may-tinh/[id]/page.tsx` |
| Theo tầng / Tách tầng | `Layers` | `Layers` (vẽ tay 3 lát tầng isometric bo tròn, có Solid) | `vi-tri/page.tsx`, `mo-hinh-toa-nha-3d.tsx` |
| Sơ đồ tầng / Sơ đồ cây | `FolderTree` | `FolderTree` (vẽ tay cây nút squircle phân nhánh, có Solid) | `tong-quan/page.tsx`, `khoa-phong/page.tsx` |
| Danh sách / Bảng, Lưới & Hướng sơ đồ cây | `Table2`, `LayoutGrid`, `Rows3`, `Columns3` | Vẽ tay đồng bộ + có Solid khi đang chọn chế độ xem | `khoa-phong/page.tsx`, `vi-tri/page.tsx`, `may-tinh/page.tsx`, `so-do-cay-benh-vien.tsx` |

*Ghi chú phạm vi `/nhom-tai-san`:* `EmptyState` đổi `Layers → CategoryStack`; còn fallback `layIconNhomTaiSan` (`item.laMayTinh ? Monitor : Boxes`) giữ `Boxes` vì mỗi thẻ bên trong trang này biểu thị **loại tài sản của nhóm đó** (Máy tính → `Monitor`, Máy chủ → `ServerStack`, Tài sản chung → `Boxes`).

### 5.3. Toàn bộ ~55 icon Thao tác, Trạng thái & Phần cứng còn lại
Toàn bộ các export còn lại trong `qltsbv-icons.tsx` được vẽ tay đồng bộ cùng lưới `24×24`, nét `1.85px`, bo đầu tròn, chia gọn theo nhóm chức năng:
- **Phần cứng & Chuyên ngành:** `Cpu`, `HardDrive` *(chỉ dùng cho ổ cứng)*, `ServerStack` *(mới)*, `Network`, `Wrench`, `QrCode`, `FileSpreadsheet`, `MonitorSmartphone`, `MapPlan`, `Orbit` *(có Solid)*, `Move` *(có Solid)*, `LocateFixed`, `Keyboard`, `UserCheck`, `Bookmark` *(có Solid)*.
- **Điều hướng & Cửa sổ:** `ArrowLeft`, `ArrowRight`, `ArrowDownUp`, `ArrowLeftRight`, `ChevronRight`, `ChevronsLeft`, `ChevronsRight`, `ChevronsDownUp`, `ChevronsUpDown`, `Menu`, `PanelLeftClose`, `PanelLeftOpen`, `MoreHorizontal`, `Columns3` *(có Solid)*, `Rows3` *(có Solid)*, `SlidersHorizontal` *(có Solid)*, `Filter` *(có Solid)*.
- **Thao tác & Tiện ích:** `Search` *(có Solid/bold)*, `Plus`, `Minus`, `X`, `Check`, `Eye` *(có Solid)*, `EyeOff`, `Edit`, `Trash2`, `Save`, `Copy`, `Printer`, `Download`, `Upload`, `RefreshCw`, `LogOut`, `Lock` *(API hỗ trợ Solid; giữ Outline trên badge khóa quyền để không nặng thị giác hơn mục đang mở)*, `Unlock`, `Bell` *(API hỗ trợ Solid)*, `Sun` *(API hỗ trợ Solid)*, `Moon` *(API hỗ trợ Solid)*, `Play` *(có Solid)*, `Pause` *(có Solid)*.
- **Trạng thái & Thông báo:** `AlertTriangle`, `CheckCircle2`, `XCircle`, `InfoCircle`, `ShieldAlert`, `Inbox`, `Loader2`.

---

## 6. Kiến trúc Module & Tích hợp

### 6.1. Cấu trúc tệp trong `apps/qltsbv-web/src/components/icons/`
Tách module gọn gàng để dễ đọc, dễ bảo trì và tree-shake sạch:
- `icon-base.tsx`: định nghĩa `MacIconProps` (`size?: number | string`, `filled?: boolean`), helper `MacIcon` chuẩn hóa `viewBox="0 0 24 24"`, `strokeWidth = 1.85`, `aria-hidden`, class `.mac-icon-pop` khi `filled` bật, cùng `LogoQltsbv`, `MacIconTile`, `IconChimNen`.
- `icons-navigation.tsx`: 12 icon Sidebar + 8 icon chế độ xem (`Cube3D`, `BarChartStats`, `CategoryStack`, `ItHardware`, `FolderTree`, `Layers`, `Table2`, `LayoutGrid`).
- `icons-hardware.tsx`: icon phần cứng & chuyên ngành (`Cpu`, `HardDrive`, `ServerStack`, `Network`, `Wrench`, `QrCode`, `FileSpreadsheet`, `MonitorSmartphone`, `Peripherals`, `MapPlan`, `Orbit`, `Move`, `LocateFixed`, `Keyboard`, `UserCheck`).
- `icons-actions.tsx`: toàn bộ icon thao tác, mũi tên, cửa sổ, nút bấm, tìm kiếm, theme, khóa, lọc.
- `icons-status.tsx`: icon trạng thái cảnh báo, thành công, lỗi, thông tin, hộp thư trống, tải (`Loader2`).
- `qltsbv-icons.tsx`: barrel file export lại **toàn bộ 75 tên cũ + 6 tên mới** — zero breaking change.

### 6.2. Các điểm nối trạng thái `filled` (Danh sách đầy đủ — không bỏ sót)
1. **`MacSegmentedControl` (`segmented-control.tsx`):** Mở rộng `MucSegmented<T>` thành `icon?: ReactNode | ((active: boolean) => ReactNode)` (tương thích ngược 100% với `ReactNode`). Nối `filled={active}` cho toàn bộ 4 segmented control có icon:
   - `/tong-quan`: `Cube3D`, `FolderTree`, `BarChartStats`.
   - `/khoa-phong`: `Cube3D`, `FolderTree`, `Table2`.
   - `/vi-tri`: `Layers`, `Table2`.
   - `so-do-cay-benh-vien.tsx`: `Rows3` (*Ngang*), `Columns3` (*Dọc*).
2. **Sidebar Desktop, Mobile & Command Palette (`khung-ung-dung.tsx`):**
   - Sidebar Desktop & Mobile: truyền `filled={active}` vào `<Icon filled={active} className="h-[17px] w-[17px] shrink-0" />` cho đủ 12 mục.
   - Command Palette (`Ctrl+K`): truyền `filled={dangChon}` vào icon mục lệnh đang được trỏ bằng bàn phím/chuột.
   - Nút đổi giao diện `Sun`/`Moon` trên Top Bar: giữ nguyên hiệu ứng cross-fade CSS hiện có (không gắn `.mac-icon-pop` để tránh đè `scale-75 dark:scale-100`).
3. **Ô tìm kiếm dùng chung (`mac-search-input.tsx`):** Truyền `filled={dangFocus || Boolean(value)}` cho `<Search />` để kính lúp đậm nét hơn khi đang gõ/tìm (chuẩn Instagram Search).
4. **Thanh điều khiển 3D (`mo-hinh-toa-nha-3d.tsx`):** Truyền `filled` theo trạng thái active cho `Cube3D` (*Tổng thể*), `Layers` (*Tách tầng*), `Eye` (*Nhãn*), `Orbit` (*Xoay*), `Move` (*Di chuyển*), đồng thời thay 2 `<svg>` thô của nút xoay 360° bằng `<Play filled />` và `<Pause filled />`.
5. **Thanh công cụ `/may-tinh` (`may-tinh/page.tsx`):**
   - `Filter` (*Bộ lọc*): `filled={moLocNangCao || soBoLocNangCao > 0}` (khớp trạng thái nổi bật sẵn có của nút).
   - `Bookmark` (*Bộ lọc đã lưu*): `filled={moMenuBoLoc}` (bật đặc khi đang mở menu preset, không tạo thêm logic so khớp 9 trường lọc rời).
   - `SlidersHorizontal` (*Hiển thị*): chuyển `<Popover.Root>` sang controlled (`moTuyBienHienThi`) và gắn `filled={moTuyBienHienThi || cheDoXem === 'luoi' || Object.values(columnVisibility).some((v) => v === false)}`; các nút `Table2` / `LayoutGrid` bên trong popover nhận `filled` theo `cheDoXem`.

### 6.3. Các quyết định chi tiết đã chốt sẵn cho bản thiết kế
- **Không commit tài liệu thiết kế:** Do cấu hình `GIT_MODE: read-only`, tệp đặc tả được lưu trực tiếp vào `docs/superpowers/specs/` mà không chạy `git commit`.
- **Biểu tượng khóa quyền (`Lock`):** Tuy thư viện icon hỗ trợ `filled`, các huy hiệu khóa quyền trên sidebar/bảng giữ `Outline` để không nặng mắt hơn mục người dùng đang có quyền truy cập.
- **Thẻ nhóm tài sản trên `/nhom-tai-san`:** `EmptyState` dùng `CategoryStack`; nhóm Máy chủ (`MAY_CHU`) dùng `ServerStack` mới; các nhóm tài sản chung khác giữ `Boxes` làm hình minh họa tài sản.

---

## 7. Kế hoạch Kiểm chứng (Verification Criteria)

Sau khi triển khai, phải đạt đủ các tiêu chí sau:
1. `npm.cmd --workspace=@qltsbv/web run typecheck` và `eslint` trên toàn bộ tệp mới/sửa: **0 lỗi, 0 cảnh báo**.
2. Kiểm tra mã nguồn: `qltsbv-icons.tsx` và các module con không còn import `lucide-react`; không còn chỗ nào dùng chung `Boxes` cho *Nhóm tài sản*, *Mô hình 3D* hay *Thiết bị ngoại vi*; không còn mask ID tĩnh dễ trùng trong bảng.
3. Kiểm tra trực tiếp trên trình duyệt (Chrome DevTools MCP) ở cả **Light Mode** và **Dark Mode**, trên các màn hình đại diện (`/tong-quan` 3D / Sơ đồ tầng / Thống kê, `/tai-san`, `/may-tinh`, `/may-tinh/[id]`, `/vi-tri`, `/khoa-phong`, `/nhom-tai-san`, `/ho-so`):
   - Xác nhận rõ hiệu ứng chuyển **Outline → Solid khoét khoảng âm** khi chuyển mục Sidebar và chuyển tab Segmented Control.
   - Xác nhận không có icon nào bị lệch trục, cắt mép, mờ nét hay có màu xanh thừa trên icon/khay nền.
   - Xác nhận `prefers-reduced-motion: reduce` tắt animation pop và không có lỗi console / tràn ngang ở `320`, `375`, `768`, `1024`, `1440`.
