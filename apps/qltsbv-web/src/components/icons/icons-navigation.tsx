'use client';

import {
  LucideActivity,
  LucideAppWindow,
  LucideBox,
  LucideBuilding2,
  LucideChartColumn,
  LucideClipboardList,
  LucideColumns3,
  LucideFolderTree,
  LucideHeadset,
  LucideHistory,
  LucideHospital,
  LucideKeyRound,
  LucideLayers,
  LucideLayoutDashboard,
  LucideLayoutGrid,
  LucideList,
  LucideListChevronsUpDown,
  LucideMapPin,
  LucideMonitor,
  LucidePackage,
  LucidePanelRight,
  LucideRows3,
  LucideSettings,
  LucideShieldCheck,
  LucideTable2,
  LucideUsersRound,
} from 'lucide-react';
import { createLucideMacIcon } from './icon-base';

/** Tổng quan — Bố cục dashboard 4 khung (Lucide: layout-dashboard) */
export const LayoutDashboard = createLucideMacIcon(LucideLayoutDashboard, {
  displayName: 'LayoutDashboard',
});

/** Giám sát hạ tầng Zabbix — Nhịp sóng hoạt động thời gian thực (Lucide: activity) */
export const ActivityPulse = createLucideMacIcon(LucideActivity, {
  displayName: 'ActivityPulse',
});

/** Dịch vụ CNTT — Ứng dụng, phần mềm, bản quyền & dịch vụ số (Lucide: app-window) */
export const AppWindow = createLucideMacIcon(LucideAppWindow, {
  displayName: 'AppWindow',
});

/** Hỗ trợ trực tuyến (Lucide: headset) */
export const Headset = createLucideMacIcon(LucideHeadset, {
  displayName: 'Headset',
});

/** Tất cả tài sản — Kiện tài sản tối giản, sắc nét (Lucide: package) */
export const Boxes = createLucideMacIcon(LucidePackage, {
  displayName: 'Boxes',
});

/** Máy tính — Màn hình máy tính để bàn (Lucide: monitor) */
export const Monitor = createLucideMacIcon(LucideMonitor, {
  displayName: 'Monitor',
});

/** Kiểm kê phòng CNTT — Phiếu kiểm kê & theo dõi tình trạng tài sản nội bộ (Lucide: clipboard-list) */
export const ItHardware = createLucideMacIcon(LucideClipboardList, {
  displayName: 'ItHardware',
});

/** Nhóm tài sản — Phân tầng danh mục & phân loại tài sản (Lucide: layers) */
export const CategoryStack = createLucideMacIcon(LucideLayers, {
  displayName: 'CategoryStack',
});

/** Vị trí — Ghim định vị tòa nhà / tầng / phòng (Lucide: map-pin) */
export const MapPin = createLucideMacIcon(LucideMapPin, {
  displayName: 'MapPin',
});

/** Khoa phòng / Tòa nhà bệnh viện — Kiến trúc bệnh viện có chữ thập y tế (Lucide: hospital) */
export const Hospital = createLucideMacIcon(LucideHospital, {
  displayName: 'Hospital',
});

/** Đơn vị / Nhà cung cấp bên ngoài — Tòa nhà doanh nghiệp (Lucide: building-2) */
export const Building2 = createLucideMacIcon(LucideBuilding2, {
  displayName: 'Building2',
});

/** Người dùng — Nhóm tài khoản người dùng (Lucide: users-round) */
export const UsersRound = createLucideMacIcon(LucideUsersRound, {
  displayName: 'UsersRound',
});

/** Vai trò / Bảo mật — Khiên xác thực (Lucide: shield-check) */
export const ShieldCheck = createLucideMacIcon(LucideShieldCheck, {
  displayName: 'ShieldCheck',
});

/** Phân quyền / Mật khẩu — Chìa khóa đầu tròn (Lucide: key-round) */
export const KeyRound = createLucideMacIcon(LucideKeyRound, {
  displayName: 'KeyRound',
});

/** Nhật ký / Lịch sử — Đồng hồ quay ngược thời gian (Lucide: history) */
export const History = createLucideMacIcon(LucideHistory, {
  displayName: 'History',
});

/** Cấu hình / Cài đặt — Bánh răng chuẩn hệ thống (Lucide: settings) */
export const Settings2 = createLucideMacIcon(LucideSettings, {
  displayName: 'Settings2',
});

/** Nhóm máy chủ / Tầng dữ liệu (Lucide: layers) */
export const Layers = createLucideMacIcon(LucideLayers, {
  displayName: 'Layers',
});

/** Hệ điều hành / Chế độ thẻ lưới 2×2 (Lucide: layout-grid) */
export const LayoutGrid = createLucideMacIcon(LucideLayoutGrid, {
  displayName: 'LayoutGrid',
});

/** Chế độ xem danh sách dọc chuẩn (Lucide: list) */
export const List = createLucideMacIcon(LucideList, {
  displayName: 'List',
});

/** Chọn số dòng hiển thị mỗi trang trên bảng (Lucide: list-chevrons-up-down) */
export const ListChevronsUpDown = createLucideMacIcon(LucideListChevronsUpDown, {
  displayName: 'ListChevronsUpDown',
});

/** Cây thư mục phân cấp (Lucide: folder-tree) */
export const FolderTree = createLucideMacIcon(LucideFolderTree, {
  displayName: 'FolderTree',
});

/** Mô hình 3D — Khối lập phương 3D sắc nét (Lucide: box) */
export const Cube3D = createLucideMacIcon(LucideBox, {
  displayName: 'Cube3D',
});

/** Biểu đồ cột thống kê (Lucide: chart-column) */
export const BarChartStats = createLucideMacIcon(LucideChartColumn, {
  displayName: 'BarChartStats',
});

/** Chế độ bảng (Lucide: table-2) */
export const Table2 = createLucideMacIcon(LucideTable2, {
  displayName: 'Table2',
});

/** Mật độ hàng dữ liệu: gọn / vừa / thoáng (Lucide: rows-3) */
export const Rows3 = createLucideMacIcon(LucideRows3, {
  displayName: 'Rows3',
});

/** Hiển thị dạng 3 cột (Lucide: columns-3) */
export const Columns3 = createLucideMacIcon(LucideColumns3, {
  displayName: 'Columns3',
});

/** Khung trượt phải — Mở biểu mẫu & chi tiết ở cạnh phải (Lucide: panel-right) */
export const PanelRight = createLucideMacIcon(LucidePanelRight, {
  displayName: 'PanelRight',
});
