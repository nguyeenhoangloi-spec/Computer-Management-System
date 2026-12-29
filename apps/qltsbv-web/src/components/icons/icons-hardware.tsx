'use client';

import {
  LucideBookmark,
  LucideCable,
  LucideCpu,
  LucideFileSpreadsheet,
  LucideFileText,
  LucideGlobe,
  LucideHardDrive,
  LucideKeyboard,
  LucideLaptop,
  LucideLocateFixed,
  LucideMap,
  LucideMapPinOff,
  LucideMemoryStick,
  LucideMonitorSmartphone,
  LucideMove,
  LucideNetwork,
  LucideOrbit,
  LucideQrCode,
  LucideScanQrCode,
  LucideServer,
  LucideSmartphone,
  LucideTablet,
  LucideUser,
  LucideUserCheck,
  LucideUserPlus,
  LucideWrench,
} from 'lucide-react';
import { createLucideMacIcon } from './icon-base';

/** Bộ xử lý CPU & bo mạch (Lucide: cpu) */
export const Cpu = createLucideMacIcon(LucideCpu, {
  displayName: 'Cpu',
});

/** Ổ cứng lưu trữ (Lucide: hard-drive) */
export const HardDrive = createLucideMacIcon(LucideHardDrive, {
  displayName: 'HardDrive',
});

/** Bộ nhớ RAM (Lucide: memory-stick) */
export const MemoryStick = createLucideMacIcon(LucideMemoryStick, {
  displayName: 'MemoryStick',
});

/** Máy chủ (Server) — 2 khay rack máy chủ (Lucide: server) */
export const ServerStack = createLucideMacIcon(LucideServer, {
  displayName: 'ServerStack',
});

/** Mạng LAN / Card mạng & địa chỉ IP (Lucide: network) */
export const Network = createLucideMacIcon(LucideNetwork, {
  displayName: 'Network',
});

/** Bảo trì / Sửa chữa — Cờ lê (Lucide: wrench) */
export const Wrench = createLucideMacIcon(LucideWrench, {
  displayName: 'Wrench',
});

/** Mã QR / In tem QR / Kiểm kê (Lucide: qr-code) */
export const QrCode = createLucideMacIcon(LucideQrCode, {
  displayName: 'QrCode',
});

/** Quét mã QR CCCD bằng camera (Lucide: scan-qr-code) */
export const ScanQrCode = createLucideMacIcon(LucideScanQrCode, {
  displayName: 'ScanQrCode',
});

/** Bảng tính Excel / Báo cáo (Lucide: file-spreadsheet) */
export const FileSpreadsheet = createLucideMacIcon(LucideFileSpreadsheet, {
  displayName: 'FileSpreadsheet',
});

/** Văn bản / Quyết định / Ghi chú (Lucide: file-text) */
export const FileText = createLucideMacIcon(LucideFileText, {
  displayName: 'FileText',
});

/** Phiên đăng nhập đa thiết bị — Màn hình + Di động (Lucide: monitor-smartphone) */
export const MonitorSmartphone = createLucideMacIcon(LucideMonitorSmartphone, {
  displayName: 'MonitorSmartphone',
});

/** Trình duyệt web / Phiên web (Lucide: globe) */
export const Globe = createLucideMacIcon(LucideGlobe, {
  displayName: 'Globe',
});

/** Máy tính xách tay / macOS / ChromeOS (Lucide: laptop) */
export const Laptop = createLucideMacIcon(LucideLaptop, {
  displayName: 'Laptop',
});

/** Điện thoại di động / Android / iOS (Lucide: smartphone) */
export const Smartphone = createLucideMacIcon(LucideSmartphone, {
  displayName: 'Smartphone',
});

/** Máy tính bảng / iPad (Lucide: tablet) */
export const Tablet = createLucideMacIcon(LucideTablet, {
  displayName: 'Tablet',
});

/** Thiết bị ngoại vi — Cáp & đầu cắm kết nối ngoại vi (Lucide: cable) */
export const Peripherals = createLucideMacIcon(LucideCable, {
  displayName: 'Peripherals',
});

/** Bản vẽ mặt bằng CAD — Bản đồ gấp 3 nếp (Lucide: map) */
export const MapPlan = createLucideMacIcon(LucideMap, {
  displayName: 'MapPlan',
});

/** Xoay quỹ đạo camera 3D (Lucide: orbit) */
export const Orbit = createLucideMacIcon(LucideOrbit, {
  displayName: 'Orbit',
});

/** Tài khoản người dùng đơn lẻ (Lucide: user) */
export const User = createLucideMacIcon(LucideUser, {
  displayName: 'User',
});

/** Gỡ định vị khỏi sơ đồ (Lucide: map-pin-off) */
export const MapPinOff = createLucideMacIcon(LucideMapPinOff, {
  displayName: 'MapPinOff',
});

/** Di chuyển (Pan) camera 3D / Đổi vị trí trên sơ đồ (Lucide: move) */
export const Move = createLucideMacIcon(LucideMove, {
  displayName: 'Move',
});

/** Căn giữa / Đặt lại góc nhìn camera 3D (Lucide: locate-fixed) */
export const LocateFixed = createLucideMacIcon(LucideLocateFixed, {
  displayName: 'LocateFixed',
});

/** Bàn phím / Phím tắt (Lucide: keyboard) */
export const Keyboard = createLucideMacIcon(LucideKeyboard, {
  displayName: 'Keyboard',
});

/** Hồ sơ người dùng / Người sử dụng / Người phụ trách (Lucide: user-check) */
export const UserCheck = createLucideMacIcon(LucideUserCheck, {
  displayName: 'UserCheck',
});

/** Thêm tài khoản (Lucide: user-plus) */
export const UserPlus = createLucideMacIcon(LucideUserPlus, {
  displayName: 'UserPlus',
});

/** Bộ lọc đã lưu / Đánh dấu — Hỗ trợ tô đặc khi `filled=true` (Lucide: bookmark) */
export const Bookmark = createLucideMacIcon(LucideBookmark, {
  fillMode: 'solid',
  displayName: 'Bookmark',
});
