'use client';

import { MA_QUYEN, type MaQuyen } from '@qltsbv/types';
import { useSyncExternalStore } from 'react';
import { TEN_TRANG } from './thuat-ngu';

const BO_CHON_NHAP_LIEU = 'input, textarea, select, [contenteditable="true"], [contenteditable=""]';
const BO_CHON_OVERLAY_CO_BAN =
  '[role="dialog"]:not([data-state="closed"]):not([data-hover-popover="true"]), [role="alertdialog"]:not([data-state="closed"]), [role="menu"]:not([data-state="closed"]), [data-radix-popper-content-wrapper]:has([data-state="open"]), [data-drawer-open="true"]';
const BO_CHON_PUSH_DRAWER = '#tg-push-nav-sidebar[data-push-state="open"]';
const BO_CHON_MOBILE_SEARCH = '.tg-search-overlay-stage[data-open="true"]';

/**
 * Kiểm tra sự kiện bàn phím đang bị chặn bởi IME tiếng Việt (Telex/VNI),
 * sự kiện giả lập từ Chrome Autofill (không có e.key) hoặc đã được xử lý.
 */
export function laPhimTatBiChan(e: KeyboardEvent): boolean {
  return typeof e.key !== 'string' || e.defaultPrevented || e.isComposing || e.keyCode === 229;
}

/**
 * Kiểm tra tiêu điểm hiện tại có đang nằm trong trường nhập liệu hay không.
 */
export function dangNhapLieu(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest(BO_CHON_NHAP_LIEU)) return true;
  const role = target.getAttribute('role');
  return role === 'textbox' || role === 'searchbox' || role === 'combobox';
}

/**
 * Kiểm tra có hộp thoại, menu thả xuống, popover, ngăn đẩy danh mục hoặc màn tìm kiếm di động đang mở hay không.
 */
export function coOverlayDangMo(options?: {
  boQuaPushDrawer?: boolean;
  boQuaMobileSearch?: boolean;
}): boolean {
  if (typeof document === 'undefined') return false;
  const selectors = [BO_CHON_OVERLAY_CO_BAN];
  if (!options?.boQuaPushDrawer) selectors.push(BO_CHON_PUSH_DRAWER);
  if (!options?.boQuaMobileSearch) selectors.push(BO_CHON_MOBILE_SEARCH);
  return document.querySelector(selectors.join(', ')) !== null;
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

export interface ToHopPhim {
  phim: string[];
  kieuKetNoi?: 'to-hop' | 'chuoi' | 'lua-chon';
}

export interface MucPhimTat {
  phim: string[];
  moTa: string;
  kieuKetNoi?: 'to-hop' | 'chuoi' | 'lua-chon';
  /** Các tổ hợp phím thay thế bổ sung cho cùng một hành động */
  thayThe?: ToHopPhim[];
  /** Từ khóa mở rộng phục vụ tìm kiếm nhanh trong hộp thoại Phím tắt */
  tuKhoa?: string;
  quyen?: MaQuyen;
}

export interface NhomPhimTat {
  tieuDe: string;
  toanChieuRong?: boolean;
  muc: MucPhimTat[];
}

export function layDanhSachPhimTat(phimDieuKhien: string): NhomPhimTat[] {
  const phimShift = phimDieuKhien === '⌘' ? '⇧' : 'Shift';
  return [
    {
      tieuDe: 'Điều hướng & Chung',
      muc: [
        {
          phim: [phimDieuKhien, 'K'],
          moTa: 'Mở tìm kiếm nhanh (dùng ↑ ↓ và Enter để chọn)',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'spotlight command palette tim kiem nhanh',
        },
        {
          phim: ['/'],
          moTa: 'Nhảy nhanh vào ô tìm kiếm của trang hiện tại',
          tuKhoa: 'search filter loc o tim kiem',
        },
        {
          phim: [phimDieuKhien, 'B'],
          moTa: 'Ẩn hoặc hiện thanh điều hướng bên',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'sidebar menu trai thu gon',
        },
        {
          phim: [phimDieuKhien, '['],
          moTa: 'Quay lại trang trước',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'back lui lich su',
        },
        {
          phim: [phimDieuKhien, ']'],
          moTa: 'Đi tới trang sau',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'forward tien lich su',
        },
        {
          phim: [phimDieuKhien, ','],
          moTa: 'Mở Cài đặt tài khoản',
          kieuKetNoi: 'to-hop',
          thayThe: [{ phim: ['G', 'H'], kieuKetNoi: 'chuoi' }],
          tuKhoa: 'settings ho so mat khau giao dien mfa',
        },
        {
          phim: [phimDieuKhien, phimShift, ','],
          moTa: `Mở ${TEN_TRANG.CAU_HINH_DAY_DU}`,
          kieuKetNoi: 'to-hop',
          tuKhoa: 'cai dat he thong system settings zabbix smtp bao mat',
          quyen: MA_QUYEN.CAU_HINH_QUAN_LY,
        },
        {
          phim: [phimDieuKhien, phimShift, 'L'],
          moTa: 'Chuyển nhanh chế độ Sáng / Tối',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'dark light mode theme mau nen',
        },
        {
          phim: [phimDieuKhien, '/'],
          moTa: 'Mở hoặc đóng bảng phím tắt',
          kieuKetNoi: 'to-hop',
          thayThe: [{ phim: ['?'] }],
          tuKhoa: 'shortcuts help huong dan',
        },
        {
          phim: [phimDieuKhien, 'P'],
          moTa: 'In danh sách / hồ sơ / tem QR đang mở',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'print in an',
        },
      ],
    },
    {
      tieuDe: 'Thoát & Đóng nhanh',
      muc: [
        {
          phim: ['Esc'],
          moTa: 'Đóng hộp thoại, menu, bộ lọc hoặc bảng trượt đang mở',
          tuKhoa: 'close popup modal drawer dialog',
        },
        {
          phim: ['Esc'],
          moTa: 'Xóa từ khóa (lần 1) và rời ô tìm kiếm (lần 2)',
          tuKhoa: 'clear blur search',
        },
        {
          phim: ['Esc'],
          moTa: 'Bỏ chọn hàng loạt trên bảng Máy tính',
          tuKhoa: 'deselect selection',
          quyen: MA_QUYEN.MAY_TINH_XEM,
        },
        {
          phim: ['Esc'],
          moTa: 'Quay lại danh sách khi đang xem hồ sơ máy tính',
          tuKhoa: 'back detail',
          quyen: MA_QUYEN.MAY_TINH_XEM,
        },
        {
          phim: ['Esc'],
          moTa: 'Đóng thẻ thông tin 3D hoặc lùi cấp tầng / tòa nhà',
          tuKhoa: '3d tang so do',
          quyen: MA_QUYEN.TONG_QUAN_XEM,
        },
      ],
    },
    {
      tieuDe: 'Chuyển nhanh trang',
      muc: [
        { phim: ['G', 'T'], moTa: `Đi tới ${TEN_TRANG.TONG_QUAN}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['G', 'B'], moTa: `Đi tới ${TEN_TRANG.THONG_BAO}`, kieuKetNoi: 'chuoi' },
        { phim: ['G', 'S'], moTa: `Đi tới ${TEN_TRANG.GIAM_SAT}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['G', 'D'], moTa: `Đi tới ${TEN_TRANG.DICH_VU}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.DICH_VU_CNTT_XEM },
        { phim: ['G', 'A'], moTa: `Đi tới ${TEN_TRANG.TAI_SAN}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.TAI_SAN_XEM },
        { phim: ['G', 'M'], moTa: `Đi tới ${TEN_TRANG.MAY_TINH}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.MAY_TINH_XEM },
        { phim: ['G', 'C'], moTa: `Đi tới ${TEN_TRANG.THIET_BI_CNTT}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.THIET_BI_CNTT_XEM },
        { phim: ['G', 'N'], moTa: `Đi tới ${TEN_TRANG.NHOM_TAI_SAN}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.TAI_SAN_XEM },
        { phim: ['G', 'V'], moTa: `Đi tới ${TEN_TRANG.VI_TRI}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.KHOA_PHONG_XEM },
        { phim: ['G', 'K'], moTa: `Đi tới ${TEN_TRANG.KHOA_PHONG}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.KHOA_PHONG_XEM },
        { phim: ['G', 'U'], moTa: `Đi tới ${TEN_TRANG.NGUOI_DUNG}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY },
        { phim: ['G', 'R'], moTa: `Đi tới ${TEN_TRANG.VAI_TRO}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
        { phim: ['G', 'P'], moTa: `Đi tới ${TEN_TRANG.PHAN_QUYEN}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
        { phim: ['G', 'L'], moTa: `Đi tới ${TEN_TRANG.NHAT_KY}`, kieuKetNoi: 'chuoi', quyen: MA_QUYEN.NHAT_KY_XEM },
        { phim: ['G', 'H'], moTa: 'Mở Cài đặt tài khoản', kieuKetNoi: 'chuoi', tuKhoa: 'ho so ca nhan' },
      ],
    },
    {
      tieuDe: `Trang ${TEN_TRANG.MAY_TINH} & ${TEN_TRANG.KHOA_PHONG}`,
      muc: [
        {
          phim: ['N'],
          moTa: 'Thêm mới máy tính (trang Máy tính) hoặc thêm khoa phòng (trang Khoa phòng)',
          tuKhoa: 'new create tao moi them may tinh khoa phong',
          quyen: MA_QUYEN.TAI_SAN_THEM,
        },
        { phim: ['F'], moTa: 'Mở hoặc đóng Bộ lọc nâng cao', quyen: MA_QUYEN.MAY_TINH_XEM },
        { phim: ['Q'], moTa: 'Mở hộp thoại In tem QR (danh sách & hồ sơ máy)', quyen: MA_QUYEN.TAI_SAN_XUAT_DU_LIEU },
        { phim: ['['], moTa: 'Chuyển về trang trước trong bảng Máy tính', quyen: MA_QUYEN.MAY_TINH_XEM },
        { phim: [']'], moTa: 'Chuyển sang trang sau trong bảng Máy tính', quyen: MA_QUYEN.MAY_TINH_XEM },
        {
          phim: [phimDieuKhien, 'V'],
          moTa: 'Dán ảnh mã QR CCCD từ bộ nhớ tạm khi mở khung quét',
          kieuKetNoi: 'to-hop',
          tuKhoa: 'paste qr cccd',
          quyen: MA_QUYEN.DICH_VU_CNTT_QUAN_LY,
        },
      ],
    },
    {
      tieuDe: `${TEN_TRANG.MAY_TINH_CHI_TIET}, chế độ xem & mô hình 3D`,
      toanChieuRong: true,
      muc: [
        { phim: ['1', '…', '7'], moTa: `Chuyển nhanh 7 mục trong ${TEN_TRANG.MAY_TINH_CHI_TIET}`, kieuKetNoi: 'lua-chon', quyen: MA_QUYEN.MAY_TINH_XEM },
        { phim: ['E'], moTa: 'Mở hộp thoại Chỉnh sửa máy tính', quyen: MA_QUYEN.MAY_TINH_CAP_NHAT },
        { phim: ['1', '2', '3'], moTa: `Chuyển chế độ xem trên ${TEN_TRANG.TONG_QUAN} & ${TEN_TRANG.KHOA_PHONG}`, kieuKetNoi: 'lua-chon', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['←', '↑', '↓', '→'], moTa: 'Xoay hoặc nghiêng góc nhìn mô hình 3D', kieuKetNoi: 'lua-chon', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['+', '-'], moTa: 'Phóng to / thu nhỏ mô hình 3D', kieuKetNoi: 'lua-chon', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['[', ']'], moTa: 'Chuyển nhanh tầng dưới / tầng trên khi xem sàn tầng 3D', kieuKetNoi: 'lua-chon', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['L'], moTa: 'Ẩn hoặc hiện nhãn khoa phòng trên mô hình 3D', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['Space'], moTa: 'Bật hoặc tắt tự xoay 360° toàn tòa nhà 3D', tuKhoa: 'cach xoay tu dong', quyen: MA_QUYEN.TONG_QUAN_XEM },
        { phim: ['R'], moTa: 'Đặt lại góc nhìn chuẩn trên mô hình 3D', thayThe: [{ phim: ['0'] }], quyen: MA_QUYEN.TONG_QUAN_XEM },
      ],
    },
  ];
}
