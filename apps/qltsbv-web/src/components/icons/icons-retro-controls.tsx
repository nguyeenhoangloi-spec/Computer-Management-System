'use client';

import { cn } from '@/lib/utils';
import type { MacIconProps } from './icon-base';
import { RetroSvgFrame } from './icons-retro';

/* ============================================================================
 * Nhóm 1: Điều hướng khung ứng dụng, Top Bar, mũi tên & nút tròn NavIconButton
 * ============================================================================ */

/** Đóng/mở thanh điều hướng bên — Khung 2.5D nghiêng cân nét, cột trái tô dịu khi sidebar mở */
export function RetroPanelLeft({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--panel-left" viewBox="1.5 1.5 21.5 21.5" filled={filled} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4 4.5L20.4 3.3C21.1 3.25 21.6 3.7 21.6 4.4V19.7C21.6 20.4 21 20.9 20.3 20.8L4 19.7C3.4 19.65 3 19.2 3 18.6V5.6C3 5 3.4 4.55 4 4.5ZM4.2 5.6V18.3L8.8 18.6V5.3L4.2 5.6ZM10.1 5.2V18.7L19.6 19.3V4.6L10.1 5.2Z"
      />
      <g
        className={cn(
          'origin-[4px_12px] transition-[opacity,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-opacity',
          filled ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
        )}
      >
        <path d="M4.2 5.6L8.8 5.3V18.6L4.2 18.3Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M5.5 9.1L7.5 9M5.5 12.1L7.5 12M5.5 15.1L7.5 15" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </g>
    </RetroSvgFrame>
  );
}

/** Khung trượt phải — Mở biểu mẫu & chi tiết ở cạnh phải (2.5D cân nét đối xứng PanelLeft) */
export function RetroPanelRight({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--panel-right" viewBox="1.5 1.5 21.5 21.5" filled={filled} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4 4.5L20.4 3.3C21.1 3.25 21.6 3.7 21.6 4.4V19.7C21.6 20.4 21 20.9 20.3 20.8L4 19.7C3.4 19.65 3 19.2 3 18.6V5.6C3 5 3.4 4.55 4 4.5ZM4.2 5.6V18.3L14.4 19V4.9L4.2 5.6ZM15.7 4.8V19.1L19.6 19.3V4.6L15.7 4.8Z"
      />
      <g
        className={cn(
          'origin-[19.5px_12px] transition-[opacity,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-opacity',
          filled ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
        )}
      >
        <path d="M15.7 4.8L19.6 4.6V19.3L15.7 19.1Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M16.8 8.8L18.5 8.7M16.8 11.8L18.5 11.7M16.8 14.8L18.5 14.7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </g>
    </RetroSvgFrame>
  );
}

/** Thu gọn sidebar — Khung 2.5D kèm mũi tên thu trái */
export function RetroPanelLeftClose(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--panel-left" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4 4.5L20.6 3.1C21.3 3.05 21.8 3.5 21.8 4.2V19.9C21.8 20.6 21.2 21.1 20.5 21L4 19.8C3.4 19.75 3 19.3 3 18.7V5.6C3 5 3.4 4.55 4 4.5ZM4.3 5.7V18.1L8.9 18.4V5.3L4.3 5.7ZM10.3 5.2V18.5L19.4 19.2V4.5L10.3 5.2Z"
      />
      <path
        className="ql-retro-nudge-left"
        d="M16.2 9.4L13.1 12L16.2 14.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Mở rộng sidebar — Khung 2.5D kèm mũi tên mở phải */
export function RetroPanelLeftOpen(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--panel-right" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4 4.5L20.6 3.1C21.3 3.05 21.8 3.5 21.8 4.2V19.9C21.8 20.6 21.2 21.1 20.5 21L4 19.8C3.4 19.75 3 19.3 3 18.7V5.6C3 5 3.4 4.55 4 4.5ZM4.3 5.7V18.1L8.9 18.4V5.3L4.3 5.7ZM10.3 5.2V18.5L19.4 19.2V4.5L10.3 5.2Z"
      />
      <path
        className="ql-retro-nudge-right"
        d="M13.5 9.4L16.6 12L13.5 14.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Menu hamburger — 3 thanh 2.5D hơi nghiêng, trượt bậc thang khi hover */
export function RetroMenu(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--bars" viewBox="1.5 1.5 21 21" {...props}>
      <path className="ql-retro-bar-line ql-retro-bar-line--1" fill="currentColor" d="M3.6 6.4L20.4 5.2L20.2 7.5L3.6 8.3Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--2" fill="currentColor" d="M3.6 11.4L20.4 10.6L20.2 12.9L3.6 13.4Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--3" fill="currentColor" d="M3.6 16.4L20.4 16L20.2 18.3L3.6 18.4Z" />
    </RetroSvgFrame>
  );
}

/** Mũi tên kép lùi («) — Dùng cho NavIconButton & phân trang */
export function RetroChevronsLeft(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--chevrons-left" viewBox="2 2 20 20" {...props}>
      <path
        className="ql-retro-chev ql-retro-chev--1"
        fill="currentColor"
        d="M10.8 5.6L12.5 6.8L7.6 11.9L12.5 17.2L10.7 18.6L4.6 11.9Z"
      />
      <path
        className="ql-retro-chev ql-retro-chev--2"
        fill="currentColor"
        d="M16.9 5.3L18.7 6.5L13.7 11.9L18.7 17.4L16.8 18.9L10.7 11.9Z"
      />
    </RetroSvgFrame>
  );
}

/** Mũi tên kép tiến (») — Dùng cho NavIconButton & phân trang */
export function RetroChevronsRight(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--chevrons-right" viewBox="2 2 20 20" {...props}>
      <path
        className="ql-retro-chev ql-retro-chev--1"
        fill="currentColor"
        d="M7.2 5.3L13.3 11.9L7.2 18.9L5.3 17.4L10.3 11.9L5.3 6.5Z"
      />
      <path
        className="ql-retro-chev ql-retro-chev--2"
        fill="currentColor"
        d="M13.2 5.6L19.4 11.9L13.3 18.6L11.5 17.2L16.4 11.9L11.5 6.8Z"
      />
    </RetroSvgFrame>
  );
}

/** Mũi tên quay lại (←) — Top Bar & điều hướng cân nét */
export function RetroArrowLeft(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--arrow-left" viewBox="2 2 20 20" {...props}>
      <g className="ql-retro-nudge-left">
        <path
          d="M18.6 12H5.8M11.6 6.2L5.8 12L11.6 17.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Mũi tên đi tới (→) — Top Bar & điều hướng cân nét */
export function RetroArrowRight(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--arrow-right" viewBox="2 2 20 20" {...props}>
      <g className="ql-retro-nudge-right">
        <path
          d="M5.4 12H18.2M12.4 6.2L18.2 12L12.4 17.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Mũi tên đi lên (↑) — NavIconButton & lên tầng cân nét */
export function RetroArrowUp(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--arrow-up" viewBox="2 2 20 20" {...props}>
      <g className="ql-retro-nudge-up">
        <path
          d="M12 18.6V5.8M6.2 11.6L12 5.8L17.8 11.6"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Mũi tên đi xuống (↓) — NavIconButton & xuống tầng cân nét */
export function RetroArrowDown(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--arrow-down" viewBox="2 2 20 20" {...props}>
      <g className="ql-retro-nudge-down">
        <path
          d="M12 5.4V18.2M6.2 12.4L12 18.2L17.8 12.4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Menu thêm ngang (...) — 3 chấm khối 2.5D */
export function RetroMoreHorizontal(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--dots" viewBox="2 2 20 20" {...props}>
      <circle className="ql-retro-dot ql-retro-dot--1" cx="6.2" cy="12.2" r="1.85" fill="currentColor" />
      <circle className="ql-retro-dot ql-retro-dot--2" cx="12" cy="11.9" r="1.95" fill="currentColor" />
      <circle className="ql-retro-dot ql-retro-dot--3" cx="17.8" cy="11.6" r="2.05" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Menu thêm dọc (⋮) — 3 chấm khối 2.5D */
export function RetroMoreVertical(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--dots" viewBox="2 2 20 20" {...props}>
      <circle className="ql-retro-dot ql-retro-dot--1" cx="12.2" cy="6.2" r="1.85" fill="currentColor" />
      <circle className="ql-retro-dot ql-retro-dot--2" cx="12" cy="12" r="1.95" fill="currentColor" />
      <circle className="ql-retro-dot ql-retro-dot--3" cx="11.8" cy="17.8" r="2.05" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/* ============================================================================
 * Nhóm 2: Chuyển chế độ xem (View Switcher), Bộ lọc & Tùy chỉnh hiển thị
 * ============================================================================ */

/** Danh sách dọc — 3 dấu chấm + 3 thanh ngang 2.5D hơi nghiêng (khớp LayoutGrid) */
export function RetroList(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--bars" viewBox="1.5 1.5 21 21" {...props}>
      <circle className="ql-retro-bar-line ql-retro-bar-line--1" cx="4.8" cy="6.8" r="1.4" fill="currentColor" />
      <path className="ql-retro-bar-line ql-retro-bar-line--1" fill="currentColor" d="M8.5 5.9L20.5 4.9L20.3 7.2L8.5 7.8Z" />
      <circle className="ql-retro-bar-line ql-retro-bar-line--2" cx="4.8" cy="12.1" r="1.45" fill="currentColor" />
      <path className="ql-retro-bar-line ql-retro-bar-line--2" fill="currentColor" d="M8.5 11.2L20.5 10.6L20.3 12.9L8.5 13.2Z" />
      <circle className="ql-retro-bar-line ql-retro-bar-line--3" cx="4.8" cy="17.4" r="1.5" fill="currentColor" />
      <path className="ql-retro-bar-line ql-retro-bar-line--3" fill="currentColor" d="M8.5 16.5L20.5 16.3L20.3 18.6L8.5 18.6Z" />
    </RetroSvgFrame>
  );
}

/** Chế độ bảng — Khung bảng 2.5D nghiêng + chia hàng cột */
export function RetroTable2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.8 4.4L20.8 3.1C21.4 3.05 21.8 3.5 21.8 4.1V19.9C21.8 20.5 21.3 21 20.7 20.9L3.8 19.6C3.2 19.55 2.8 19.1 2.8 18.5V5.5C2.8 4.9 3.2 4.45 3.8 4.4ZM4.1 5.6V9.2L19.4 8.4V4.5L4.1 5.6ZM4.1 10.6V17.9L9.8 18.3V10.3L4.1 10.6ZM11.2 10.2V18.4L19.4 19V9.8L11.2 10.2Z"
      />
    </RetroSvgFrame>
  );
}

/** Mật độ 3 hàng ngang — Khung 2.5D chia 3 hàng */
export function RetroRows3(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--bars" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path className="ql-retro-bar-line ql-retro-bar-line--1" fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.4 4.4L21 3.1V8.4L3.4 9.2Z M4.5 5.4V7.9L19 7.3V4.4Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--2" fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.4 10.4L21 9.6V14.8L3.4 15.2Z M4.5 11.4V13.9L19 13.6V10.8Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--3" fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3.4 16.4L21 16V21.1L3.4 21.1Z M4.5 17.4V19.8L19 19.8V17.2Z" />
    </RetroSvgFrame>
  );
}

/** Hiển thị 3 cột dọc — Khung 2.5D chia 3 cột */
export function RetroColumns3(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.6 4.5L21 3.1C21.6 3.05 22 3.5 22 4.1V20.1C22 20.7 21.5 21.1 20.9 21L3.6 19.6C3 19.55 2.6 19.1 2.6 18.5V5.6C2.6 5 3 4.55 3.6 4.5ZM3.9 5.7V17.9L8.3 18.2V5.3L3.9 5.7ZM9.7 5.2V18.3L14.2 18.7V4.9L9.7 5.2ZM15.6 4.8V18.8L19.6 19.1V4.5L15.6 4.8Z"
      />
    </RetroSvgFrame>
  );
}

/** Cây thư mục phân cấp — Nhánh cây + 2 thư mục 2.5D */
export function RetroFolderTree(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fill="currentColor" d="M3.8 4.2H5.6V17.4H10.6V19.1H3.8ZM5.2 8.4H10.6V10.1H5.2Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M11 4.4L15 4L16.3 5.3L21.2 4.9V11.6L11 12.2Z M12.2 5.6V10.6L19.2 10.2V6.1L15.7 6.4L14.4 5.3Z" />
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M11 13.9L15 13.5L16.3 14.8L21.2 14.4V21.1L11 21.6Z M12.2 15.1V20L19.2 19.7V15.6L15.7 15.9L14.4 14.8Z" />
    </RetroSvgFrame>
  );
}

/** Mô hình 3D — Khối lập phương phối cảnh 2.5D */
export function RetroCube3D(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.1 2.4L21.1 6.9V17.2L12.1 21.9L3.3 17.1V7.1L12.1 2.4ZM12.1 4.1L5.2 7.7L12 11.2L18.9 7.6L12.1 4.1ZM4.6 9.1V15.9L11.2 19.4V12.5L4.6 9.1ZM12.8 12.5V19.4L19.1 16.1V9.2L12.8 12.5Z"
      />
    </RetroSvgFrame>
  );
}

/** Bộ lọc 3 thanh ngang bậc thang 2.5D (ngay cạnh ô Tìm kiếm) */
export function RetroFilter(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--bars" viewBox="1.5 1.5 21 21" {...props}>
      <path className="ql-retro-bar-line ql-retro-bar-line--1" fill="currentColor" d="M3.2 6.5L20.8 5.2L20.6 7.6L3.4 8.5Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--2" fill="currentColor" d="M6.2 11.7L18.2 10.9L18 13.3L6.4 13.8Z" />
      <path className="ql-retro-bar-line ql-retro-bar-line--3" fill="currentColor" d="M9.4 16.8L15.4 16.4L15.2 18.8L9.5 18.9Z" />
    </RetroSvgFrame>
  );
}

/** Thanh trượt tùy chỉnh hiển thị — 3 thanh 2.5D + núm trượt dịch chuyển khi hover */
export function RetroSlidersHorizontal(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--sliders" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fill="currentColor" d="M3.4 6.5L20.8 5.4L20.6 7.2L3.5 8.1Z" opacity="0.55" />
      <path fill="currentColor" d="M3.4 11.9L20.8 11.2L20.6 13L3.5 13.5Z" opacity="0.55" />
      <path fill="currentColor" d="M3.4 17.3L20.8 17L20.6 18.8L3.5 18.9Z" opacity="0.55" />
      <path className="ql-retro-knob ql-retro-knob--1" fill="currentColor" d="M12.6 3.7L16.3 3.4V9.1L12.6 9.3Z" />
      <path className="ql-retro-knob ql-retro-knob--2" fill="currentColor" d="M7.2 9.4L10.9 9.2V14.9L7.2 15.1Z" />
      <path className="ql-retro-knob ql-retro-knob--3" fill="currentColor" d="M14.2 14.9L17.9 14.8V20.5L14.2 20.6Z" />
    </RetroSvgFrame>
  );
}

/* ============================================================================
 * Nhóm 3: Thao tác chính trên Toolbar, Bảng & Dialog
 * ============================================================================ */

/** Thêm mới (+) — Dấu cộng cân nét, xoay nhẹ 90° khi hover */
export function RetroPlus(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--plus" viewBox="2 2 20 20" {...props}>
      <g className="ql-retro-plus-body">
        <path
          d="M12 5.2V18.8M5.2 12H18.8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Thu nhỏ / Giảm (−) — Thanh ngang cân nét khớp `Plus` */
export function RetroMinus(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="2 2 20 20" {...props}>
      <path d="M5.2 12H18.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Phát / Tiếp tục tự động làm mới — Tam giác khối 2.5D (hỗ trợ `filled`) */
export function RetroPlay({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" filled={filled} {...props}>
      {filled ? (
        <path fill="currentColor" d="M6.4 4.1L20.1 11.7L6.4 20.3Z" />
      ) : (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M6.4 4.1L20.1 11.7L6.4 20.3V4.1ZM7.8 6.4V17.7L17.1 11.9L7.8 6.4Z"
        />
      )}
    </RetroSvgFrame>
  );
}

/** Tạm dừng tự động làm mới — 2 thanh dọc khối 2.5D (hỗ trợ `filled`) */
export function RetroPause({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" filled={filled} {...props}>
      {filled ? (
        <>
          <path fill="currentColor" d="M5.4 4.5L10.3 3.9V20.2L5.4 19.8Z" />
          <path fill="currentColor" d="M13.8 3.6L19.1 3V20.8L13.8 20.4Z" />
        </>
      ) : (
        <>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill="currentColor"
            d="M5.4 4.5L10.3 3.9V20.2L5.4 19.8V4.5ZM6.7 5.7V18.4L8.6 18.6V5.4L6.7 5.7Z"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill="currentColor"
            d="M13.8 3.6L19.1 3V20.8L13.8 20.4V3.6ZM15.1 4.8V19L17.2 19.2V4.5L15.1 4.8Z"
          />
        </>
      )}
    </RetroSvgFrame>
  );
}

/** Hiệu ứng kính mờ / Độ trong mờ — 2 vòng giao nhau 2.5D */
export function RetroBlend(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.6 3.1C13.2 2.7 16.2 5.4 16.2 9.2C16.2 13 13 15.8 9.4 15.4C6.1 15 3.8 12.4 3.8 9.2C3.8 5.9 6.3 3.4 9.6 3.1ZM9.2 4.4C6.7 4.6 5 6.6 5 9C5 11.4 6.7 13.4 9.2 13.6C12 13.8 14.3 11.7 14.3 8.9C14.3 6.1 12 4.1 9.2 4.4Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M14.7 8.4C18.3 8 21.3 10.7 21.3 14.5C21.3 18.3 18.1 21.1 14.5 20.7C11.2 20.3 8.9 17.7 8.9 14.5C8.9 11.2 11.4 8.7 14.7 8.4ZM14.3 9.7C11.8 9.9 10.1 11.9 10.1 14.3C10.1 16.7 11.8 18.7 14.3 18.9C17.1 19.1 19.4 17 19.4 14.2C19.4 11.4 17.1 9.4 14.3 9.7Z"
      />
    </RetroSvgFrame>
  );
}

/** Điện thoại liên hệ nội bộ 2.5D */
export function RetroPhone(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M6.4 3.4L9.9 2.9L11.7 8.2L9.2 10.1C10.2 12.1 11.8 13.8 13.8 14.9L15.9 12.6L21.3 14.6L20.5 19.4C20.3 20.5 19.3 21.3 18.1 21.2C10.6 20.4 4.1 13.8 3.6 6.2C3.5 4.8 4.8 3.6 6.4 3.4ZM6.5 4.9C5.6 5 5 5.6 5.1 6.5C5.6 12.7 10.8 18.2 17.3 19.1C18.1 19.2 18.7 18.7 18.8 17.9L19.2 15.7L16.3 14.6L14.3 16.8C11.3 15.4 8.7 12.8 7.3 9.7L9.6 7.8L8.6 4.7Z"
      />
    </RetroSvgFrame>
  );
}

/** Chỉnh sửa hồ sơ — Ô khung 2.5D kèm bút chì viết */
export function RetroEdit(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pencil" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M4.2 5.4L12.2 4.7V6.4L5.5 7V18.4L17.1 19.2V12.2L19.3 11.4V20.1C19.3 20.8 18.8 21.2 18.1 21.1L4.2 20C3.6 19.95 3.2 19.5 3.2 18.9V6.5C3.2 5.9 3.6 5.45 4.2 5.4Z"
      />
      <g className="ql-retro-pencil-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M16.9 2.6L21.5 6.8L12.2 15.8L8.1 16.4L9 12L16.9 2.6ZM16.8 4.4L10.5 12.1L10.1 14.3L12.1 14L19.1 7.2L16.8 4.4Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Bút chì chỉnh sửa nhanh 2.5D — nghiêng viết khi hover */
export function RetroPencil(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pencil" viewBox="1.5 1.3 22 22" {...props}>
      <g className="ql-retro-pencil-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M16.2 2.5L21.7 7.3L9.2 19.6L4.2 20.3L5.4 14.9L16.2 2.5ZM16.1 4.3L14.3 6.3L17.3 9L19.2 7.2L16.1 4.3ZM13.2 7.5L6.7 15.1L6 18.2L8.9 17.8L16.2 10.2L13.2 7.5Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Xóa mục — Thùng rác 2.5D nghiêng, nắp bật nhẹ khi hover */
export function RetroTrash2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--trash" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-trash-lid">
        <path fill="currentColor" d="M8.6 3.5L15.4 2.8V5.1L21 4.6L20.8 6.8L3.4 8L3.6 5.9L8.6 5.5ZM10.1 4.4V5.3L13.9 5V4.1Z" />
      </g>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M5.1 8.4L19.2 7.4L18.1 20.8C18 21.4 17.5 21.8 16.9 21.7L6.5 20.8C5.9 20.75 5.5 20.3 5.4 19.7L5.1 8.4ZM6.6 9.5L7.1 19L16.2 19.7L17.1 8.8L6.6 9.5Z"
      />
      <path d="M9.8 11.4V17.4M14 11.1V17.6" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    </RetroSvgFrame>
  );
}

/** Sao chép — 2 trang xếp chồng 2.5D, tách nhẹ khi hover */
export function RetroCopy(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--copy" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M4.2 4.4L14.4 3.4V5.2L5.5 6V16.1H3.4V5.4C3.4 4.8 3.7 4.45 4.2 4.4Z"
      />
      <path
        className="ql-retro-copy-front"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M8.4 7.7L20.4 6.6C21 6.55 21.5 7 21.5 7.6V20.5C21.5 21.1 21 21.6 20.3 21.5L8.4 20.5C7.8 20.45 7.4 20 7.4 19.4V8.8C7.4 8.2 7.8 7.75 8.4 7.7ZM8.8 8.9V18.9L19.1 19.7V8L8.8 8.9Z"
      />
    </RetroSvgFrame>
  );
}

/** Lưu thay đổi — Đĩa mềm 2.5D nghiêng */
export function RetroSave(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.3 4.2L16.3 3L21 7.4V20.3C21 20.9 20.5 21.4 19.9 21.3L4.3 20C3.7 19.95 3.3 19.5 3.3 18.9V5.3C3.3 4.7 3.7 4.25 4.3 4.2ZM4.7 5.4V18.2L7.2 18.4V13.4L16.8 13.7V19.2L18.7 19.4V8.2L15.6 5.1V9.6L7.5 10V5.2L4.7 5.4ZM8.8 5V8.6L14.3 8.3V4.5L8.8 5ZM8.6 14.7V18.5L15.4 19.1V15L8.6 14.7Z"
      />
    </RetroSvgFrame>
  );
}

/** Tải xuống — Khay 2.5D + mũi tên nhấn xuống khi hover */
export function RetroDownload(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--download" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-download-arrow">
        <path fill="currentColor" d="M10.8 3.2L13.2 3V12.2L16.3 9.4L17.8 10.9L12 16.5L6.4 11.1L7.8 9.6L10.8 12.2Z" />
      </g>
      <path
        fill="currentColor"
        d="M3.6 14.8H5.5V18.4L18.6 19.1V14.4H20.8V20.2C20.8 20.8 20.3 21.3 19.6 21.2L4.5 20.3C3.9 20.25 3.6 19.8 3.6 19.2Z"
      />
    </RetroSvgFrame>
  );
}

/** Tải lên — Khay 2.5D + mũi tên nâng lên khi hover */
export function RetroUpload(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--upload" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-upload-arrow">
        <path fill="currentColor" d="M12 2.9L17.8 8.6L16.3 10.1L13.2 7.2V16.2L10.8 16.1V7.2L7.8 10L6.4 8.5Z" />
      </g>
      <path
        fill="currentColor"
        d="M3.6 14.8H5.5V18.4L18.6 19.1V14.4H20.8V20.2C20.8 20.8 20.3 21.3 19.6 21.2L4.5 20.3C3.9 20.25 3.6 19.8 3.6 19.2Z"
      />
    </RetroSvgFrame>
  );
}

/** In ấn — Máy in 2.5D nghiêng */
export function RetroPrinter(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M6.8 3.6L17.6 2.7V8.4L6.8 9.1Z M8.1 4.7V7.8L15.8 7.3V4.1Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.8 8.7L20.8 7.5C21.4 7.45 21.9 7.9 21.9 8.5V16.8C21.9 17.4 21.4 17.8 20.8 17.8H17.8V21.4L6.6 20.6V17.4L3.8 17.2C3.2 17.15 2.8 16.7 2.8 16.1V9.8C2.8 9.2 3.2 8.75 3.8 8.7ZM4.2 9.9V15.5L6.6 15.7V13.4L17.8 13.7V16.1H19.6V9L4.2 9.9ZM8 14.8V19.1L15.9 19.7V15.1L8 14.8Z"
      />
    </RetroSvgFrame>
  );
}

/** Làm mới (RefreshCw) — Vòng mũi tên ngược chiều kim đồng hồ 2.5D, khớp 100% WAAPI của RefreshSpinIcon */
export function RetroRefreshCw(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--refresh" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-refresh-rotor">
        <path
          fill="currentColor"
          d="M12.2 3.1C16.1 2.7 19.5 4.9 20.8 8.4L18.5 9.1C17.5 6.5 15.1 4.9 12.1 5.2C9.6 5.4 7.6 6.9 6.6 9.1L9.2 9.4L3.9 11.8L3.1 6.4L5.1 7.8C6.6 5 9.2 3.4 12.2 3.1Z"
        />
        <path
          fill="currentColor"
          d="M20.3 12.2L21.1 17.6L19.1 16.2C17.6 19 15 20.7 11.9 21C8 21.4 4.6 19.1 3.3 15.6L5.6 14.9C6.6 17.5 9 19.1 12 18.8C14.5 18.6 16.6 17.1 17.6 14.9L15 14.6Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Xoay ngược chiều kim đồng hồ 2.5D */
export function RetroRotateCcw(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--rotate-ccw" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-ccw-rotor">
        <path
          fill="currentColor"
          d="M12.4 3.2C17.4 2.7 21.6 6.5 21.6 12C21.6 17.6 17.2 21.4 12.1 20.8C8.6 20.4 5.9 17.9 5 14.5L7.1 14.2C7.8 16.6 9.8 18.4 12.1 18.6C15.9 19 19.1 16 19.1 11.7C19.1 7.4 15.9 4.5 12.2 4.9C9.8 5.1 7.8 6.5 6.8 8.6L9.4 8.8L4.2 11.3L3.4 5.9L5.3 7.3C6.8 4.9 9.4 3.5 12.4 3.2Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Xoay thuận chiều kim đồng hồ 2.5D */
export function RetroRotateCw(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--rotate-cw" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-cw-rotor">
        <path
          fill="currentColor"
          d="M11.6 3.2C14.6 3.5 17.2 4.9 18.7 7.3L20.6 5.9L19.8 11.3L14.6 8.8L17.2 8.6C16.2 6.5 14.2 5.1 11.8 4.9C8.1 4.5 4.9 7.4 4.9 11.7C4.9 16 8.1 19 11.9 18.6C14.2 18.4 16.2 16.6 16.9 14.2L19 14.5C18.1 17.9 15.4 20.4 11.9 20.8C6.8 21.4 2.4 17.6 2.4 12C2.4 6.5 6.6 2.7 11.6 3.2Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Khóa — Ổ khóa 2.5D nghiêng, lắc nhẹ khi hover */
export function RetroLock(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--alert" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.7C15 2.4 17.2 4.3 17.2 7.2V9.3L19.5 9.1C20.2 9.05 20.7 9.5 20.7 10.2V20.4C20.7 21.1 20.1 21.5 19.4 21.4L5.2 20.4C4.6 20.35 4.1 19.9 4.1 19.3V10.9C4.1 10.3 4.6 9.85 5.2 9.8L7.4 9.6V7.8C7.4 4.9 9.4 3 12.2 2.7ZM11.9 4.3C10 4.5 8.9 5.8 8.9 7.8V9.5L15.1 9.1V7.3C15.1 5.3 13.8 4.1 11.9 4.3ZM5.4 11V18.8L18.3 19.6V10.5L5.4 11Z"
      />
      <circle cx="11.9" cy="14.9" r="1.55" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Mở khóa — Ổ khóa bật càng 2.5D */
export function RetroUnlock(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 2.7C14.7 2.4 16.8 3.9 17.1 6.4L15 6.8C14.8 5.2 13.6 4.2 11.9 4.4C10 4.6 8.9 5.8 8.9 7.8V9.6L19.5 9.1C20.2 9.05 20.7 9.5 20.7 10.2V20.4C20.7 21.1 20.1 21.5 19.4 21.4L5.2 20.4C4.6 20.35 4.1 19.9 4.1 19.3V10.9C4.1 10.3 4.6 9.85 5.2 9.8L7.4 9.7V7.8C7.4 4.9 9.4 3 12.2 2.7ZM5.4 11V18.8L18.3 19.6V10.5L5.4 11Z"
      />
      <circle cx="11.9" cy="14.9" r="1.55" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Đăng xuất — Khung cửa 2.5D + mũi tên trượt phải */
export function RetroLogOut(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--arrow-right" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M4.6 4L12.6 3.2V5.1L5.8 5.7V18.5L12.6 19.1V21.1L4.6 20.3C4 20.25 3.6 19.8 3.6 19.2V5.1C3.6 4.5 4 4.05 4.6 4Z"
      />
      <g className="ql-retro-nudge-right">
        <path fill="currentColor" d="M15.4 7L21.5 12L15.4 17.2L13.9 15.8L17.4 12.9H9.5V10.9H17.4L13.9 8.3Z" />
      </g>
    </RetroSvgFrame>
  );
}

/** Xem / Hiện mật khẩu — Con mắt 2.5D lệch dày */
export function RetroEye(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.2 5.4C16.9 5 20.5 8.2 22 11.9C20.4 15.8 16.7 18.8 12 18.4C7.5 18 4.1 15.2 2.6 12C4.2 8.4 7.7 5.8 12.2 5.4ZM11.9 7C8.4 7.3 5.7 9.4 4.4 12C5.7 14.4 8.4 16.4 11.8 16.7C15.5 17 18.4 14.7 19.8 11.9C18.4 9.2 15.5 6.7 11.9 7Z"
      />
      <circle cx="12" cy="11.9" r="2.7" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Ẩn mật khẩu — Con mắt gạch chéo 2.5D */
export function RetroEyeOff(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M12.2 5.4C16.9 5 20.5 8.2 22 11.9C21.1 14 19.6 15.8 17.8 17L16.3 15.5C17.8 14.6 19 13.4 19.8 11.9C18.4 9.2 15.5 6.7 11.9 7C11 7.1 10.2 7.3 9.4 7.6L8 6.2C9.3 5.7 10.7 5.5 12.2 5.4ZM5.4 9.1L6.9 10.6C5.9 11.1 5.1 11.5 4.4 12C5.7 14.4 8.4 16.4 11.8 16.7C12.7 16.8 13.5 16.7 14.3 16.5L15.7 17.9C14.5 18.3 13.3 18.5 12 18.4C7.5 18 4.1 15.2 2.6 12C3.3 10.8 4.3 9.9 5.4 9.1Z"
      />
      <path fill="currentColor" d="M3.6 4.8L5 3.4L20.8 19.2L19.3 20.7Z" />
    </RetroSvgFrame>
  );
}

/** Chế độ sáng — Mặt trời 2.5D, xoay tia nhẹ khi hover */
export function RetroSun(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--sun" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-sun-rays">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M12.1 7.3C14.9 7.1 17 9.1 17 12C17 14.9 14.8 17 12 16.8C9.4 16.6 7.5 14.6 7.5 12C7.5 9.4 9.5 7.5 12.1 7.3ZM11.9 8.7C10.2 8.8 9 10.1 9 11.9C9 13.7 10.2 15 11.9 15.1C13.8 15.2 15.1 13.8 15.1 11.9C15.1 10 13.7 8.6 11.9 8.7Z"
        />
        <path
          d="M12 2.7V4.9M12 19.1V21.3M4.9 5.1L6.5 6.7M17.5 17.4L19.1 19M2.7 12H4.9M19.1 12H21.3M4.9 19L6.5 17.4M17.5 6.7L19.1 5.1"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Chế độ tối — Trăng khuyết 2.5D (hỗ trợ `filled`), nghiêng nhẹ khi hover */
export function RetroMoon({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--moon" viewBox="1.5 1.5 21.5 21.5" filled={filled} {...props}>
      <g className="ql-retro-moon-body">
        {filled ? (
          <path
            fill="currentColor"
            d="M13.3 3.1C9.8 4.4 8.2 8.4 9.8 12.1C11.2 15.2 14.6 16.9 18 16.1C19 15.9 19.9 15.4 20.6 14.8C19.6 18.8 15.9 21.4 11.6 21C6.5 20.5 3.1 16.2 3.5 11.2C3.9 6.5 7.9 3.1 13.3 3.1Z"
          />
        ) : (
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill="currentColor"
            d="M13.3 3.1C10 4.5 8.5 8.4 10 12C11.4 15.2 14.8 16.8 18.2 16C19.1 15.8 19.9 15.4 20.6 14.8C19.6 18.8 15.9 21.4 11.6 21C6.5 20.5 3.1 16.2 3.5 11.2C3.9 6.5 7.9 3.1 13.3 3.1ZM10.4 5.1C7.1 6.1 5 8.9 4.9 12.1C4.8 15.6 7.5 18.5 11.2 18.9C13.9 19.2 16.5 18.1 18 16.2C14.1 16.5 10.6 14.4 9.1 10.9C8.3 8.9 8.8 6.7 10.4 5.1Z"
          />
        )}
      </g>
    </RetroSvgFrame>
  );
}

/** Gửi email / tin nhắn — Máy bay giấy 2.5D phóng lên khi hover */
export function RetroSend(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--plane" viewBox="1.8 1.2 21.2 21.2" {...props}>
      <g className="ql-retro-plane-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M21.8 2.4L3.8 10.8L8.8 13.8L11.4 20.6L15.1 16.5L18.8 18.5L21.8 2.4ZM19 5.5L9.7 12.5L6.5 10.7L19 5.5ZM18.8 7.5L17.2 15.8L14.4 14.3L11.9 17.1L10.7 13.6L18.8 7.5Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Hộp thư / Email — Phong bì 2.5D nghiêng */
export function RetroMail(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M3.6 5.6L20.8 4.2C21.5 4.15 22 4.6 22 5.3V18.7C22 19.4 21.4 19.9 20.7 19.8L3.6 18.6C3 18.55 2.6 18.1 2.6 17.5V6.7C2.6 6.1 3 5.65 3.6 5.6ZM4 6.8V16.8L19.4 17.8V5.7L4 6.8Z"
      />
      <path
        d="M4.2 7.2L11.9 12.6L19.5 6.3"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </RetroSvgFrame>
  );
}

/** Lịch chọn ngày — Tờ lịch 2.5D nghiêng kèm 2 ghim trên */
export function RetroCalendar(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fill="currentColor" d="M7.6 3.1L9.2 2.9V6.2L7.6 6.4ZM15.2 2.4L16.9 2.2V5.6L15.2 5.8Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M4.1 5.6L20.6 4.2C21.2 4.15 21.7 4.6 21.7 5.2V20.1C21.7 20.7 21.2 21.2 20.5 21.1L4.1 19.9C3.5 19.85 3.1 19.4 3.1 18.8V6.7C3.1 6.1 3.5 5.65 4.1 5.6ZM4.4 9.7V18.2L19.3 19.2V8.8L4.4 9.7ZM4.4 6.8V8.4L19.3 7.5V5.6L4.4 6.8Z"
      />
      <circle cx="8.6" cy="13.8" r="1.15" fill="currentColor" />
      <circle cx="12.2" cy="13.6" r="1.15" fill="currentColor" />
      <circle cx="15.8" cy="13.4" r="1.15" fill="currentColor" />
    </RetroSvgFrame>
  );
}

/** Đồng hồ — Vòng tròn 2.5D lệch dày + kim đồng hồ */
export function RetroClock(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--history" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M12.3 2.7C17.5 2.1 21.9 6.1 21.9 11.9C21.9 17.7 17.2 21.8 11.9 21.1C7.2 20.6 3.9 16.7 3.9 12.1C3.9 7.4 7.4 3.3 12.3 2.7ZM11.6 4.1C7.8 4.5 5 7.7 5 11.5C5 15.2 7.8 18.4 11.6 18.7C15.8 19.1 19.2 15.8 19.2 11.3C19.2 6.8 15.8 3.7 11.6 4.1Z"
      />
      <g className="ql-retro-clock-rotor">
        <path
          d="M12 7.4V12L15.4 13.8"
          stroke="currentColor"
          strokeWidth="1.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Đánh dấu / Bộ lọc đã lưu — Bookmark 2.5D nghiêng (hỗ trợ `filled`) */
export function RetroBookmark({ filled = false, ...props }: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.3 21.8 21.8" filled={filled} {...props}>
      {filled ? (
        <path
          fill="currentColor"
          d="M6.1 3.9L19.1 2.4V21.8L12.1 17.2L6.1 20.4Z"
        />
      ) : (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M6.1 3.9L19.1 2.4V21.8L12.1 17.2L6.1 20.4V3.9ZM7.3 5V18.1L12.1 15.4L17 18.6V4.1L7.3 5Z"
        />
      )}
    </RetroSvgFrame>
  );
}

/** Mở liên kết ngoài — Khung 2.5D + mũi tên vươn góc trên phải */
export function RetroExternalLink(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--plane" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M4.4 5.4L11.6 4.8V6.6L5.6 7.1V18.4L17.1 19.2V12.5H19.2V20.2C19.2 20.8 18.7 21.2 18 21.1L4.4 20.1C3.8 20.05 3.4 19.6 3.4 19V6.5C3.4 5.9 3.8 5.45 4.4 5.4Z"
      />
      <g className="ql-retro-plane-body">
        <path fill="currentColor" d="M13.8 3.2L21.2 2.7V10.1L19.1 9.9V6.2L12.1 13.1L10.7 11.7L17.6 4.8H13.8Z" />
      </g>
    </RetroSvgFrame>
  );
}

/** Bàn giao / Cho mượn thiết bị — 2 mũi tên trao – nhận 2.5D nghiêng lệch chiều */
export function RetroArrowLeftRight(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--handover" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <g className="ql-retro-nudge-right">
        <path
          fill="currentColor"
          d="M4.2 8.1L16.3 7.3L14.1 4.9L15.6 3.5L20.5 8.1L15.7 13L14.2 11.6L16.4 9.2L4.2 10Z"
        />
      </g>
      <g className="ql-retro-nudge-left">
        <path
          fill="currentColor"
          d="M20.2 15.6L8.1 16.4L10.3 18.8L8.8 20.2L3.9 15.6L8.7 10.7L10.2 12.1L8 14.5L20.2 13.7Z"
        />
      </g>
    </RetroSvgFrame>
  );
}

/** Phóng to toàn màn hình — 2 mũi tên đối góc 2.5D */
export function RetroMaximize2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path fill="currentColor" d="M14 3.2L21.2 2.7V9.9L19.1 9.7V6.2L14 11.2L12.6 9.8L17.6 4.9H14Z" />
      <path fill="currentColor" d="M10.4 12.6L11.8 14L6.8 19H10.4V20.9L3.2 21.3V14.1L5.2 14.3V17.6Z" />
    </RetroSvgFrame>
  );
}

/** Thu nhỏ khỏi toàn màn hình — 2 mũi tên hướng tâm 2.5D đồng bộ với Maximize2 */
export function RetroMinimize2(props: MacIconProps) {
  return (
    <RetroSvgFrame variantClass="ql-retro-icon--pop" viewBox="1.5 1.5 21.5 21.5" {...props}>
      <path
        fill="currentColor"
        d="M20.4 10.8H13.2V3.6L15.2 3.8V7.4L20 2.6L21.4 4L16.6 8.8H20.2Z"
      />
      <path
        fill="currentColor"
        d="M3.6 13.2H10.8V20.4L8.8 20.2V16.6L4 21.4L2.6 20L7.4 15.2H3.8Z"
      />
    </RetroSvgFrame>
  );
}

RetroPanelLeft.displayName = 'PanelLeft';
RetroPanelRight.displayName = 'PanelRight';
RetroPanelLeftClose.displayName = 'PanelLeftClose';
RetroPanelLeftOpen.displayName = 'PanelLeftOpen';
RetroMenu.displayName = 'Menu';
RetroChevronsLeft.displayName = 'ChevronsLeft';
RetroChevronsRight.displayName = 'ChevronsRight';
RetroArrowLeft.displayName = 'ArrowLeft';
RetroArrowRight.displayName = 'ArrowRight';
RetroArrowUp.displayName = 'ArrowUp';
RetroArrowDown.displayName = 'ArrowDown';
RetroMoreHorizontal.displayName = 'MoreHorizontal';
RetroMoreVertical.displayName = 'MoreVertical';
RetroList.displayName = 'List';
RetroTable2.displayName = 'Table2';
RetroRows3.displayName = 'Rows3';
RetroColumns3.displayName = 'Columns3';
RetroFolderTree.displayName = 'FolderTree';
RetroCube3D.displayName = 'Cube3D';
RetroFilter.displayName = 'Filter';
RetroSlidersHorizontal.displayName = 'SlidersHorizontal';
RetroPlus.displayName = 'Plus';
RetroMinus.displayName = 'Minus';
RetroPlay.displayName = 'Play';
RetroPause.displayName = 'Pause';
RetroBlend.displayName = 'Blend';
RetroPhone.displayName = 'Phone';
RetroEdit.displayName = 'Edit';
RetroPencil.displayName = 'Pencil';
RetroTrash2.displayName = 'Trash2';
RetroCopy.displayName = 'Copy';
RetroSave.displayName = 'Save';
RetroDownload.displayName = 'Download';
RetroUpload.displayName = 'Upload';
RetroPrinter.displayName = 'Printer';
RetroRefreshCw.displayName = 'RefreshCw';
RetroRotateCcw.displayName = 'RotateCcw';
RetroRotateCw.displayName = 'RotateCw';
RetroLock.displayName = 'Lock';
RetroUnlock.displayName = 'Unlock';
RetroLogOut.displayName = 'LogOut';
RetroEye.displayName = 'Eye';
RetroEyeOff.displayName = 'EyeOff';
RetroSun.displayName = 'Sun';
RetroMoon.displayName = 'Moon';
RetroSend.displayName = 'Send';
RetroMail.displayName = 'Mail';
RetroCalendar.displayName = 'Calendar';
RetroClock.displayName = 'Clock';
RetroBookmark.displayName = 'Bookmark';
RetroExternalLink.displayName = 'ExternalLink';
RetroArrowLeftRight.displayName = 'ArrowLeftRight';
RetroMaximize2.displayName = 'Maximize2';
RetroMinimize2.displayName = 'Minimize2';
