'use client';

import {
  LucideAlignLeft,
  LucideArrowDown,
  LucideArrowDownUp,
  LucideArrowLeft,
  LucideArrowLeftRight,
  LucideArrowLeftToLine,
  LucideArrowRight,
  LucideArrowRightToLine,
  LucideArrowUp,
  LucideBell,
  LucideBlend,
  LucideCalendar,
  LucideCheck,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronsDownUp,
  LucideChevronsLeft,
  LucideChevronsRight,
  LucideChevronsUpDown,
  LucideCircleDot,
  LucideCircleMinus,
  LucideClock,
  LucideCopy,
  LucideDownload,
  LucideEllipsis,
  LucideEllipsisVertical,
  LucideExternalLink,
  LucideEye,
  LucideEyeOff,
  LucideFlashlight,
  LucideHash,
  LucideImage,
  LucideInfinity,
  LucideListFilter,
  LucideLock,
  LucideLockOpen,
  LucideLogOut,
  LucideMail,
  LucideMaximize2,
  LucideMenu,
  LucideMinus,
  LucideMoon,
  LucidePanelLeft,
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucidePause,
  LucidePencil,
  LucidePhone,
  LucidePinOff,
  LucidePlay,
  LucidePlus,
  LucidePrinter,
  LucideRefreshCw,
  LucideRotateCcw,
  LucideRotateCw,
  LucideSave,
  LucideSearch,
  LucideSend,
  LucideSlidersHorizontal,
  LucideSquarePen,
  LucideSun,
  LucideTrash2,
  LucideType,
  LucideUpload,
  LucideX,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DEFAULT_ICON_STROKE_WIDTH,
  MacIcon,
  createLucideMacIcon,
  parseIconStrokeWidth,
  useMacIconPopRef,
  type MacIconProps,
} from './icon-base';

/* --- Cơ bản: thêm, giảm, đóng, xác nhận --- */

export const Plus = createLucideMacIcon(LucidePlus, { displayName: 'Plus' });
export const Minus = createLucideMacIcon(LucideMinus, { displayName: 'Minus' });
export const CircleMinus = createLucideMacIcon(LucideCircleMinus, { displayName: 'CircleMinus' });
export const X = createLucideMacIcon(LucideX, { displayName: 'X' });
export const Check = createLucideMacIcon(LucideCheck, { displayName: 'Check' });

/* --- Mũi tên & điều hướng --- */

export const ArrowUp = createLucideMacIcon(LucideArrowUp, { displayName: 'ArrowUp' });
export const ArrowDown = createLucideMacIcon(LucideArrowDown, { displayName: 'ArrowDown' });
export const ArrowLeft = createLucideMacIcon(LucideArrowLeft, { displayName: 'ArrowLeft' });
export const ArrowRight = createLucideMacIcon(LucideArrowRight, { displayName: 'ArrowRight' });
export const ArrowDownUp = createLucideMacIcon(LucideArrowDownUp, { displayName: 'ArrowDownUp' });
export const ArrowLeftRight = createLucideMacIcon(LucideArrowLeftRight, {
  displayName: 'ArrowLeftRight',
});
export const ChevronDown = createLucideMacIcon(LucideChevronDown, { displayName: 'ChevronDown' });
export const ChevronLeft = createLucideMacIcon(LucideChevronLeft, { displayName: 'ChevronLeft' });
export const ChevronRight = createLucideMacIcon(LucideChevronRight, {
  displayName: 'ChevronRight',
});
export const ChevronsLeft = createLucideMacIcon(LucideChevronsLeft, {
  displayName: 'ChevronsLeft',
});
export const ChevronsRight = createLucideMacIcon(LucideChevronsRight, {
  displayName: 'ChevronsRight',
});
export const ChevronsUpDown = createLucideMacIcon(LucideChevronsUpDown, {
  displayName: 'ChevronsUpDown',
});
export const ChevronsDownUp = createLucideMacIcon(LucideChevronsDownUp, {
  displayName: 'ChevronsDownUp',
});

/* --- Thanh điều hướng & thao tác danh sách --- */

export const Menu = createLucideMacIcon(LucideMenu, { displayName: 'Menu' });

/**
 * Đóng/mở thanh điều hướng bên (Lucide: panel-left).
 * Giữ tín hiệu tô cột trái mượt theo đúng tọa độ `rect(3,3,18,18,rx=2)` & `M9 3v18` của Lucide khi sidebar mở.
 */
export function PanelLeft({
  size,
  filled = false,
  pop = true,
  strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
  className,
  ref,
  ...props
}: MacIconProps) {
  const setRef = useMacIconPopRef(filled, pop, ref);

  return (
    <LucidePanelLeft
      ref={setRef}
      size={size}
      strokeWidth={parseIconStrokeWidth(strokeWidth)}
      data-filled={filled ? 'true' : undefined}
      aria-hidden={props['aria-label'] ? undefined : true}
      className={cn('shrink-0', className)}
      {...props}
    >
      <rect
        x="3.5"
        y="3.5"
        width="5.25"
        height="17"
        rx="1.5"
        fill="currentColor"
        stroke="none"
        className={cn(
          'origin-[3.5px_12px] transition-[opacity,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-opacity',
          filled ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
        )}
      />
    </LucidePanelLeft>
  );
}

export const PanelLeftClose = createLucideMacIcon(LucidePanelLeftClose, {
  displayName: 'PanelLeftClose',
});
export const PanelLeftOpen = createLucideMacIcon(LucidePanelLeftOpen, {
  displayName: 'PanelLeftOpen',
});

/** Menu thao tác thêm ngang (Lucide: ellipsis) */
export const MoreHorizontal = createLucideMacIcon(LucideEllipsis, {
  displayName: 'MoreHorizontal',
});

/** Menu thao tác thêm dọc (Lucide: ellipsis-vertical) */
export const MoreVertical = createLucideMacIcon(LucideEllipsisVertical, {
  displayName: 'MoreVertical',
});

/** Thanh trượt điều chỉnh giao diện / hiển thị (Lucide: sliders-horizontal) */
export const SlidersHorizontal = createLucideMacIcon(LucideSlidersHorizontal, {
  displayName: 'SlidersHorizontal',
});

/** Biểu tượng bộ lọc 3 thanh ngang chuẩn macOS / Apple HIG (Lucide: list-filter) */
export const Filter = createLucideMacIcon(LucideListFilter, {
  fillMode: 'stroke',
  activeStrokeDelta: 0.35,
  displayName: 'Filter',
});

/** Kính lúp tìm kiếm (Lucide: search) */
export const Search = createLucideMacIcon(LucideSearch, {
  displayName: 'Search',
});

/* --- Chỉnh sửa, phương tiện & tệp tin --- */

/** Chỉnh sửa hồ sơ / bản ghi (Lucide: square-pen) */
export const Edit = createLucideMacIcon(LucideSquarePen, { displayName: 'Edit' });

/** Bút chì chỉnh sửa nhanh (Lucide: pencil) */
export const Pencil = createLucideMacIcon(LucidePencil, { displayName: 'Pencil' });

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

/** Điện thoại liên hệ nội bộ (Lucide: phone) */
export const Phone = createLucideMacIcon(LucidePhone, { displayName: 'Phone' });

/** Xóa mục (Lucide: trash-2) */
export const Trash2 = createLucideMacIcon(LucideTrash2, { displayName: 'Trash2' });

export const Copy = createLucideMacIcon(LucideCopy, { displayName: 'Copy' });
export const Save = createLucideMacIcon(LucideSave, { displayName: 'Save' });
export const Download = createLucideMacIcon(LucideDownload, { displayName: 'Download' });
export const Upload = createLucideMacIcon(LucideUpload, { displayName: 'Upload' });
export const RefreshCw = createLucideMacIcon(LucideRefreshCw, { displayName: 'RefreshCw' });

/** Xoay ngược chiều kim đồng hồ −45° (Lucide: rotate-ccw) */
export const RotateCcw = createLucideMacIcon(LucideRotateCcw, { displayName: 'RotateCcw' });

/** Xoay thuận chiều kim đồng hồ +45° (Lucide: rotate-cw) */
export const RotateCw = createLucideMacIcon(LucideRotateCw, { displayName: 'RotateCw' });

export const Printer = createLucideMacIcon(LucidePrinter, { displayName: 'Printer' });

/** Lịch chọn ngày (Lucide: calendar) */
export const Calendar = createLucideMacIcon(LucideCalendar, { displayName: 'Calendar' });

/* --- Quyền riêng tư, hiển thị & xác thực --- */

export const Eye = createLucideMacIcon(LucideEye, { displayName: 'Eye' });
export const EyeOff = createLucideMacIcon(LucideEyeOff, { displayName: 'EyeOff' });
export const Lock = createLucideMacIcon(LucideLock, { displayName: 'Lock' });

/** Mở khóa tài khoản (Lucide: lock-open) */
export const Unlock = createLucideMacIcon(LucideLockOpen, { displayName: 'Unlock' });

export const LogOut = createLucideMacIcon(LucideLogOut, { displayName: 'LogOut' });

/* --- Điều khiển phát, thông báo & giao diện --- */

export const Play = createLucideMacIcon(LucidePlay, {
  fillMode: 'solid',
  displayName: 'Play',
});
export const Pause = createLucideMacIcon(LucidePause, {
  fillMode: 'solid',
  displayName: 'Pause',
});

/** Chuông nhắc hạn / cảnh báo — Tô đặc khi bật gửi Gmail (Lucide: bell) */
export const Bell = createLucideMacIcon(LucideBell, {
  fillMode: 'solid',
  displayName: 'Bell',
});

/** Mặt trời — Chế độ sáng (Lucide: sun) */
export const Sun = createLucideMacIcon(LucideSun, { displayName: 'Sun' });

/** Đèn pin camera khi quét mã QR CCCD (Lucide: flashlight) */
export const Flashlight = createLucideMacIcon(LucideFlashlight, {
  displayName: 'Flashlight',
});

/** Mặt trăng — Chế độ tối (Lucide: moon) */
export const Moon = createLucideMacIcon(LucideMoon, {
  fillMode: 'solid',
  displayName: 'Moon',
});

/** Hiệu ứng kính mờ / độ trong mờ (Lucide: blend) */
export const Blend = createLucideMacIcon(LucideBlend, { displayName: 'Blend' });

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

export const Maximize2 = createLucideMacIcon(LucideMaximize2, { displayName: 'Maximize2' });
export const ExternalLink = createLucideMacIcon(LucideExternalLink, {
  displayName: 'ExternalLink',
});
export const Clock = createLucideMacIcon(LucideClock, { displayName: 'Clock' });

/** Gửi email / tin nhắn nhắc hạn (Lucide: send) */
export const Send = createLucideMacIcon(LucideSend, { displayName: 'Send' });

/** Biểu tượng địa chỉ Email / hộp thư (Lucide: mail) */
export const Mail = createLucideMacIcon(LucideMail, { displayName: 'Mail' });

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
