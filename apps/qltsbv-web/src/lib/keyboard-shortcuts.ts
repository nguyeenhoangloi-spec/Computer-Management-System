'use client';

import { useSyncExternalStore } from 'react';

const BO_CHON_NHAP_LIEU = 'input, textarea, select, [contenteditable="true"], [contenteditable=""]';
const BO_CHON_OVERLAY =
  '[role="dialog"]:not([data-state="closed"]), [role="alertdialog"]:not([data-state="closed"]), [role="menu"]:not([data-state="closed"]), [data-radix-popper-content-wrapper]:has([data-state="open"]), [data-drawer-open="true"]';

/**
 * Kiểm tra sự kiện bàn phím đang bị chặn bởi IME tiếng Việt (Telex/VNI) hoặc đã được xử lý.
 */
export function laPhimTatBiChan(e: KeyboardEvent): boolean {
  return e.defaultPrevented || e.isComposing || e.keyCode === 229;
}

/**
 * Kiểm tra tiêu điểm hiện tại có đang nằm trong trường nhập liệu hay không.
 */
export function dangNhapLieu(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest(BO_CHON_NHAP_LIEU)) return true;
  const role = target.getAttribute('role');
  return role === 'textbox' || role === 'searchbox';
}

/**
 * Kiểm tra có hộp thoại, menu thả xuống, popover hoặc ngăn kéo di động đang mở hay không.
 */
export function coOverlayDangMo(): boolean {
  if (typeof document === 'undefined') return false;
  return document.querySelector(BO_CHON_OVERLAY) !== null;
}

/**
 * Tìm ô tìm kiếm chính của trang hiện tại (đánh dấu data-phim-tat-tim-kiem="true") và focus vào đó.
 * Trả về true nếu tìm thấy và đã focus.
 */
export function timVaFocusOTimKiem(): boolean {
  if (typeof document === 'undefined') return false;
  const candidates = document.querySelectorAll<HTMLInputElement>(
    'input[data-phim-tat-tim-kiem="true"]:not([disabled])',
  );
  for (const el of candidates) {
    if (el.offsetParent !== null) {
      el.focus();
      el.select();
      return true;
    }
  }
  return false;
}

/**
 * Xử lý phím Esc ngay trên ô tìm kiếm trang:
 * - Lần 1 (khi đang có từ khóa): xóa nhanh từ khóa để quay về danh sách đầy đủ.
 * - Lần 2 (khi đã rỗng): rời tiêu điểm khỏi ô tìm kiếm để dùng lại phím tắt đơn.
 */
export function xuLyEscOTimKiem(
  e: React.KeyboardEvent<HTMLInputElement>,
  giaTri: string,
  onXoa: () => void,
) {
  if (e.key !== 'Escape') return;
  e.preventDefault();
  e.stopPropagation();
  if (giaTri.trim().length > 0) {
    onXoa();
  } else {
    e.currentTarget.blur();
  }
}

const subscribeNoop = () => () => {};

function layCoMacOsClient(): boolean {
  if (typeof navigator === 'undefined') return false;
  const navWithUa = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = navWithUa.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * Trả về true trên macOS/iOS để hiển thị phím ⌘ thay vì Ctrl (an toàn SSR, không lệch hydration).
 */
export function useLaMacOs(): boolean {
  return useSyncExternalStore(subscribeNoop, layCoMacOsClient, () => false);
}

export interface MucPhimTat {
  phim: string[];
  moTa: string;
  kieuKetNoi?: 'to-hop' | 'chuoi' | 'lua-chon';
}

export interface NhomPhimTat {
  tieuDe: string;
  toanChieuRong?: boolean;
  muc: MucPhimTat[];
}

export function layDanhSachPhimTat(phimDieuKhien: string): NhomPhimTat[] {
  return [
    {
      tieuDe: 'Chung & Điều hướng nhanh',
      muc: [
        {
          phim: [phimDieuKhien, 'K'],
          moTa: 'Mở tìm kiếm nhanh (Spotlight) — ↑ ↓ Enter chọn',
          kieuKetNoi: 'to-hop',
        },
        { phim: ['/'], moTa: 'Nhảy nhanh vào ô tìm kiếm của trang hiện tại' },
        { phim: ['?'], moTa: 'Mở hoặc đóng bảng hướng dẫn phím tắt' },
        {
          phim: [phimDieuKhien, 'B'],
          moTa: 'Thu gọn hoặc mở rộng thanh điều hướng (Desktop)',
          kieuKetNoi: 'to-hop',
        },
        {
          phim: [phimDieuKhien, 'P'],
          moTa: 'In danh sách / hồ sơ / tem QR đang mở',
          kieuKetNoi: 'to-hop',
        },
      ],
    },
    {
      tieuDe: 'Thoát & Đóng nhanh (Esc)',
      muc: [
        { phim: ['Esc'], moTa: 'Đóng hộp thoại, menu, bộ lọc hoặc ngăn kéo đang mở' },
        { phim: ['Esc'], moTa: 'Xóa từ khóa (lần 1) và rời ô tìm kiếm (lần 2)' },
        { phim: ['Esc'], moTa: 'Bỏ chọn hàng loạt trên bảng Máy tính' },
        { phim: ['Esc'], moTa: 'Quay lại danh sách khi ở trang chi tiết / nhập Excel' },
        { phim: ['Esc'], moTa: 'Đóng thẻ thông tin 3D hoặc lùi cấp tầng / tòa nhà' },
      ],
    },
    {
      tieuDe: 'Chuyển nhanh trang (nhấn G rồi nhấn tiếp)',
      muc: [
        { phim: ['G', 'T'], moTa: 'Đi tới Tổng quan', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'M'], moTa: 'Đi tới Máy tính', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'A'], moTa: 'Đi tới Tất cả tài sản', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'K'], moTa: 'Đi tới Khoa phòng', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'V'], moTa: 'Đi tới Vị trí', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'N'], moTa: 'Đi tới Nhóm tài sản', kieuKetNoi: 'chuoi' },
        { phim: ['G', 'H'], moTa: 'Đi tới Hồ sơ & Bảo mật', kieuKetNoi: 'chuoi' },
      ],
    },
    {
      tieuDe: 'Trang Danh sách Máy tính',
      muc: [
        { phim: ['N'], moTa: 'Thêm máy tính mới (khi có quyền)' },
        { phim: ['F'], moTa: 'Mở hoặc đóng Bộ lọc nâng cao' },
        { phim: ['V'], moTa: 'Chuyển đổi giữa dạng Bảng và dạng Lưới' },
        { phim: ['Q'], moTa: 'Mở hộp thoại In tem QR' },
        { phim: ['['], moTa: 'Chuyển về trang trước' },
        { phim: [']'], moTa: 'Chuyển sang trang sau' },
      ],
    },
    {
      tieuDe: 'Hồ sơ chi tiết, Chế độ xem & Mô hình 3D',
      toanChieuRong: true,
      muc: [
        { phim: ['1', '…', '7'], moTa: 'Chuyển nhanh 7 tab trong Hồ sơ máy tính', kieuKetNoi: 'lua-chon' },
        { phim: ['E'], moTa: 'Mở hộp thoại Chỉnh sửa máy tính (khi có quyền)' },
        { phim: ['1', '2', '3'], moTa: 'Chuyển chế độ xem trên Tổng quan & Khoa phòng', kieuKetNoi: 'lua-chon' },
        { phim: ['←', '↑', '↓', '→'], moTa: 'Xoay / nghiêng góc nhìn trên sân khấu 3D', kieuKetNoi: 'lua-chon' },
        { phim: ['+', '-'], moTa: 'Phóng to / thu nhỏ mô hình 3D', kieuKetNoi: 'lua-chon' },
        { phim: ['R'], moTa: 'Đặt lại góc nhìn chuẩn trên mô hình 3D' },
      ],
    },
  ];
}
