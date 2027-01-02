'use client';

import { LucideListChevronsUpDown } from 'lucide-react';
import { createLucideMacIcon } from './icon-base';
import {
  RetroBriefcaseBusiness,
  RetroChartColumn,
  RetroFileClock,
  RetroHistory,
  RetroHospital,
  RetroIdCardLanyard,
  RetroKeyRound,
  RetroLayoutDashboard,
  RetroLayoutGrid,
  RetroMapPin,
  RetroMonitor,
  RetroRadar,
  RetroServerCog,
  RetroSettings2,
  RetroShieldCheck,
  RetroTags,
  RetroUsersRound,
} from './icons-retro';
import {
  RetroColumns3,
  RetroCube3D,
  RetroFolderTree,
  RetroList,
  RetroPanelRight,
  RetroRows3,
  RetroTable2,
} from './icons-retro-controls';
import {
  RetroActivityPulse,
  RetroAppWindow,
  RetroBoxes,
  RetroBuilding2,
  RetroHeadset,
  RetroItHardware,
  RetroLayers,
} from './icons-retro-domain';

/** Tổng quan — Bố cục dashboard 4 khung nghiêng 2.5D */
export const LayoutDashboard = RetroLayoutDashboard;

/** Giám sát hạ tầng Zabbix — Nhịp sóng hoạt động thời gian thực 2.5D */
export const ActivityPulse = RetroActivityPulse;

/** Giám sát hạ tầng — Radar quét trạng thái hệ thống 2.5D */
export const Radar = RetroRadar;

/** Dịch vụ CNTT — Ứng dụng, phần mềm, bản quyền & dịch vụ số 2.5D */
export const AppWindow = RetroAppWindow;

/** Dịch vụ — Hồ sơ dịch vụ & hợp đồng CNTT 2.5D */
export const BriefcaseBusiness = RetroBriefcaseBusiness;

/** Hỗ trợ trực tuyến 2.5D */
export const Headset = RetroHeadset;

/** Nhóm tài sản — Ba khối hộp phân nhóm tài sản 2.5D */
export const Boxes = RetroBoxes;

/** Tổng hợp tài sản — Biểu đồ cột thống kê 2.5D */
export const ChartColumn = RetroChartColumn;

/** Máy tính — Màn hình máy tính để bàn 2.5D */
export const Monitor = RetroMonitor;

/** Kiểm kê phòng CNTT — Phiếu kiểm kê & theo dõi tình trạng tài sản nội bộ 2.5D */
export const ItHardware = RetroItHardware;

/** Thiết bị CNTT — Máy chủ & thiết bị vận hành 2.5D */
export const ServerCog = RetroServerCog;

/** Nhóm tài sản — Nhãn phân loại & danh mục tài sản 2.5D */
export const Tags = RetroTags;

/** Phân tầng danh mục & phân loại tài sản 2.5D */
export const CategoryStack = RetroLayers;

/** Vị trí — Ghim định vị tòa nhà / tầng / phòng 2.5D */
export const MapPin = RetroMapPin;

/** Khoa phòng / Tòa nhà bệnh viện — Kiến trúc bệnh viện 2.5D có chữ thập y tế */
export const Hospital = RetroHospital;

/** Đơn vị / Nhà cung cấp bên ngoài — Tòa nhà doanh nghiệp 2.5D */
export const Building2 = RetroBuilding2;

/** Người dùng — Nhóm tài khoản người dùng 2.5D */
export const UsersRound = RetroUsersRound;

/** Vai trò / Bảo mật — Khiên xác thực 2.5D */
export const ShieldCheck = RetroShieldCheck;

/** Vai trò — Thẻ định danh vai trò đeo dây 2.5D */
export const IdCardLanyard = RetroIdCardLanyard;

/** Phân quyền / Mật khẩu — Chìa khóa đầu tròn 2.5D */
export const KeyRound = RetroKeyRound;

/** Nhật ký / Lịch sử — Đồng hồ quay ngược thời gian 2.5D */
export const History = RetroHistory;

/** Nhật ký hoạt động — Tài liệu kèm đồng hồ thời gian 2.5D */
export const FileClock = RetroFileClock;

/** Cấu hình / Cài đặt — Bánh răng phối cảnh 3D nghiêng */
export const Settings2 = RetroSettings2;

/** Nhóm máy chủ / Tầng dữ liệu 2.5D */
export const Layers = RetroLayers;

/** Hệ điều hành / Chế độ thẻ lưới 2×2 2.5D */
export const LayoutGrid = RetroLayoutGrid;

/** Chế độ xem danh sách dọc 2.5D */
export const List = RetroList;

/** Chọn số dòng hiển thị mỗi trang trên bảng (Lucide micro: list-chevrons-up-down) */
export const ListChevronsUpDown = createLucideMacIcon(LucideListChevronsUpDown, {
  displayName: 'ListChevronsUpDown',
});

/** Cây thư mục phân cấp 2.5D */
export const FolderTree = RetroFolderTree;

/** Mô hình 3D — Khối lập phương phối cảnh 2.5D */
export const Cube3D = RetroCube3D;

/** Biểu đồ cột thống kê 2.5D */
export const BarChartStats = RetroChartColumn;

/** Chế độ bảng 2.5D */
export const Table2 = RetroTable2;

/** Mật độ hàng dữ liệu: gọn / vừa / thoáng 2.5D */
export const Rows3 = RetroRows3;

/** Hiển thị dạng 3 cột 2.5D */
export const Columns3 = RetroColumns3;

/** Khung trượt phải — Mở biểu mẫu & chi tiết ở cạnh phải 2.5D */
export const PanelRight = RetroPanelRight;
