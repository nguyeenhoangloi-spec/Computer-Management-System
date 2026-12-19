'use client';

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
}

const SNAPSHOT_SERVER: TrangThaiChuyenTiepDangNhap = {
  id: 0,
  dangHoatDong: false,
  originRect: null,
  loiChaoMung: null,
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
}) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.logoHandoff = 'active';
  }
  trangThaiHienTai = {
    id: trangThaiHienTai.id + 1,
    dangHoatDong: true,
    originRect: thamSo.originRect ?? null,
    loiChaoMung: thamSo.loiChaoMung ?? null,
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
