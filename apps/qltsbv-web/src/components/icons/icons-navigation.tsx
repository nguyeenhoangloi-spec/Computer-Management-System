'use client';

import {
  LucideActivity,
  LucideAppWindow,
  LucideBoxes,
  LucideBriefcaseBusiness,
  LucideBuilding2,
  LucideChartColumn,
  LucideClipboardList,
  LucideColumns3,
  LucideFileClock,
  LucideFolderTree,
  LucideHeadset,
  LucideHistory,
  LucideHospital,
  LucideIdCardLanyard,
  LucideKeyRound,
  LucideLayers,
  LucideLayoutDashboard,
  LucideLayoutGrid,
  LucideList,
  LucideListChevronsUpDown,
  LucideMapPin,
  LucideMonitor,
  LucidePanelRight,
  LucideRadar,
  LucideRotate3d,
  LucideRows3,
  LucideServerCog,
  LucideSettings,
  LucideShieldCheck,
  LucideTable2,
  LucideTags,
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

/** Giám sát hạ tầng — Radar quét trạng thái hệ thống (Lucide: radar) */
export const Radar = createLucideMacIcon(LucideRadar, {
  displayName: 'Radar',
});

/** Dịch vụ CNTT — Ứng dụng, phần mềm, bản quyền & dịch vụ số (Lucide: app-window) */
export const AppWindow = createLucideMacIcon(LucideAppWindow, {
  displayName: 'AppWindow',
});

/** Dịch vụ — Hồ sơ dịch vụ & hợp đồng CNTT (Lucide: briefcase-business) */
export const BriefcaseBusiness = createLucideMacIcon(LucideBriefcaseBusiness, {
  displayName: 'BriefcaseBusiness',
});

/** Hỗ trợ trực tuyến (Lucide: headset) */
export const Headset = createLucideMacIcon(LucideHeadset, {
  displayName: 'Headset',
});

/** Nhóm tài sản — Ba khối lập phương phân nhóm tài sản (Lucide: boxes) */
export const Boxes = createLucideMacIcon(LucideBoxes, {
  displayName: 'Boxes',
});

/** Tổng hợp tài sản — Biểu đồ cột thống kê (Lucide: chart-column) */
export const ChartColumn = createLucideMacIcon(LucideChartColumn, {
  displayName: 'ChartColumn',
});

/** Máy tính — Màn hình máy tính để bàn (Lucide: monitor) */
export const Monitor = createLucideMacIcon(LucideMonitor, {
  displayName: 'Monitor',
});

/** Kiểm kê phòng CNTT — Phiếu kiểm kê & theo dõi tình trạng tài sản nội bộ (Lucide: clipboard-list) */
export const ItHardware = createLucideMacIcon(LucideClipboardList, {
  displayName: 'ItHardware',
});

/** Thiết bị CNTT — Máy chủ & thiết bị vận hành có bánh răng (Lucide: server-cog) */
export const ServerCog = createLucideMacIcon(LucideServerCog, {
  displayName: 'ServerCog',
});

/** Nhóm tài sản — Nhãn phân loại & danh mục tài sản (Lucide: tags) */
export const Tags = createLucideMacIcon(LucideTags, {
  displayName: 'Tags',
});

/** Phân tầng danh mục & phân loại tài sản (Lucide: layers) */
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

/** Vai trò — Thẻ định danh vai trò đeo dây (Lucide: id-card-lanyard) */
export const IdCardLanyard = createLucideMacIcon(LucideIdCardLanyard, {
  displayName: 'IdCardLanyard',
});

/** Phân quyền / Mật khẩu — Chìa khóa đầu tròn (Lucide: key-round) */
export const KeyRound = createLucideMacIcon(LucideKeyRound, {
  displayName: 'KeyRound',
});

/** Nhật ký / Lịch sử — Đồng hồ quay ngược thời gian (Lucide: history) */
export const History = createLucideMacIcon(LucideHistory, {
  displayName: 'History',
});

/** Nhật ký hoạt động — Tài liệu kèm đồng hồ thời gian (Lucide: file-clock) */
export const FileClock = createLucideMacIcon(LucideFileClock, {
  displayName: 'FileClock',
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

/** Mô hình 3D — Quỹ đạo xoay không gian 3D sắc nét (Lucide: rotate-3d) */
export const Cube3D = createLucideMacIcon(LucideRotate3d, {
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
