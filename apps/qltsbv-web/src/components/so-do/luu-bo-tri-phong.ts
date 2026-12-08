/**
 * Quy đổi & tiện ích hướng đặt màn hình / bố trí máy tính trên sơ đồ phòng toàn hệ thống.
 * Dữ liệu được đồng bộ trực tiếp với PostgreSQL qua API `/khoa-phong/:id/bo-tri-so-do`.
 */

import type { BoTriMayTrenSoDoItem, KieuBanSoDo } from '@qltsbv/types';

export type HuongManHinh = 'bac' | 'nam' | 'dong' | 'tay';

export interface ViTriMayDaLuu {
  /** Tọa độ tâm bàn theo mét trên mặt bằng phòng (0..rw, 0..rd) */
  x: number;
  y: number;
  /** Góc quay chuẩn CAD quanh trục Z (0=Nam, 180=Bắc, -90=Đông, 90=Tây) */
  huongQuay: number;
  /** Đánh dấu người quản lý hoặc bản vẽ đã thiết lập rõ hướng màn hình */
  daThietLapHuong: boolean;
  /** Mô tả vị trí tự nhiên do hệ thống sinh theo tọa độ trên phòng */
  moTaGoc?: string;
  /** Kiểu bàn khi bổ sung thủ công */
  kieuBan?: KieuBanSoDo;
}

export interface BoTriPhongDaLuu {
  viTriTuyChinh: Record<string, ViTriMayDaLuu>;
  goBoViTriIds: string[];
}

export interface ThongTinHuongManHinh {
  ma: HuongManHinh;
  goc: number;
  nhanNgan: string;
  nhanDayDu: string;
  muiTen: string;
}

export const DANH_SACH_HUONG_MAN_HINH: readonly ThongTinHuongManHinh[] = [
  { ma: 'bac', goc: 180, nhanNgan: 'Bắc', nhanDayDu: 'Quay hướng Bắc', muiTen: '↑' },
  { ma: 'nam', goc: 0, nhanNgan: 'Nam', nhanDayDu: 'Quay hướng Nam', muiTen: '↓' },
  { ma: 'dong', goc: -90, nhanNgan: 'Đông', nhanDayDu: 'Quay hướng Đông', muiTen: '→' },
  { ma: 'tay', goc: 90, nhanNgan: 'Tây', nhanDayDu: 'Quay hướng Tây', muiTen: '←' },
] as const;

export const BO_TRI_PHONG_RONG: BoTriPhongDaLuu = {
  viTriTuyChinh: {},
  goBoViTriIds: [],
};

/** Chuẩn hóa góc xoay độ về [ -180, 180 ) */
export function chuanHoaGocDo(deg: number): number {
  const n = ((((deg + 180) % 360) + 360) % 360) - 180;
  return Object.is(n, -0) ? 0 : n;
}

/** Chuyển góc `huongQuay` CAD sang 4 hướng chính dễ đọc cho người dùng */
export function suyRaHuongManHinh(huongQuay: number): ThongTinHuongManHinh {
  const g = chuanHoaGocDo(huongQuay);
  if (g >= -45 && g <= 45) return DANH_SACH_HUONG_MAN_HINH[1]; // Nam (0°)
  if (g > 45 && g < 135) return DANH_SACH_HUONG_MAN_HINH[3]; // Tây (+90°)
  if (g < -45 && g > -135) return DANH_SACH_HUONG_MAN_HINH[2]; // Đông (-90°)
  return DANH_SACH_HUONG_MAN_HINH[0]; // Bắc (±180°)
}

export function gocTuHuongManHinh(huong: HuongManHinh): number {
  return DANH_SACH_HUONG_MAN_HINH.find((h) => h.ma === huong)?.goc ?? 0;
}

export function taoKhoaBoTriPhong(maKhoaPhong: string, phongId: string): string {
  return `${maKhoaPhong}::${phongId}`;
}

/** Chuyển danh sách bản ghi từ PostgreSQL sang bản đồ bố trí theo phòng đang xem */
export function chuyenDoiBoTriTuApi(
  items: readonly BoTriMayTrenSoDoItem[] | undefined,
  khoaPhongKey: string | null,
): BoTriPhongDaLuu {
  if (!items || items.length === 0) return BO_TRI_PHONG_RONG;
  const viTriTuyChinh: Record<string, ViTriMayDaLuu> = {};
  const goBoViTriIds: string[] = [];

  for (const item of items) {
    if (khoaPhongKey && item.khoaPhongKey !== khoaPhongKey) {
      continue;
    }
    if (item.anKhoiSoDo) {
      goBoViTriIds.push(item.mayTinhId);
      continue;
    }
    if (typeof item.toaDoX === 'number' && typeof item.toaDoY === 'number') {
      viTriTuyChinh[item.mayTinhId] = {
        x: item.toaDoX,
        y: item.toaDoY,
        huongQuay: typeof item.huongQuay === 'number' ? item.huongQuay : 0,
        daThietLapHuong: item.daThietLapHuong,
        moTaGoc: item.moTaViTri ?? undefined,
        kieuBan: item.kieuBan,
      };
    }
  }

  return { viTriTuyChinh, goBoViTriIds };
}
