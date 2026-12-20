'use client';

export const TIEU_DE_CHUYEN_TIEP_MAC_DINH = 'Đang hoàn tất đăng nhập';
export const MO_TA_CHUYEN_TIEP_MAC_DINH =
  'Hệ thống đang xác nhận tài khoản và mở trang của bạn.';

export interface ToaDoLogoXuatPhat {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TrangThaiChuyenTiepDangNhap {
  id: number;
  dangHoatDong: boolean;
  originRect: ToaDoLogoXuatPhat | null;
  loiChaoMung: string | null;
  tieuDe: string;
  moTa: string;
}

const SNAPSHOT_SERVER: TrangThaiChuyenTiepDangNhap = {
  id: 0,
  dangHoatDong: false,
  originRect: null,
  loiChaoMung: null,
  tieuDe: TIEU_DE_CHUYEN_TIEP_MAC_DINH,
  moTa: MO_TA_CHUYEN_TIEP_MAC_DINH,
};

let trangThaiHienTai: TrangThaiChuyenTiepDangNhap = SNAPSHOT_SERVER;
const listeners = new Set<() => void>();

function phatThongBao() {
  for (const listener of listeners) {
    listener();
  }
}

/**
 * Kích hoạt pha chuyển tiếp logo sau khi đăng nhập thành công:
 * - Gắn `data-logo-handoff="active"` lên `<html>` ngay lập tức để logo trên Top Bar
 *   không bao giờ nhấp nháy kép khi `<KhungUngDung>` vừa mount.
 */
export function batDauChuyenTiepDangNhap(thamSo: {
  originRect?: ToaDoLogoXuatPhat | null;
  loiChaoMung?: string | null;
  tieuDe?: string;
  moTa?: string;
}) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.logoHandoff = 'active';
  }
  trangThaiHienTai = {
    id: trangThaiHienTai.id + 1,
    dangHoatDong: true,
    originRect: thamSo.originRect ?? null,
    loiChaoMung: thamSo.loiChaoMung ?? null,
    tieuDe: thamSo.tieuDe?.trim() || TIEU_DE_CHUYEN_TIEP_MAC_DINH,
    moTa: thamSo.moTa?.trim() || MO_TA_CHUYEN_TIEP_MAC_DINH,
  };
  phatThongBao();
}

/**
 * Hoàn tất chuyển tiếp và trả quyền hiển thị tức thì cho logo thật trên Top Bar.
 */
export function ketThucChuyenTiepDangNhap(phienId?: number) {
  if (typeof phienId === 'number' && phienId !== trangThaiHienTai.id) {
    return;
  }
  if (typeof document !== 'undefined') {
    delete document.documentElement.dataset.logoHandoff;
  }
  if (!trangThaiHienTai.dangHoatDong) return;
  trangThaiHienTai = {
    id: trangThaiHienTai.id,
    dangHoatDong: false,
    originRect: null,
    loiChaoMung: null,
    tieuDe: TIEU_DE_CHUYEN_TIEP_MAC_DINH,
    moTa: MO_TA_CHUYEN_TIEP_MAC_DINH,
  };
  phatThongBao();
}

export function dangKyChuyenTiepDangNhap(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function layTrangThaiChuyenTiepDangNhap(): TrangThaiChuyenTiepDangNhap {
  return trangThaiHienTai;
}

export function laySnapshotChuyenTiepServer(): TrangThaiChuyenTiepDangNhap {
  return SNAPSHOT_SERVER;
}
