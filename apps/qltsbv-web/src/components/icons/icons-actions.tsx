'use client';

import {
  LucideAlignLeft,
  LucideArrowDownUp,
  LucideArrowLeftToLine,
  LucideArrowRightToLine,
  LucideCheck,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronsDownUp,
  LucideChevronsUpDown,
  LucideCircleDot,
  LucideCircleMinus,
  LucideFlashlight,
  LucideHash,
  LucideImage,
  LucideInfinity,
  LucidePinOff,
  LucideType,
  LucideX,
} from 'lucide-react';
import {
  MacIcon,
  createLucideMacIcon,
  type MacIconProps,
} from './icon-base';
import { RetroBell, RetroSearch } from './icons-retro';
import {
  RetroArrowDown,
  RetroArrowLeft,
  RetroArrowLeftRight,
  RetroArrowRight,
  RetroArrowUp,
  RetroBlend,
  RetroCalendar,
  RetroChevronsLeft,
  RetroChevronsRight,
  RetroClock,
  RetroCopy,
  RetroDownload,
  RetroEdit,
  RetroExternalLink,
  RetroEye,
  RetroEyeOff,
  RetroFilter,
  RetroLock,
  RetroLogOut,
  RetroMail,
  RetroMaximize2,
  RetroMinimize2,
  RetroMenu,
  RetroMinus,
  RetroMoon,
  RetroMoreHorizontal,
  RetroMoreVertical,
  RetroPanelLeft,
  RetroPanelLeftClose,
  RetroPanelLeftOpen,
  RetroPause,
  RetroPencil,
  RetroPhone,
  RetroPlay,
  RetroPlus,
  RetroPrinter,
  RetroRefreshCw,
  RetroRotateCcw,
  RetroRotateCw,
  RetroSave,
  RetroSend,
  RetroSlidersHorizontal,
  RetroSun,
  RetroTrash2,
  RetroUnlock,
  RetroUpload,
} from './icons-retro-controls';

/* --- Cơ bản: thêm, giảm, đóng, xác nhận --- */

export const Plus = RetroPlus;
export const Minus = RetroMinus;
export const CircleMinus = createLucideMacIcon(LucideCircleMinus, { displayName: 'CircleMinus' });
export const X = createLucideMacIcon(LucideX, { displayName: 'X' });
export const Check = createLucideMacIcon(LucideCheck, { displayName: 'Check' });

/* --- Mũi tên & điều hướng --- */

export const ArrowUp = RetroArrowUp;
export const ArrowDown = RetroArrowDown;
export const ArrowLeft = RetroArrowLeft;
export const ArrowRight = RetroArrowRight;
export const ArrowDownUp = createLucideMacIcon(LucideArrowDownUp, { displayName: 'ArrowDownUp' });
/** Bàn giao / Cho mượn – Thu hồi 2.5D Retro (trượt ngược chiều khi hover) */
export const ArrowLeftRight = RetroArrowLeftRight;
export const ChevronDown = createLucideMacIcon(LucideChevronDown, { displayName: 'ChevronDown' });
export const ChevronLeft = createLucideMacIcon(LucideChevronLeft, { displayName: 'ChevronLeft' });
export const ChevronRight = createLucideMacIcon(LucideChevronRight, {
  displayName: 'ChevronRight',
});
export const ChevronsLeft = RetroChevronsLeft;
export const ChevronsRight = RetroChevronsRight;
export const ChevronsUpDown = createLucideMacIcon(LucideChevronsUpDown, {
  displayName: 'ChevronsUpDown',
});
export const ChevronsDownUp = createLucideMacIcon(LucideChevronsDownUp, {
  displayName: 'ChevronsDownUp',
});

/* --- Thanh điều hướng & thao tác danh sách --- */

export const Menu = RetroMenu;
export const PanelLeft = RetroPanelLeft;
export const PanelLeftClose = RetroPanelLeftClose;
export const PanelLeftOpen = RetroPanelLeftOpen;

/** Menu thao tác thêm ngang 2.5D */
export const MoreHorizontal = RetroMoreHorizontal;

/** Menu thao tác thêm dọc 2.5D */
export const MoreVertical = RetroMoreVertical;

/** Thanh trượt điều chỉnh giao diện / hiển thị 2.5D */
export const SlidersHorizontal = RetroSlidersHorizontal;

/** Biểu tượng bộ lọc 3 thanh ngang 2.5D */
export const Filter = RetroFilter;

/** Kính lúp tìm kiếm 2.5D */
export const Search = RetroSearch;

/* --- Chỉnh sửa, phương tiện & tệp tin --- */

/** Chỉnh sửa hồ sơ / bản ghi 2.5D */
export const Edit = RetroEdit;

/** Bút chì chỉnh sửa nhanh 2.5D */
export const Pencil = RetroPencil;

/** Máy ảnh kèm dấu cộng để thêm / đổi ảnh đại diện */
export function CameraPlus({
  strokeWidth = 1.9,
  pop = false,
  ...props
}: MacIconProps) {
  return (
    <MacIcon stroke="currentColor" strokeWidth={strokeWidth} pop={pop} {...props}>
      <path d="M3 13.2V9a2.5 2.5 0 0 1 2.5-2.5h1.9a1.5 1.5 0 0 0 1.25-.67l.75-1.16A1.5 1.5 0 0 1 10.65 4h2.7a1.5 1.5 0 0 1 1.25.67l.75 1.16a1.5 1.5 0 0 0 1.25.67h1.9A2.5 2.5 0 0 1 21 9v7.5a2.5 2.5 0 0 1-2.5 2.5H12.5" />
      <circle cx="12" cy="12.5" r="3.4" />
      <path d="M6.2 15.5v5.4" />
      <path d="M3.5 18.2h5.4" />
    </MacIcon>
  );
}
CameraPlus.displayName = 'CameraPlus';

/** Điện thoại liên hệ nội bộ 2.5D */
export const Phone = RetroPhone;

/** Xóa mục 2.5D */
export const Trash2 = RetroTrash2;

export const Copy = RetroCopy;
export const Save = RetroSave;
export const Download = RetroDownload;
export const Upload = RetroUpload;
export const RefreshCw = RetroRefreshCw;

/** Xoay ngược chiều kim đồng hồ 2.5D */
export const RotateCcw = RetroRotateCcw;

/** Xoay thuận chiều kim đồng hồ 2.5D */
export const RotateCw = RetroRotateCw;

export const Printer = RetroPrinter;

/** Lịch chọn ngày 2.5D */
export const Calendar = RetroCalendar;

/* --- Quyền riêng tư, hiển thị & xác thực --- */

export const Eye = RetroEye;
export const EyeOff = RetroEyeOff;
export const Lock = RetroLock;

/** Mở khóa tài khoản 2.5D */
export const Unlock = RetroUnlock;

export const LogOut = RetroLogOut;

/* --- Điều khiển phát, thông báo & giao diện --- */

export const Play = RetroPlay;
export const Pause = RetroPause;

/** Chuông nhắc hạn / cảnh báo 2.5D kèm tia sáng */
export const Bell = RetroBell;

/** Mặt trời — Chế độ sáng 2.5D */
export const Sun = RetroSun;

/** Đèn pin camera khi quét mã QR CCCD (Lucide: flashlight) */
export const Flashlight = createLucideMacIcon(LucideFlashlight, {
  displayName: 'Flashlight',
});

/** Mặt trăng — Chế độ tối 2.5D */
export const Moon = RetroMoon;

/** Hiệu ứng kính mờ / độ trong mờ 2.5D */
export const Blend = RetroBlend;

/** Hiệu ứng giao diện & chuyển động — Quả cầu kèm 3 vệt chuyển động chéo 45° chuẩn lưới quang học 24×24 */
export function MotionComet({ filled = false, ...props }: MacIconProps) {
  return (
    <MacIcon filled={filled} {...props}>
      <circle
        cx="15"
        cy="9"
        r="5.6"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
      <g stroke="currentColor">
        <path d="M3.4 13L8.2 8.2" />
        <path d="M3.8 20.2L10 14" />
        <path d="M11 20.6L15.8 15.8" />
      </g>
    </MacIcon>
  );
}
MotionComet.displayName = 'MotionComet';

export const Maximize2 = RetroMaximize2;
export const Minimize2 = RetroMinimize2;
export const ExternalLink = RetroExternalLink;
export const Clock = RetroClock;

/** Gửi email / tin nhắn nhắc hạn 2.5D */
export const Send = RetroSend;

/** Biểu tượng địa chỉ Email / hộp thư 2.5D */
export const Mail = RetroMail;

/** Biểu tượng tiêu đề cột bảng dữ liệu & ghim cột (chuẩn nét 1.75px) */
export const AlignLeft = createLucideMacIcon(LucideAlignLeft, { displayName: 'AlignLeft' });
export const ArrowLeftToLine = createLucideMacIcon(LucideArrowLeftToLine, {
  displayName: 'ArrowLeftToLine',
});
export const ArrowRightToLine = createLucideMacIcon(LucideArrowRightToLine, {
  displayName: 'ArrowRightToLine',
});
export const CircleDot = createLucideMacIcon(LucideCircleDot, { displayName: 'CircleDot' });
export const Hash = createLucideMacIcon(LucideHash, { displayName: 'Hash' });
export const PinOff = createLucideMacIcon(LucidePinOff, { displayName: 'PinOff' });
export const Type = createLucideMacIcon(LucideType, { displayName: 'Type' });

/** Chọn ảnh từ thư viện (Lucide: image) */
export const ImagePhoto = createLucideMacIcon(LucideImage, { displayName: 'ImagePhoto' });

/** Không thời hạn / vô hạn (Lucide: infinity) */
export const InfinityIcon = createLucideMacIcon(LucideInfinity, { displayName: 'InfinityIcon' });
