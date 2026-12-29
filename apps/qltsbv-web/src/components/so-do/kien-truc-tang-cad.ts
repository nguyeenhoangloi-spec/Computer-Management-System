/**
 * Dữ liệu hình học kiến trúc tỷ lệ thực (đơn vị: mét — khung 100m ngang × 60m sâu)
 * được số hóa trực tiếp theo đúng kích thước mm từ trọn bộ 11 bản vẽ CAD gốc
 * (`HETHONGMANGLAN-BVNCT-HC.pdf` & `BV AP WIFI VNPT 260622 FULL-output capnhat 13092024.pdf`)
 * của Bệnh viện Đại học Nam Cần Thơ:
 * - Lưới trục ngang 1..16 = 98,95 m (X1 = 0.50 -> X16 = 99.45; trục đối xứng Tháp Chữ V: Trục 10 = 58.10 m)
 * - Lưới trục dọc I..A   = 60,00 m (YI = -7.60, YH = -1.00 [Tầng Hầm] -> YG = 5.60 -> YA = 52.40)
 * - Lõi 6 thang máy trung tâm xuyên suốt từ Hầm đến Tầng 10 nằm chuẩn giữa Trục 9 (51.50) – Trục 11 (64.70)
 */

import type { NhomMauKhuVuc } from './bo-cuc-khong-gian-3d';
import { VACH_NOI_BO_DWG_THEO_TANG } from './tuong-noi-bo-dwg';

export type Diem2D = readonly [number, number];

export interface DoanTuong3D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Chiều cao tường (mét tỷ lệ mô hình: tường ngoài 3.2, vách phòng 2.35, lan can 1.1) */
  cao: number;
  /** Độ dày tường */
  day?: number;
  loai: 'ngoai-kinh' | 'ngoai-dac' | 'vach-ngan' | 'lan-can';
}

export interface KhungThangBo {
  x: number;
  y: number;
  w: number;
  h: number;
  huong: 'ngang' | 'doc';
}

export interface ChiTietNoiThat3D {
  loai:
    | 'giuong-benh'
    | 'quay-le-tan'
    | 'ghe-cho'
    | 'may-cdha'
    | 'ban-mo'
    | 'ban-lab'
    | 'ghe-nha'
    | 'tu-server'
    | 'ban-hop'
    | 'ban-huan-luyen'
    | 'ban-can-tin'
    | 'may-giat-cn'
    | 'ghe-hoi-truong'
    | 'san-khau'
    | 'cay-xanh'
    | 'gian-hoa'
    | 'bai-xe-may'
    | 'ram-doc'
    | 'may-phat-dien'
    | 'kiosk-boc-so';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Góc xoay (độ) cho các cánh chéo 45° */
  goc?: number;
}

/** Tọa độ chính xác theo bản vẽ CAD (tổng 98,95m ngang × 60,00m sâu gồm cả 2 nhịp Hầm H–I) */
const X1 = 0.5;
const X2 = 7.1;
const X3 = 13.7;
const X4 = 16.75;
const X5 = 20.3;
const X6 = 26.9;
const X7 = 33.5;
const X8 = 42.5;
const X9 = 51.5;
const X10 = 58.1;
const X11 = 64.7;
const X12 = 73.7;
const X13 = 82.7;
const X14 = 89.3;
const X15 = 95.9;
const X16 = 99.45;

const YI = -7.6;
const YH = -1.0;
const YG = 5.6;
const YF = 12.2;
const YE = 21.2;
const YD = 27.8;
const YC = 36.8;
const YB = 45.8;
const YA = 52.4;

/** Tọa độ chuẩn lưới trục kết cấu CAD (Trục 1–16 ngang, I–A dọc) theo hồ sơ BV ĐH Nam Cần Thơ */
export const TRUC_NGANG_CAD: ReadonlyArray<{ nhan: string; x: number }> = [
  { nhan: '1', x: X1 },
  { nhan: '2', x: X2 },
  { nhan: '3', x: X3 },
  { nhan: '4', x: X4 },
  { nhan: '5', x: X5 },
  { nhan: '6', x: X6 },
  { nhan: '7', x: X7 },
  { nhan: '8', x: X8 },
  { nhan: '9', x: X9 },
  { nhan: '10', x: X10 },
  { nhan: '11', x: X11 },
  { nhan: '12', x: X12 },
  { nhan: '13', x: X13 },
  { nhan: '14', x: X14 },
  { nhan: '15', x: X15 },
  { nhan: '16', x: X16 },
];

export const TRUC_DOC_CAD: ReadonlyArray<{ nhan: string; y: number }> = [
  { nhan: 'I', y: YI },
  { nhan: 'H', y: YH },
  { nhan: 'G', y: YG },
  { nhan: 'F', y: YF },
  { nhan: 'E', y: YE },
  { nhan: 'D', y: YD },
  { nhan: 'C', y: YC },
  { nhan: 'B', y: YB },
  { nhan: 'A', y: YA },
];

export interface VungKhoaKienTruc {
  maKhoaPhong: string;
  /** Đa giác chính xác bao trùm cánh/khu vực của khoa trên bản vẽ CAD */
  daGiac: Diem2D[];
  /** Tâm đặt nhãn định vị 1:1 */
  tamNhan: Diem2D;
  nhomMau: NhomMauKhuVuc;
  /** Các vách chia buồng nhỏ bên trong khu vực khoa để hiện quy mô chi tiết */
  vachNoiBo?: DoanTuong3D[];
  /** Các vật thể nội thất biểu trưng bên trong khoa */
  noiThat?: ChiTietNoiThat3D[];
  /** Các phòng/phân khu chức năng thực tế bên trong khoa theo bản vẽ DWG chi tiết */
  phongCon?: Array<{ nhan: string; x: number; y: number }>;
  /** Phân khu kiến trúc nổi bật gắn trực tiếp tới 1 tab phòng của khoa gốc (VD: Khu Khám VIP -> KK2, Kiosk Bốc số T1 -> PCNTT) */
  khoaLienKet?: {
    maKhoa: string;
    tuKhoaPhong: string;
    tenHienThi: string;
    nhanNgan: string;
    /** Mô tả khu vực ngắn gọn trên tầng (dùng cho popover & danh sách bên phải) */
    viTriMoTa?: string;
    /** Tóm tắt chi tiết các phòng/thiết bị trong phân khu */
    tomTatPhong?: string;
  };
}

export interface HinhHocSanTangCad {
  thuTu: number;
  loaiKhoi: 'khoi-de' | 'chuyen-tiep' | 'thap-chu-v' | 'vuon-mai';
  /** Đa giác bao ngoài chính của sàn tầng (chính xác hình chữ V / vát góc 45°) */
  daGiacSan: Diem2D[];
  /** Các mảng sân thượng / vườn mái / mái tôn ngoài trời đi kèm tầng */
  sanThuong?: Array<{ daGiac: Diem2D[]; loai: 'san-lat' | 'vuon-cay' | 'mai-ton' }>;
  /** Các ô giếng trời / thông tầng khoét rỗng */
  thongTang?: Diem2D[][];
  /** Các dải hành lang chính nối thông các cánh */
  hanhLang: Diem2D[][];
  /** Lõi 6 thang máy (2 cụm đối diện qua sảnh thang) */
  thangMay: Array<{ x: number; y: number; w: number; h: number }>;
  /** Các cụm cầu thang bộ thoát hiểm */
  thangBo: KhungThangBo[];
  /** Hệ tường bao & tường kết cấu chính của tầng */
  tuongChinh: DoanTuong3D[];
  /** Chi tiết cảnh quan/công cộng cố định (sảnh chờ, cây sân thượng, mái đón...) */
  chiTietCongCong: ChiTietNoiThat3D[];
  /** Nhãn không gian kiến trúc vẽ trực tiếp trên mặt sàn (Công viên, Hội trường, Khu Kỹ thuật...) */
  nhanKhuVucSan?: Array<{ nhan: string; x: number; y: number; neoX?: number; neoY?: number }>;
  /** Các vùng khoa phòng thực tế nằm trên tầng này (key = maKhoaPhong) */
  vungKhoa: Record<string, VungKhoaKienTruc>;
}

/** Tạo danh sách đoạn tường bao khép kín từ 1 đa giác */
function taoTuongBaoTuDaGiac(
  daGiac: Diem2D[],
  cao: number,
  loaiMacDinh: DoanTuong3D['loai'] = 'ngoai-kinh',
  boQuaCanh?: number[],
): DoanTuong3D[] {
  const ketQua: DoanTuong3D[] = [];
  for (let i = 0; i < daGiac.length; i++) {
    if (boQuaCanh?.includes(i)) continue;
    const p1 = daGiac[i];
    const p2 = daGiac[(i + 1) % daGiac.length];
    ketQua.push({
      x1: p1[0],
      y1: p1[1],
      x2: p2[0],
      y2: p2[1],
      cao,
      day: 0.65,
      loai: loaiMacDinh,
    });
  }
  return ketQua;
}

/** Chia một đoạn tường dài thành nhiều đoạn nhỏ (~10m) giúp sắp xếp chiều sâu 3D chính xác ở mọi góc xoay */
export function chiaNhoDoanTuong(tuong: DoanTuong3D, doDaiToiDa = 11): DoanTuong3D[] {
  const dx = tuong.x2 - tuong.x1;
  const dy = tuong.y2 - tuong.y1;
  const len = Math.hypot(dx, dy);
  if (len <= doDaiToiDa) return [tuong];
  const n = Math.ceil(len / doDaiToiDa);
  const res: DoanTuong3D[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    res.push({
      ...tuong,
      x1: tuong.x1 + dx * t0,
      y1: tuong.y1 + dy * t0,
      x2: tuong.x1 + dx * t1,
      y2: tuong.y1 + dy * t1,
    });
  }
  return res;
}

/** Chuyển đổi danh sách vách ngăn nội bộ trích trực tiếp từ DWG sang đoạn tường 3D tỷ lệ thực */
function taoVachDwgTheoTang(thuTuTang: number, cao = 2.18, day = 0.22): DoanTuong3D[] {
  const ds = VACH_NOI_BO_DWG_THEO_TANG[thuTuTang];
  if (!ds) return [];
  return ds.map(([x1, y1, x2, y2]) => ({
    x1,
    y1,
    x2,
    y2,
    cao,
    day,
    loai: 'vach-ngan',
  }));
}

/**
 * ĐA GIÁC KHỐI ĐẾ KHỚP 100% DWG TẦNG 1 & TẦNG 2:
 * - Giật cấp Bắc tại Trục 14 (X = 89.70), nhô hốc Thang 3 + Thang máy Đông (96.30..99.70)
 * - Góc lũng lớn mặt tiền Đông-Nam: từ (96.30, 27.80) lũng vào (83.40, 27.80) -> đi thẳng xuống (83.40, 36.57)
 * - Cạnh vát 45° Sảnh chính: từ (83.40, 36.57) xuống (67.55, 52.45)
 */
export const DA_GIAC_KHOI_DE: Diem2D[] = [
  [0.45, 5.05],
  [89.7, 5.05],
  [89.7, 11.65],
  [96.3, 11.65],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [96.3, 24.2],
  [96.3, 27.8],
  [83.4, 27.8],
  [83.4, 36.57],
  [67.55, 52.45],
  [0.45, 52.45],
];

/**
 * ĐA GIÁC TẦNG 3 KHỚP 100% DWG:
 * - Dải Bắc dừng chuẩn tại Trục 11 (X = 65.15), nhô hốc Thang 2 (Y = 11.25) và Thang 3 + Thang máy Đông
 * - Đủ 2 mũi chữ V vát phẳng đối xứng (46.74..47.74 & 68.92..69.92, Y = 41.43) + hốc giật cấp P. Kỹ thuật
 */
export const DA_GIAC_TANG_3: Diem2D[] = [
  [0.45, 4.95],
  [65.15, 4.95],
  [65.15, 11.25],
  [73.65, 11.25],
  [73.65, 11.7],
  [96.3, 11.7],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [96.3, 24.2],
  [96.3, 27.75],
  [83.05, 27.75],
  [69.92, 40.95],
  [69.92, 41.43],
  [68.92, 41.43],
  [65.17, 37.2],
  [64.38, 37.2],
  [64.38, 38.1],
  [52.28, 38.1],
  [52.28, 37.2],
  [51.48, 37.2],
  [47.74, 41.43],
  [46.74, 41.43],
  [46.74, 40.95],
  [33.6, 27.75],
  [20.35, 27.75],
  [20.35, 45.8],
  [33.6, 45.8],
  [33.6, 52.45],
  [0.45, 52.45],
];

/**
 * ĐA GIÁC TẦNG 4 KHỚP 100% DWG:
 * - Khối mở rộng DSA Bắc (Trục 5–11, Y = 4.90) + Khối tháp chữ V đối xứng chuẩn trục X = 58.33
 */
export const DA_GIAC_TANG_4: Diem2D[] = [
  [16.95, 10.65],
  [20.35, 10.65],
  [20.35, 4.9],
  [65.15, 4.9],
  [65.15, 11.25],
  [73.65, 11.25],
  [73.65, 11.7],
  [96.3, 11.7],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [96.3, 24.2],
  [96.3, 27.75],
  [83.05, 27.75],
  [69.92, 40.95],
  [69.92, 41.43],
  [68.92, 41.43],
  [65.17, 37.2],
  [64.38, 37.2],
  [64.38, 38.1],
  [52.28, 38.1],
  [52.28, 37.2],
  [51.48, 37.2],
  [47.74, 41.43],
  [46.74, 41.43],
  [46.74, 40.95],
  [33.6, 27.75],
  [20.35, 27.75],
  [20.35, 21.15],
  [16.95, 21.15],
];

/**
 * ĐA GIÁC KHỐI THÁP CHỮ V / CÁNH BƯỚM CHUẨN DWG (Tầng 5, 6, 7, 8):
 * Đối xứng chính xác qua trục X = 58.33m với hốc Thang 1, Thang 2, Thang 3 + Thang máy Đông,
 * mũi chữ V vát phẳng (46.74..47.74 & 68.92..69.92, Y = 41.43) và hốc giật cấp P. Kỹ thuật.
 */
export const DA_GIAC_THAP_CHU_V: Diem2D[] = [
  [16.95, 10.65],
  [20.35, 10.65],
  [20.35, 11.7],
  [65.15, 11.7],
  [65.15, 11.25],
  [73.65, 11.25],
  [73.65, 11.7],
  [96.3, 11.7],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [96.3, 24.2],
  [96.3, 27.75],
  [83.05, 27.75],
  [69.92, 40.95],
  [69.92, 41.43],
  [68.92, 41.43],
  [65.17, 37.2],
  [64.38, 37.2],
  [64.38, 38.1],
  [52.28, 38.1],
  [52.28, 37.2],
  [51.48, 37.2],
  [47.74, 41.43],
  [46.74, 41.43],
  [46.74, 40.95],
  [33.6, 27.75],
  [20.35, 27.75],
  [20.35, 21.15],
  [16.95, 21.15],
];

/**
 * ĐA GIÁC TẦNG 9 — KHỐI NHÀ KÍN CHUẨN DWG:
 * Sảnh thang máy + Hội trường lớn (có 2 cánh bậc thoát hiểm hai bên sân khấu 50.05..66.60) + Nhà hàng / Bếp / Thang 3
 */
export const DA_GIAC_TANG_9_NHA: Diem2D[] = [
  [51.45, 11.6],
  [65.15, 11.6],
  [65.15, 11.25],
  [73.65, 11.25],
  [73.65, 11.7],
  [96.3, 11.7],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [96.3, 24.2],
  [96.3, 27.75],
  [64.75, 27.75],
  [64.75, 34.4],
  [66.6, 35.8],
  [66.6, 37.25],
  [64.75, 37.25],
  [64.75, 38.15],
  [51.5, 38.15],
  [51.5, 37.25],
  [50.05, 37.25],
  [50.05, 35.8],
  [51.5, 34.4],
];

/** Vườn mái Công viên Hải Thượng Lãn Ông (Nửa cánh Tây Tầng 9 khớp chuẩn mũi chữ V DWG) */
export const DA_GIAC_TANG_9_VUON_MAI: Diem2D[] = [
  [16.95, 10.65],
  [20.35, 10.65],
  [20.35, 11.7],
  [51.45, 11.7],
  [51.45, 34.4],
  [50.05, 35.8],
  [50.05, 37.25],
  [47.74, 41.43],
  [46.74, 41.43],
  [46.74, 40.95],
  [33.6, 27.75],
  [20.35, 27.75],
  [20.35, 21.15],
  [16.95, 21.15],
];

/**
 * ĐA GIÁC TẦNG HẦM CHUẨN DWG (cốt -3.200 / -3.150):
 * - Khối chính Trục 5..15 × Trục I..D + hốc Thang 1 Tây + hốc Thang 3 / Rác thải Đông + hộp lỗ thông gió Nam
 */
export const DA_GIAC_TANG_HAM: Diem2D[] = [
  [20.35, -7.75],
  [96.3, -7.75],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 28.6],
  [82.7, 28.6],
  [82.7, 27.75],
  [20.35, 27.75],
  [20.35, 18.15],
  [16.95, 18.15],
  [16.95, 10.65],
  [20.35, 10.65],
];

/**
 * ĐA GIÁC TẦNG 10 / TẦNG KỸ THUẬT CHUẨN DWG (+36.450):
 * - Dải nhà kín phía Bắc (P. KT thang máy, Thang 2, Khu Nhà giặt, Kho hóa chất/KT) + khối nhô P. Quản lý + Thang 3 & Thang máy Đông
 */
export const DA_GIAC_TANG_10: Diem2D[] = [
  [51.45, 11.6],
  [65.15, 11.6],
  [65.15, 11.25],
  [73.65, 11.25],
  [73.65, 11.7],
  [96.3, 11.7],
  [96.3, 10.65],
  [99.7, 10.65],
  [99.7, 24.2],
  [89.3, 24.2],
  [89.3, 20.75],
  [51.45, 20.75],
];

/** 6 lõi thang máy xuyên suốt khối tháp (4 thang chính Trục 9–11, 1 thang dịch vụ dưới Thang 2, 1 thang đồ dơ Đông Thang 3) */
const THANG_MAY_CHUAN: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 51.75, y: 11.8, w: 3.1, h: 2.15 },
  { x: 51.75, y: 14.55, w: 3.1, h: 2.15 },
  { x: 61.75, y: 11.4, w: 3.1, h: 2.5 },
  { x: 61.75, y: 14.15, w: 3.1, h: 2.15 },
  { x: 68.35, y: 16.05, w: 2.95, h: 1.9 },
  { x: 96.45, y: 21.85, w: 2.95, h: 2.15 },
];

/** Đủ 9 lõi thang máy khối đế Tầng 1–3 (thêm 1 thang y tế nội bộ cánh Tây + 2 thang máy khu Thang 4) */
const THANG_MAY_KHOI_DE: Array<{ x: number; y: number; w: number; h: number }> = [
  ...THANG_MAY_CHUAN,
  { x: 10.85, y: 12.1, w: 3.05, h: 2.2 },
  { x: 24.95, y: 42.95, w: 1.95, h: 2.55 },
  { x: 27.35, y: 42.95, w: 1.95, h: 2.55 },
];

/** Đủ 5 cầu thang bộ Tầng 1 & Tầng 2 (Thang 1–4 + Thang 5 góc Nam Sảnh chính) */
const THANG_BO_T1_T2: KhungThangBo[] = [
  { x: 17.1, y: 10.75, w: 3.15, h: 7.25, huong: 'doc' }, // Thang 1
  { x: 65.4, y: 11.35, w: 8.1, h: 4.55, huong: 'doc' }, // Thang 2
  { x: 96.45, y: 10.75, w: 3.15, h: 7.25, huong: 'doc' }, // Thang 3
  { x: 22.15, y: 40.05, w: 10.0, h: 2.55, huong: 'ngang' }, // Thang 4
  { x: 58.35, y: 47.6, w: 6.55, h: 4.75, huong: 'ngang' }, // Thang 5
];

/** 4 cầu thang bộ Tầng 3 (Thang 1–4, không có Thang 5) */
const THANG_BO_T3: KhungThangBo[] = THANG_BO_T1_T2.slice(0, 4);

/** 3 cầu thang bộ Khối tháp (Tầng Hầm, T4–T9: Thang 1, Thang 2, Thang 3) */
const THANG_BO_THAP_V: KhungThangBo[] = THANG_BO_T1_T2.slice(0, 3);

/** Dựng một tầng Khối Tháp Chữ V tiêu chuẩn (Tầng 5, Tầng 6, Tầng 7) khớp 100% DWG */
function taoTangThapChuVDoiXung(
  thuTu: number,
  khoaTrai: { ma: string; nhomMau: NhomMauKhuVuc },
  khoaPhai: { ma: string; nhomMau: NhomMauKhuVuc },
  tuyChon?: {
    loaiTrai?: ChiTietNoiThat3D['loai'];
    loaiPhai?: ChiTietNoiThat3D['loai'];
    laThamMyTrai?: boolean;
  },
): HinhHocSanTangCad {
  const tuongBao = taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh');
  const tuongNoiBoDwg = taoVachDwgTheoTang(thuTu, 2.18, 0.22);

  const itemTrai: ChiTietNoiThat3D['loai'] = tuyChon?.loaiTrai ?? 'giuong-benh';
  const itemPhai: ChiTietNoiThat3D['loai'] = tuyChon?.loaiPhai ?? 'giuong-benh';
  const laThamMyTrai = Boolean(tuyChon?.laThamMyTrai);

  const noiThatTrai: ChiTietNoiThat3D[] = [
    // Dãy phòng phía Bắc (Trục 5–8, F–E — P. 2–3 Giường / Điều trị chuẩn tang-5..7.webp)
    { loai: itemTrai, x: 22.0, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemTrai, x: 22.0, y: 16.5, w: 3.2, h: 1.7 },
    { loai: itemTrai, x: 29.2, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemTrai, x: 29.2, y: 16.5, w: 3.2, h: 1.7 },
    { loai: itemTrai, x: 36.6, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemTrai, x: 36.6, y: 16.5, w: 3.2, h: 1.7 },
    // P. Huấn luyện / Tư vấn (Trục 8–9, F–E đúng tang-5..7.webp!)
    { loai: laThamMyTrai ? 'ban-hop' : 'ban-huan-luyen', x: 44.2, y: 14.0, w: 5.0, h: 3.6 },
    // Dãy phòng phía Nam thẳng (Trục 5–7, E–D: P. 1–2 Giường chuẩn tang-5.webp!)
    { loai: itemTrai, x: 22.2, y: 23.2, w: 3.0, h: 1.6 },
    { loai: itemTrai, x: 29.0, y: 23.2, w: 3.0, h: 1.6 },
    // Lõi trục giữa (Trục 9–10: P. Đ.D Trưởng, P. Trưởng khoa, P. Bác sĩ)
    { loai: 'ban-hop', x: 52.8, y: 23.2, w: 3.6, h: 1.8 },
    { loai: 'ban-hop', x: 52.8, y: 29.8, w: 3.6, h: 1.8 },
    // Quầy Điều dưỡng trực / Lễ tân chữ L + cạnh chéo 45° ngã ba Trục 8 (khớp 100% tang-5..7.webp!)
    { loai: 'quay-le-tan', x: 40.4, y: 22.6, w: 4.6, h: 1.7 },
    { loai: 'quay-le-tan', x: 41.2, y: 25.4, w: 4.0, h: 1.5, goc: 45 },
    // Giường bệnh / chăm sóc trong 3 phòng cánh chéo 45° trái (căn gọn hoàn toàn bên trong mặt kính 45°)
    { loai: itemTrai, x: 37.7, y: 30.1, w: 3.0, h: 1.6, goc: 45 },
    { loai: itemTrai, x: 41.5, y: 33.9, w: 3.0, h: 1.6, goc: 45 },
    { loai: itemTrai, x: 45.0, y: 37.2, w: 2.8, h: 1.5, goc: 45 },
  ];

  const noiThatPhai: ChiTietNoiThat3D[] = [
    // Dãy phòng phía Bắc (Trục 12–15, F–E)
    { loai: itemPhai, x: 75.5, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemPhai, x: 75.5, y: 16.5, w: 3.2, h: 1.7 },
    { loai: itemPhai, x: 83.4, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemPhai, x: 83.4, y: 16.5, w: 3.2, h: 1.7 },
    { loai: itemPhai, x: 90.6, y: 13.8, w: 3.2, h: 1.7 },
    { loai: itemPhai, x: 90.6, y: 16.5, w: 3.2, h: 1.7 },
    // Dãy phòng phía Nam thẳng (Trục 13–15, E–D: P. 1–2 Giường / Khu lọc máu chuẩn tang-5..7.webp!)
    { loai: itemPhai, x: 83.6, y: 23.2, w: 3.0, h: 1.6 },
    { loai: itemPhai, x: 89.2, y: 23.2, w: 3.0, h: 1.6 },
    // Lõi trục giữa (Trục 10–11: P. Đ.D Trưởng, P. Trưởng khoa / Khám BS, Hành chính)
    { loai: 'ban-hop', x: 59.8, y: 23.2, w: 3.6, h: 1.8 },
    { loai: 'ban-hop', x: 59.8, y: 29.8, w: 3.6, h: 1.8 },
    // Quầy Điều dưỡng trực chữ L + cạnh chéo -45° ngã ba Trục 12 (đối xứng 100% tang-5..7.webp!)
    { loai: 'quay-le-tan', x: 71.2, y: 22.6, w: 4.6, h: 1.7 },
    { loai: 'quay-le-tan', x: 71.0, y: 25.4, w: 4.0, h: 1.5, goc: -45 },
    // Giường bệnh / lọc máu trong 3 phòng cánh chéo 45° phải (đối xứng hoàn hảo qua Trục 10 = 58.1)
    { loai: itemPhai, x: 75.5, y: 30.1, w: 3.0, h: 1.6, goc: -45 },
    { loai: itemPhai, x: 71.7, y: 33.9, w: 3.0, h: 1.6, goc: -45 },
    { loai: itemPhai, x: 68.4, y: 37.2, w: 2.8, h: 1.5, goc: -45 },
  ];

  return {
    thuTu,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      // Hành lang ngang chính chuẩn DWG (Y = 18.20 .. 20.60)
      [
        [20.45, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [20.45, 20.6],
      ],
      // Nhánh hành lang chéo trái 45°
      [
        [39.2, 20.6],
        [42.6, 20.6],
        [51.2, 29.8],
        [48.4, 32.4],
      ],
      // Nhánh hành lang chéo phải 45°
      [
        [74.0, 20.6],
        [77.4, 20.6],
        [68.0, 32.4],
        [65.2, 29.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [...tuongBao, ...tuongNoiBoDwg],
    chiTietCongCong: [],
    vungKhoa: {
      [khoaTrai.ma]: {
        maKhoaPhong: khoaTrai.ma,
        daGiac: [
          [20.45, 11.75],
          [51.35, 11.75],
          [51.35, 20.65],
          [58.2, 20.65],
          [58.2, 38.0],
          [52.3, 38.0],
          [52.3, 37.2],
          [51.48, 37.2],
          [47.74, 41.35],
          [46.78, 41.35],
          [46.78, 40.92],
          [33.6, 27.65],
          [20.45, 27.65],
        ],
        tamNhan: [38.2, 24.5],
        nhomMau: khoaTrai.nhomMau,
        noiThat: noiThatTrai,
        phongCon: [
          { nhan: 'P. Bệnh 2–5G', x: 30.5, y: 15.0 },
          { nhan: 'P. Huấn luyện', x: 44.8, y: 15.0 },
          { nhan: 'Quầy ĐD trực', x: 44.6, y: 22.8 },
          { nhan: 'Hành chính | TK', x: 55.6, y: 26.8 },
        ],
      },
      [khoaPhai.ma]: {
        maKhoaPhong: khoaPhai.ma,
        daGiac: [
          [73.75, 11.75],
          [96.2, 11.75],
          [96.2, 18.15],
          [93.0, 18.15],
          [93.0, 27.65],
          [83.0, 27.65],
          [69.85, 40.92],
          [69.85, 41.35],
          [68.95, 41.35],
          [65.17, 37.2],
          [64.38, 37.2],
          [64.38, 38.0],
          [58.45, 38.0],
          [58.45, 20.65],
          [73.75, 20.65],
        ],
        tamNhan: [77.8, 24.5],
        nhomMau: khoaPhai.nhomMau,
        noiThat: noiThatPhai,
        phongCon: [
          { nhan: 'P. Bệnh 2–5G', x: 84.5, y: 15.0 },
          { nhan: 'Quầy ĐD trực', x: 71.8, y: 22.8 },
          { nhan: 'Hành chính | TK', x: 61.2, y: 26.8 },
        ],
      },
    },
  };
}

/** Toàn bộ hình học kiến trúc 3D chuẩn mm của 11 tầng (0 = Hầm B .. 10 = Tầng 10) */
export const HINH_HOC_SAN_TANG: Record<number, HinhHocSanTangCad> = {
  // === TẦNG HẦM (0): Khớp 100% bản vẽ cập nhật 13/09/2024 `tang-0.webp` (Trục 4–16 × I–D, cốt -3.200/-3.150) ===
  0: {
    thuTu: 0,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_TANG_HAM,
    hanhLang: [
      // Làn xe máy chạy ngang phía Bắc (dọc Trục H) nối 2 ram dốc Tây & Đông
      [
        [X5 + 0.5, -0.6],
        [X15 - 0.5, -0.6],
        [X15 - 0.5, 2.4],
        [X5 + 0.5, 2.4],
      ],
      // Làn xe máy giữa trục G–F
      [
        [X5 + 0.5, 8.2],
        [X15 - 0.5, 8.2],
        [X15 - 0.5, 10.8],
        [X5 + 0.5, 10.8],
      ],
      // Làn xe máy Tây & Đông dọc trục E
      [
        [X5 + 0.5, 16.6],
        [X9 - 0.3, 16.6],
        [X9 - 0.3, 19.6],
        [X5 + 0.5, 19.6],
      ],
      // Hành lang kỹ thuật (-3.150) dọc phía Bắc cụm phòng kỹ thuật (Trục 9–15, E)
      [
        [X9, 19.6],
        [X15 - 0.3, 19.6],
        [X15 - 0.3, YE + 0.3],
        [X9, YE + 0.3],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_HAM, 3.0, 'ngoai-dac'),
      ...taoVachDwgTheoTang(0, 2.25, 0.24),
    ],
    chiTietCongCong: [
      // P. Xử lý nước thải (Trục 5–6, I–H) & P. Máy bơm (Trục 14–15, I–H)
      { loai: 'tu-server', x: X5 + 1.1, y: YI + 1.4, w: 4.2, h: 3.4 },
      { loai: 'tu-server', x: X14 + 1.2, y: YI + 1.4, w: 4.2, h: 3.4 },
      // Hai ram dốc xe máy lên/xuống phía Bắc (Trục 6–7.2 & Trục 12.8–14, I–H)
      { loai: 'ram-doc', x: X6 + 0.4, y: YI + 0.6, w: 7.1, h: 5.4, goc: 0 },
      { loai: 'ram-doc', x: 81.8, y: YI + 0.6, w: 7.1, h: 5.4, goc: 180 },
      // Bãi để xe máy (-3.200): dải I–H giữa 2 ram dốc
      { loai: 'bai-xe-may', x: X8 + 0.4, y: YI + 0.7, w: 29.8, h: 2.2 },
      { loai: 'bai-xe-may', x: X8 + 1.6, y: YH - 2.6, w: 26.8, h: 2.1 },
      // Bãi để xe máy dãy Trục G (4 cụm giữa hàng cột)
      { loai: 'bai-xe-may', x: 23.0, y: 3.4, w: 16.5, h: 3.8 },
      { loai: 'bai-xe-may', x: 42.8, y: 3.4, w: 14.8, h: 3.8 },
      { loai: 'bai-xe-may', x: 60.8, y: 3.4, w: 13.6, h: 3.8 },
      { loai: 'bai-xe-may', x: 77.6, y: 3.4, w: 15.2, h: 3.8 },
      // Bãi để xe máy dãy Trục F (hai bên lõi thang)
      { loai: 'bai-xe-may', x: 23.0, y: 11.8, w: 16.5, h: 3.8 },
      { loai: 'bai-xe-may', x: 42.8, y: 11.8, w: 6.8, h: 3.8 },
      { loai: 'bai-xe-may', x: 77.6, y: 11.8, w: 15.2, h: 3.8 },
      // Bãi để xe máy khu Tây-Nam (Trục 5–7.8, E–D, chừa gọn ô bên trái P. Chiller cho Ban QT Tòa nhà) & sát gờ chắn dầu Đông
      { loai: 'bai-xe-may', x: 23.2, y: 20.6, w: 15.2, h: 3.6 },
      { loai: 'bai-xe-may', x: 23.0, y: 25.1, w: 15.4, h: 1.9 },
      { loai: 'bai-xe-may', x: 75.5, y: 16.8, w: 17.2, h: 2.1 },
      // Thiết bị các phòng cơ điện phụ trợ phía Nam (Chiller Trục 9–11, P. Thiết bị Trục 11–12, UPS/MSB Trục 12–13, Máy phát Trục 13–14.5)
      { loai: 'tu-server', x: 53.2, y: 23.0, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 58.8, y: 23.0, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 66.4, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'tu-server', x: 70.0, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'tu-server', x: 74.6, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'tu-server', x: 79.1, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'may-phat-dien', x: 83.8, y: 22.8, w: 7.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'P. XLNT', x: 23.2, y: -4.6 },
      { nhan: 'XE LÊN', x: 32.0, y: -4.6 },
      { nhan: 'BÃI ĐỂ XE MÁY (-3.200)', x: 58.3, y: 1.4 },
      { nhan: 'XE XUỐNG', x: 83.4, y: -4.6 },
      { nhan: 'P. MÁY BƠM', x: 93.4, y: -4.6 },
      { nhan: 'BÃI ĐỂ XE MÁY', x: 32.0, y: 14.9 },
      { nhan: 'P. CHILLER', x: 59.6, y: 24.4 },
      { nhan: 'P. THIẾT BỊ', x: 69.4, y: 24.4 },
      { nhan: 'P. MÁY PHÁT', x: 86.2, y: 24.4 },
      { nhan: 'P. RÁC', x: 95.8, y: 24.4 },
    ],
    vungKhoa: {
      // Ban QT Tòa nhà (dời sang khu bên trái P. Chiller, Trục 8–9 · E–D, Khóa H-15)
      BQTTN: {
        maKhoaPhong: 'BQTTN',
        daGiac: [
          [39.8, 20.2],
          [51.3, 20.2],
          [51.3, 27.55],
          [39.8, 27.55],
        ],
        tamNhan: [45.55, 23.85],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 39.8, y1: 20.2, x2: 39.8, y2: 27.55, cao: 2.25, day: 0.24, loai: 'vach-ngan' },
          { x1: 39.8, y1: 20.2, x2: 43.4, y2: 20.2, cao: 2.25, day: 0.24, loai: 'vach-ngan' },
          { x1: 45.8, y1: 20.2, x2: 51.3, y2: 20.2, cao: 2.25, day: 0.24, loai: 'vach-ngan' },
        ],
        phongCon: [{ nhan: 'Ban QT Tòa nhà (H-15)', x: 45.55, y: 23.85 }],
        noiThat: [
          { loai: 'quay-le-tan', x: 41.4, y: 21.8, w: 7.4, h: 1.8 },
          { loai: 'tu-server', x: 41.6, y: 24.7, w: 3.0, h: 1.8 },
          { loai: 'tu-server', x: 46.0, y: 24.7, w: 3.0, h: 1.8 },
        ],
      },
    },
  },

  // === TẦNG 1: Khớp 100% DWG từng góc lũng, vách phòng, 9 thang máy, 5 cầu thang & góc lũng Đông-Nam ===
  1: {
    thuTu: 1,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      // Khu chờ ngang nhánh Tây–Giữa dọc Trục E–D nối Cấp cứu -> CĐHA -> Sảnh thang
      [
        [20.45, 21.3],
        [58.2, 21.3],
        [58.2, 27.1],
        [20.45, 27.1],
      ],
      // Hành lang ngang nhánh Đông dọc Trục E nối Sảnh thang -> Nội soi (Bắc) & Siêu âm / Điện tim / Điện cơ (Nam)
      [
        [65.3, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [65.3, 20.6],
      ],
      // Hành lang dọc từ Sảnh 4 thang máy trung tâm xuống Sảnh chính
      [
        [54.9, 18.2],
        [61.7, 18.2],
        [61.7, 47.4],
        [54.9, 47.4],
      ],
      // Sảnh chính thông thoáng bám đúng góc lũng & mặt kính vát 45° Đông-Nam (83.40, 36.57 -> 67.55, 52.45)
      [
        [55.2, 31.3],
        [83.2, 31.3],
        [83.2, 36.45],
        [67.4, 52.2],
        [65.1, 52.2],
        [65.1, 47.3],
        [55.2, 47.3],
      ],
    ],
    thangMay: THANG_MAY_KHOI_DE,
    thangBo: THANG_BO_T1_T2,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.3, 'ngoai-kinh'),
      ...taoVachDwgTheoTang(1, 2.2, 0.22),
    ],
    chiTietCongCong: [
      // Sân vườn thông tầng trong nhà (Trục 5–7, D–B khớp 100% DWG)
      { loai: 'cay-xanh', x: 24.5, y: 31.5, w: 3.0, h: 3.0 },
      { loai: 'cay-xanh', x: 29.0, y: 36.5, w: 3.0, h: 3.0 },
      // Ghế ngồi khu chờ khám & Khu chờ Sảnh chính (khớp tọa độ DWG KHU CHỜ 73.98, 34.14)
      { loai: 'ghe-cho', x: 23.0, y: 24.2, w: 11.0, h: 1.8 },
      { loai: 'ghe-cho', x: 37.5, y: 24.2, w: 11.0, h: 1.8 },
      { loai: 'ghe-cho', x: 66.2, y: 33.2, w: 10.6, h: 1.8 },
      // Quầy BHYT đặt ngay kế bên (phía Tây qua cột vuông) Quầy Dịch vụ Thẩm mỹ dọc vách cửa sổ Nam
      { loai: 'quay-le-tan', x: 44.4, y: 48.5, w: 5.4, h: 1.7 },
    ],
    nhanKhuVucSan: [
      { nhan: 'P. MDF | HỌP', x: 65.4, y: 7.2 },
      { nhan: 'KHU PHỤ TRỢ', x: 96.5, y: 17.5 },
      { nhan: 'SÂN VƯỜN', x: 26.8, y: 35.5 },
      { nhan: 'QUẦY BHYT', x: 37.6, y: 50.8 },
    ],
    vungKhoa: {
      // KHOA CẤP CỨU - HSTC: Khớp 100% DWG sát tường Đông X=17.10, né hoàn toàn Thang 1, P. Đồ dơ & WC Tây
      KCC: {
        maKhoaPhong: 'KCC',
        daGiac: [
          [0.55, 5.15],
          [17.1, 5.15],
          [17.1, 41.7],
          [0.55, 41.7],
        ],
        tamNhan: [8.8, 22.0],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. Hồi sức tích cực (10G)', x: 10.6, y: 8.4 },
          { nhan: 'P. Cấp cứu (15G)', x: 10.8, y: 22.0 },
          { nhan: 'P. Sơ cứu - Phân loại', x: 4.8, y: 25.4 },
          { nhan: 'Quầy Tiếp nhận', x: 7.8, y: 34.8 },
          { nhan: 'P. TK | Bác sĩ | Nhân viên', x: 8.8, y: 39.6 },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 2.8, y: 8.4, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 10.2, y: 8.4, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 2.8, y: 20.5, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 10.2, y: 20.5, w: 3.2, h: 1.6 },
          { loai: 'quay-le-tan', x: 4.2, y: 33.4, w: 6.2, h: 1.8 },
        ],
      },
      // KHOA KHÁM BỆNH KHU 1: Bám sát tường P. Khám 6–8 & P. Khám 1–5 + P. Tiếp nhận ngoại trú, khoét sạch WC Tây
      KKB: {
        maKhoaPhong: 'KKB',
        daGiac: [
          [7.15, 41.8],
          [17.15, 41.8],
          [17.15, 46.8],
          [19.85, 46.8],
          [19.85, 52.3],
          [0.55, 52.3],
          [0.55, 45.8],
          [7.15, 45.8],
        ],
        tamNhan: [10.8, 47.8],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. Khám 6 | 7 | 8 | Niệu đồ', x: 12.0, y: 43.8 },
          { nhan: 'P. Sinh hiệu | P. Khám 1–5', x: 10.5, y: 50.2 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.6, y: 49.4, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 8.8, y: 49.4, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 15.0, y: 49.4, w: 2.6, h: 1.5 },
        ],
      },
      // KHOA CHẨN ĐOÁN HÌNH ẢNH: Sát tường P. MRI, CT, X-Quang 1–3, P. Trưởng khoa, P. Hành chánh (dừng 9.75) & P. Kỹ thuật (54.78)
      CDHA: {
        maKhoaPhong: 'CDHA',
        daGiac: [
          [22.5, 5.15],
          [58.45, 5.15],
          [58.45, 9.75],
          [51.4, 9.75],
          [51.4, 18.15],
          [54.78, 18.15],
          [54.78, 21.15],
          [22.5, 21.15],
        ],
        tamNhan: [38.0, 13.8],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'P. MRI | Đọc phim', x: 30.8, y: 7.4 },
          { nhan: 'P. TK | Hành chính CĐHA', x: 52.8, y: 7.4 },
          { nhan: 'P. CT | Tán sỏi | X-Quang 1–3', x: 41.2, y: 18.2 },
        ],
        noiThat: [
          { loai: 'may-cdha', x: 28.0, y: 8.2, w: 4.2, h: 3.0 },
          { loai: 'may-cdha', x: 29.8, y: 16.2, w: 3.6, h: 2.8 },
          { loai: 'may-cdha', x: 39.2, y: 16.2, w: 3.0, h: 2.6 },
          { loai: 'may-cdha', x: 43.8, y: 16.2, w: 3.0, h: 2.6 },
          { loai: 'may-cdha', x: 47.8, y: 16.2, w: 2.8, h: 2.6 },
        ],
      },
      // QUẦY THU TRỰC ĐÊM (thuộc Phòng Tài chính - Kế toán): Ô phòng Tầng 1 giáp Sân vườn phía Tây, đối diện Khoa CĐHA, kế Nhà thuốc (33.69..40.61 × 27.25..32.30) — 2 máy Win 11
      QTHU_DEM: {
        maKhoaPhong: 'QTHU_DEM',
        khoaLienKet: {
          maKhoa: 'PTCKT',
          tuKhoaPhong: 'trực đêm',
          tenHienThi: 'Quầy thu Trực đêm',
          nhanNgan: 'Quầy Trực đêm',
          viTriMoTa: 'Tầng 1',
          tomTatPhong: 'Quầy thu Trực đêm',
        },
        daGiac: [
          [33.69, 27.25],
          [40.61, 27.25],
          [40.61, 32.3],
          [33.69, 32.3],
        ],
        tamNhan: [37.15, 29.75],
        nhomMau: 'tiep-don',
        phongCon: [{ nhan: 'Quầy Trực đêm', x: 37.15, y: 29.75 }],
        noiThat: [{ loai: 'quay-le-tan', x: 34.8, y: 28.2, w: 4.7, h: 1.6 }],
      },
      // NHÀ THUỐC · QUẦY PHÁT THUỐC: Hình chữ L sát tường 42.75 & 33.65, né sạch cụm WC Nữ/Nam
      QPT: {
        maKhoaPhong: 'QPT',
        daGiac: [
          [42.75, 27.3],
          [54.85, 27.3],
          [54.85, 30.65],
          [50.45, 30.65],
          [50.45, 45.65],
          [33.65, 45.65],
          [33.65, 41.45],
          [42.75, 41.45],
        ],
        tamNhan: [46.4, 37.5],
        nhomMau: 'tiep-don',
        phongCon: [
          { nhan: 'Kho thuốc | Nhà thuốc BV', x: 46.8, y: 29.0 },
          { nhan: 'P. Tư vấn Dược', x: 53.1, y: 29.0 },
          { nhan: 'Quầy Phát thuốc BHYT', x: 45.6, y: 38.2 },
          { nhan: 'P. Pha chế', x: 38.0, y: 43.4 },
        ],
        noiThat: [
          { loai: 'quay-le-tan', x: 48.0, y: 32.8, w: 1.8, h: 11.0 },
          { loai: 'ban-lab', x: 43.8, y: 33.4, w: 2.0, h: 9.8 },
          { loai: 'ban-lab', x: 52.0, y: 27.9, w: 2.3, h: 1.3 },
        ],
      },
      // KHU SIÊU ÂM 1–2 (KHOA CĐHA): 2 phòng đầu tiên phía Tây dãy Nam (69.43..73.85) + Quầy tiếp nhận siêu âm (67.85..69.43), ngay trên Quầy Đăng ký & Tiếp nhận
      CDHA_SA: {
        maKhoaPhong: 'CDHA_SA',
        khoaLienKet: {
          maKhoa: 'CDHA',
          tuKhoaPhong: 'siêu âm',
          tenHienThi: 'Khu Siêu âm 1–2 (CĐHA)',
          nhanNgan: 'Siêu âm 1–2',
          viTriMoTa: 'Khu Đông – Tầng 1',
          tomTatPhong: 'Quầy Siêu âm (2 máy) | P. Siêu âm 1 & 2',
        },
        daGiac: [
          [67.85, 20.65],
          [73.85, 20.65],
          [73.85, 27.6],
          [67.85, 27.6],
        ],
        tamNhan: [70.85, 23.6],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'P. Siêu âm 1', x: 71.5, y: 22.3 },
          { nhan: 'P. Siêu âm 2', x: 71.5, y: 25.9 },
        ],
        noiThat: [
          { loai: 'quay-le-tan', x: 68.05, y: 21.1, w: 1.15, h: 4.4 },
          { loai: 'giuong-benh', x: 70.1, y: 21.6, w: 2.8, h: 1.45 },
          { loai: 'giuong-benh', x: 70.1, y: 25.1, w: 2.8, h: 1.45 },
        ],
      },
      // PHÒNG SIÊU ÂM 5 (KHOA CĐHA): Ô phía Bắc kế lối đi giữa (79.0..82.7 × 20.65..24.2), nằm ngay trên P. 46 (Nội soi)
      CDHA_SA5: {
        maKhoaPhong: 'CDHA_SA5',
        khoaLienKet: {
          maKhoa: 'CDHA',
          tuKhoaPhong: 'siêu âm',
          tenHienThi: 'Phòng Siêu âm 5 (CĐHA)',
          nhanNgan: 'Siêu âm 5',
          viTriMoTa: 'Khu Đông – Tầng 1',
          tomTatPhong: 'Phòng Siêu âm 5 (Khoa CĐHA)',
        },
        daGiac: [
          [79.0, 20.65],
          [82.7, 20.65],
          [82.7, 24.2],
          [79.0, 24.2],
        ],
        tamNhan: [80.85, 22.4],
        nhomMau: 'can-lam-sang',
        phongCon: [{ nhan: 'P. Siêu âm 5', x: 80.85, y: 22.4 }],
        noiThat: [{ loai: 'giuong-benh', x: 79.55, y: 21.65, w: 2.6, h: 1.45 }],
      },
      // KHOA TDCN & NỘI SOI: Bao trọn Nội soi + Hồi tỉnh + P. 44, 45, 46 + Điện tim/GS + Điện não/cơ (tách sạch Siêu âm 1–2 & Siêu âm 5 về Khoa CĐHA)
      KNS: {
        maKhoaPhong: 'KNS',
        daGiac: [
          [73.75, 6.85],
          [82.65, 6.85],
          [82.65, 13.75],
          [88.35, 13.75],
          [88.35, 20.65],
          [92.85, 20.65],
          [92.85, 27.6],
          [73.85, 27.6],
          [73.85, 20.65],
          [76.15, 20.65],
          [76.15, 24.2],
          [82.7, 24.2],
          [82.7, 18.06],
          [73.75, 18.06],
        ],
        tamNhan: [84.6, 17.6],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'P. Nội soi | Hồi tỉnh', x: 79.2, y: 14.5 },
          { nhan: 'P. 44–46', x: 75.0, y: 24.1 },
          { nhan: 'Điện tim | Điện não | Cơ', x: 87.8, y: 24.1 },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 75.6, y: 8.6, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 75.6, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'quay-le-tan', x: 80.15, y: 16.45, w: 1.85, h: 1.1 },
          { loai: 'giuong-benh', x: 83.6, y: 15.2, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 79.55, y: 25.2, w: 2.6, h: 1.45 },
          { loai: 'giuong-benh', x: 83.25, y: 21.65, w: 2.6, h: 1.45 },
          { loai: 'giuong-benh', x: 89.65, y: 25.2, w: 2.6, h: 1.45 },
        ],
      },
      // 1 dãy liên tiếp nằm GỌN TRONG khung quầy thật DWG `QUẦY TIẾP NHẬN BỆNH - THU TIỀN` (X = 65.30..83.30, dừng sát mặt kính Đông 83.40!)
      QDK: {
        maKhoaPhong: 'QDK',
        daGiac: [
          [65.3, 27.8],
          [71.3, 27.8],
          [71.3, 31.1],
          [65.3, 31.1],
        ],
        tamNhan: [68.3, 29.45],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 65.7, y: 28.6, w: 5.2, h: 1.7 }],
      },
      QTN: {
        maKhoaPhong: 'QTN',
        daGiac: [
          [71.4, 27.8],
          [77.3, 27.8],
          [77.3, 31.1],
          [71.4, 31.1],
        ],
        tamNhan: [74.35, 29.45],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 71.8, y: 28.6, w: 5.1, h: 1.7 }],
      },
      QTHU: {
        maKhoaPhong: 'QTHU',
        daGiac: [
          [77.4, 27.8],
          [83.3, 27.8],
          [83.3, 31.1],
          [77.4, 31.1],
        ],
        tamNhan: [80.35, 29.45],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 77.8, y: 28.6, w: 5.1, h: 1.7 }],
      },
      QHD: {
        maKhoaPhong: 'QHD',
        daGiac: [
          [60.55, 36.1],
          [64.75, 36.1],
          [64.75, 39.4],
          [60.55, 39.4],
        ],
        tamNhan: [62.65, 37.75],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 61.1, y: 36.9, w: 3.2, h: 1.6 }],
      },
      // KIOSK THÔNG TIN (PHÒNG CNTT): Đặt ngay cạnh Quầy Hướng dẫn tại Sảnh chính Tầng 1
      KIOSKTT: {
        maKhoaPhong: 'KIOSKTT',
        khoaLienKet: {
          maKhoa: 'PCNTT',
          tuKhoaPhong: 'thông tin',
          tenHienThi: 'Kiosk Thông tin',
          nhanNgan: 'Kiosk Thông tin',
          viTriMoTa: 'Sảnh chính',
          tomTatPhong: 'Kiosk Thông tin',
        },
        daGiac: [
          [65.1, 36.6],
          [67.9, 36.6],
          [67.9, 39.3],
          [65.1, 39.3],
        ],
        tamNhan: [66.5, 37.95],
        nhomMau: 'ky-thuat',
        phongCon: [{ nhan: 'Kiosk Thông tin', x: 66.5, y: 37.95 }],
        noiThat: [{ loai: 'kiosk-boc-so', x: 65.5, y: 37.0, w: 2.0, h: 2.0, goc: 0 }],
      },
      // KIOSK BỐC SỐ THỨ TỰ (PHÒNG CNTT): Đúng tọa độ DWG `MÁY LẤY SỐ THỨ TỰ (76.41, 38.12)` ngay sau cửa `LỐI VÀO CHÍNH (76.21, 47.6)`
      KIOSK: {
        maKhoaPhong: 'KIOSK',
        khoaLienKet: {
          maKhoa: 'PCNTT',
          tuKhoaPhong: 'bốc số',
          tenHienThi: 'Kiosk Bốc số thứ tự',
          nhanNgan: 'Kiosk Bốc số',
          viTriMoTa: 'Sảnh chính',
          tomTatPhong: 'Kiosk Bốc số thứ tự',
        },
        daGiac: [
          [72.5, 40.12],
          [76.32, 36.3],
          [78.3, 38.28],
          [74.48, 42.1],
        ],
        tamNhan: [75.4, 39.2],
        nhomMau: 'ky-thuat',
        phongCon: [{ nhan: 'Kiosk Bốc số', x: 75.4, y: 39.2 }],
        noiThat: [{ loai: 'kiosk-boc-so', x: 74.3, y: 38.0, w: 2.2, h: 2.4, goc: -45 }],
      },
      // QUẦY TIẾP NHẬN THẨM MỸ TẦNG 1 (TRUNG TÂM THẨM MỸ — QTM): Đặt ngay bên trái cầu thang bộ Thang 5 tại Sảnh chính Tầng 1 (1 máy Linux TTTM-QTN1)
      QTM_T1: {
        maKhoaPhong: 'QTM_T1',
        khoaLienKet: {
          maKhoa: 'QTM',
          tuKhoaPhong: 'tầng 1',
          tenHienThi: 'Quầy Thẩm mỹ',
          nhanNgan: 'Quầy Thẩm mỹ',
          viTriMoTa: 'Sảnh chính',
          tomTatPhong: 'Quầy tiếp nhận Thẩm mỹ',
        },
        daGiac: [
          [51.6, 47.6],
          [57.9, 47.6],
          [57.9, 51.8],
          [51.6, 51.8],
        ],
        tamNhan: [55.4, 49.7],
        nhomMau: 'tiep-don',
        phongCon: [{ nhan: 'Quầy Thẩm mỹ', x: 54.75, y: 49.7 }],
        noiThat: [{ loai: 'quay-le-tan', x: 52.1, y: 48.5, w: 5.2, h: 1.7 }],
      },
    },
  },

  // === TẦNG 2: Khớp 100% DWG từng phòng, góc lũng Thông tầng/Lô-gia/WC, Khu VIP bám cạnh vát 45° & 15 đơn vị ===
  2: {
    thuTu: 2,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    thongTang: [
      // Ô thông tầng Tây-Bắc cạnh Thang 1 (Trục 5, G–F)
      [
        [20.5, 5.2],
        [22.4, 5.2],
        [22.4, 12.1],
        [20.5, 12.1],
      ],
      // Ô thông tầng trái phía trên Sân vườn Tầng 1 (Trục 5–7, D–B)
      [
        [20.6, 28.0],
        [33.3, 28.0],
        [33.3, 39.8],
        [20.6, 39.8],
      ],
      // Ô thông tầng lớn Sảnh chính (dưới Khu Khám VIP & né trọn Thang 5 góc Tây-Nam!)
      [
        [58.5, 38.9],
        [73.6, 38.9],
        [77.1, 42.4],
        [67.5, 52.1],
        [65.1, 52.1],
        [65.1, 47.2],
        [58.5, 47.2],
      ],
    ],
    hanhLang: [
      // Hành lang phụ phía Bắc dải Hành chính (Y = 9.80 .. 11.60)
      [
        [45.1, 9.8],
        [89.5, 9.8],
        [89.5, 11.6],
        [45.1, 11.6],
      ],
      // Hành lang ngang chính chuẩn DWG (Y = 18.20 .. 20.60)
      [
        [17.3, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [17.3, 20.6],
      ],
      // Hành lang dọc Trung tâm nối Sảnh thang -> Khu Khám 2 & Khu VIP
      [
        [54.9, 18.2],
        [58.0, 18.2],
        [58.0, 52.1],
        [54.9, 52.1],
      ],
    ],
    thangMay: THANG_MAY_KHOI_DE,
    thangBo: THANG_BO_T1_T2,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.2, 'ngoai-kinh'),
      ...taoVachDwgTheoTang(2, 2.2, 0.22),
    ],
    chiTietCongCong: [
      // Quầy Tiếp (TIẾP TÂN) ngay giữa cửa Phòng Server và vách kính Phòng KHTH (khớp ảnh thực tế)
      { loai: 'quay-le-tan', x: 66.85, y: 20.8, w: 2.45, h: 1.35 },
      // Bàn trực Phòng Trực lãnh đạo (ô bên phải Phòng Điều dưỡng, sát CSKH)
      { loai: 'ban-lab', x: 55.4, y: 6.6, w: 2.3, h: 1.8 },
    ],
    vungKhoa: {
      // KHOA XÉT NGHIỆM: 100% DWG khoét sạch Thang 1, VS. Nữ/Nam (17.15..20.3), Thông tầng & Lô-gia (20.3..22.55)
      KXN: {
        maKhoaPhong: 'KXN',
        daGiac: [
          [0.55, 5.15],
          [17.15, 5.15],
          [17.15, 18.25],
          [22.55, 18.25],
          [22.55, 5.15],
          [33.85, 5.15],
          [33.85, 18.95],
          [17.25, 18.95],
          [17.25, 24.45],
          [0.55, 24.45],
        ],
        tamNhan: [9.5, 14.5],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'XN Tự động | Sinh hóa', x: 7.4, y: 12.8 },
          { nhan: 'Lab Vi sinh | GPB', x: 28.2, y: 10.6 },
          { nhan: 'Lấy mẫu | Đọc KQ', x: 9.8, y: 22.2 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.8, y: 9.2, w: 7.0, h: 2.2 },
          { loai: 'ban-lab', x: 2.8, y: 18.6, w: 10.0, h: 2.0 },
          { loai: 'ban-lab', x: 23.2, y: 8.2, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 28.2, y: 8.2, w: 4.0, h: 1.8 },
          { loai: 'ban-lab', x: 23.2, y: 14.8, w: 3.4, h: 1.8 },
        ],
      },
      // KHU KHÁM 3: P. Khám 19–36 + P. Tiếp nhận; khoét sạch cụm VS. Nữ / VS. Nam / Kho (0.55..7.15, 41.75..45.80)
      KK3: {
        maKhoaPhong: 'KK3',
        daGiac: [
          [0.55, 31.1],
          [17.15, 31.1],
          [17.15, 46.8],
          [19.85, 46.8],
          [19.85, 52.3],
          [0.55, 52.3],
          [0.55, 45.8],
          [7.15, 45.8],
          [7.15, 41.75],
          [0.55, 41.75],
        ],
        tamNhan: [11.6, 39.2],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. 32–36 (gần XN) | P. 27–31 (P. Sản)', x: 8.8, y: 35.0 },
          { nhan: 'P. Khám 24–26', x: 12.2, y: 43.8 },
          { nhan: 'P. Sinh hiệu | P. 19–23', x: 10.2, y: 50.2 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.8, y: 33.4, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 9.2, y: 33.4, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 2.8, y: 49.6, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 9.2, y: 49.6, w: 2.6, h: 1.5 },
        ],
      },
      // TRUNG TÂM NHA KHOA: Khớp 100% bảng Tầng 2 — Bắc: Labo Răng giả, X-Quang, Vô trùng, P. Nha & Quầy tiếp nhận (25.7..54.85 × 20.65..27.65); Tây: 2 P. Tiểu phẫu (33.85..42.45 × 27.65..30.3); Nam hành lang Nha: P. VIP RHM, P. Khám 2 RHM & P. Khám 1 RHM (42.45..51.90 × 31.05..35.05 — chừa sạch góc Đông-Nam 51.90..54.85 cho Phòng Tư vấn CSKH đối diện Khu VIP)
      KRH: {
        maKhoaPhong: 'KRH',
        daGiac: [
          [25.7, 20.65],
          [54.85, 20.65],
          [54.85, 31.05],
          [51.9, 31.05],
          [51.9, 35.05],
          [42.45, 35.05],
          [42.45, 30.3],
          [33.85, 30.3],
          [33.85, 27.65],
          [25.7, 27.65],
        ],
        tamNhan: [44.2, 26.8],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'Labo Răng giả | X-Quang', x: 29.8, y: 24.4 },
          { nhan: 'P. Nha | Quầy tiếp nhận', x: 46.8, y: 24.4 },
          { nhan: 'P. Tiểu phẫu', x: 37.8, y: 29.0 },
          { nhan: 'P. RHM 1–2 | VIP', x: 47.2, y: 33.1 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 26.2, y: 25.0, w: 5.4, h: 1.8 },
          { loai: 'ghe-nha', x: 35.0, y: 24.6, w: 2.6, h: 1.5 },
          { loai: 'ghe-nha', x: 39.6, y: 24.6, w: 2.6, h: 1.5 },
          { loai: 'ghe-nha', x: 46.1, y: 24.6, w: 2.4, h: 1.5 },
          { loai: 'quay-le-tan', x: 51.8, y: 24.4, w: 2.4, h: 1.6 },
          { loai: 'ghe-nha', x: 43.4, y: 32.4, w: 2.4, h: 1.5 },
          { loai: 'ghe-nha', x: 48.2, y: 32.4, w: 2.4, h: 1.5 },
        ],
      },
      // PHÒNG TƯ VẤN CSKH (thuộc Phòng CSKH và PTDV — 1 máy Linux): Nằm đối diện Khu Khám Bệnh VIP qua hành lang giữa, đấu lưng sát Phòng Loa gọi Khu 2 và giáp Phòng khám 1 RHM (Trung tâm Nha khoa)
      PCSKH_TV: {
        maKhoaPhong: 'PCSKH_TV',
        khoaLienKet: {
          maKhoa: 'PCSKH',
          tuKhoaPhong: 'tư vấn',
          tenHienThi: 'Phòng Tư vấn CSKH (Đối diện Khu VIP)',
          nhanNgan: 'Tư vấn CSKH',
          viTriMoTa: 'Tầng 2 | Đối diện Khu VIP · Giáp Nha khoa & Phòng Loa gọi',
          tomTatPhong: 'Phòng Tư vấn CSKH (1 máy Linux)',
        },
        daGiac: [
          [51.9, 31.05],
          [54.85, 31.05],
          [54.85, 35.05],
          [51.9, 35.05],
        ],
        tamNhan: [53.38, 33.05],
        nhomMau: 'tiep-don',
        phongCon: [{ nhan: 'Tư vấn CSKH', x: 53.38, y: 33.05 }],
        noiThat: [{ loai: 'ban-lab', x: 52.35, y: 32.2, w: 2.0, h: 1.5 }],
      },
      // KHU KHÁM 2: Khớp 100% bảng Tầng 2 — Bắt đầu từ vách chung Y = 35.12 (sau dãy RHM của Nha khoa): Dãy trên P. Niệu đồ & P. 16–18; Dãy giữa P. Sinh hiệu & P. 12A–15; Dãy mặt tiền Nam P. 9–12 (né sạch WC Nữ/Nam & Quầy thu Tầng 2)
      KK2: {
        maKhoaPhong: 'KK2',
        daGiac: [
          [42.45, 35.12],
          [54.85, 35.12],
          [54.85, 52.3],
          [40.65, 52.3],
          [40.65, 45.6],
          [42.45, 45.6],
        ],
        tamNhan: [48.2, 43.8],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. Niệu đồ & Loa gọi | P. 16–18', x: 47.4, y: 37.0 },
          { nhan: 'P. Sinh hiệu | P. 12A–15', x: 48.2, y: 43.6 },
          { nhan: 'P. Khám 9–12', x: 48.2, y: 50.0 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 43.4, y: 36.2, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 49.2, y: 36.2, w: 2.2, h: 1.5 },
          { loai: 'ban-lab', x: 43.4, y: 43.2, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 49.2, y: 43.2, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 43.4, y: 49.6, w: 2.6, h: 1.5 },
          { loai: 'ban-lab', x: 49.2, y: 49.6, w: 2.6, h: 1.5 },
        ],
      },
      // MÁY LOA GỌI KHU 2 (PHÒNG ĐIỀU DƯỠNG — PDD): Đặt thực tế tại phòng kế Phòng 16 (góc Đông-Bắc Khu Khám 2, chung phòng 2 máy với P. Niệu đồ, 51.90..54.85 × 35.12..38.92)
      PDD_LOA: {
        maKhoaPhong: 'PDD_LOA',
        khoaLienKet: {
          maKhoa: 'PDD',
          tuKhoaPhong: 'loa gọi',
          tenHienThi: 'Loa gọi Khu 2 (Kế P. 16)',
          nhanNgan: 'Loa gọi K2',
          viTriMoTa: 'Khu Khám 2 | Kế Phòng 16',
          tomTatPhong: 'Máy loa gọi Khu 2 (chung phòng 2 máy kế P. 16)',
        },
        daGiac: [
          [51.9, 35.12],
          [54.85, 35.12],
          [54.85, 38.92],
          [51.9, 38.92],
        ],
        tamNhan: [53.38, 37.02],
        nhomMau: 'hanh-chinh',
        phongCon: [{ nhan: 'Loa gọi K2 | Niệu đồ', x: 53.38, y: 37.02 }],
        noiThat: [{ loai: 'ban-lab', x: 52.35, y: 36.2, w: 2.0, h: 1.5 }],
      },
      // PHÒNG ĐIỀU DƯỠNG: Dải Bắc Tầng 2 ngay bên trái P. Trực lãnh đạo (51.95..54.78 × 5.15..9.70)
      PDD: {
        maKhoaPhong: 'PDD',
        daGiac: [
          [51.95, 5.15],
          [54.78, 5.15],
          [54.78, 9.7],
          [51.95, 9.7],
        ],
        tamNhan: [53.36, 7.45],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 52.35, y: 6.6, w: 2.0, h: 1.8 }],
      },
      // PHÒNG CHĂM SÓC KHÁCH HÀNG VÀ PHÁT TRIỂN DỊCH VỤ — KHU CSKH (Tầng 2): Dải Bắc kế Phòng Trực lãnh đạo (58.30..61.70 × 5.15..9.70, khóa T2-14)
      PCSKH: {
        maKhoaPhong: 'PCSKH',
        daGiac: [
          [58.3, 5.15],
          [61.7, 5.15],
          [61.7, 9.7],
          [58.3, 9.7],
        ],
        tamNhan: [60.0, 7.45],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'ban-lab', x: 58.85, y: 6.6, w: 2.3, h: 1.8 }],
      },
      // KHU PHÁT TRIỂN DỊCH VỤ (thuộc Phòng CSKH và PTDV): 1 phòng Dải Bắc Tầng 2 giữa phòng trống & Chất lượng (65.25..68.25 × 5.15..9.70, khóa T2-16)
      PKHDV: {
        maKhoaPhong: 'PKHDV',
        khoaLienKet: {
          maKhoa: 'PCSKH',
          tuKhoaPhong: 'phát triển dịch vụ',
          tenHienThi: 'Khu Phát triển dịch vụ (CSKH và PTDV)',
          nhanNgan: 'Phát triển DV',
          viTriMoTa: 'Tầng 2 | Dải Hành chính Bắc (cạnh QLCL)',
          tomTatPhong: 'Phòng Phát triển dịch vụ (CSKH và PTDV)',
        },
        daGiac: [
          [65.25, 5.15],
          [68.25, 5.15],
          [68.25, 9.7],
          [65.25, 9.7],
        ],
        tamNhan: [66.75, 7.45],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'ban-lab', x: 65.7, y: 6.6, w: 2.1, h: 1.8 }],
      },
      // PHÒNG QUẢN LÝ CHẤT LƯỢNG (Chất lượng): Dải Bắc Tầng 2 (68.35..71.25 × 5.15..9.70, khóa T2-17)
      PQLCL: {
        maKhoaPhong: 'PQLCL',
        daGiac: [
          [68.35, 5.15],
          [71.25, 5.15],
          [71.25, 9.7],
          [68.35, 9.7],
        ],
        tamNhan: [69.8, 7.45],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 68.75, y: 6.6, w: 2.1, h: 1.8 }],
      },
      // BAN THANH TRA - KIỂM TRA (Thanh tra): Dải Bắc Tầng 2 sát Tổ chức HC (71.35..74.20 × 5.15..9.70, khóa T2-18)
      PTTR: {
        maKhoaPhong: 'PTTR',
        daGiac: [
          [71.35, 5.15],
          [74.2, 5.15],
          [74.2, 9.7],
          [71.35, 9.7],
        ],
        tamNhan: [72.78, 7.45],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 71.75, y: 6.6, w: 2.1, h: 1.8 }],
      },
      // PHÒNG TỔ CHỨC - HÀNH CHÍNH: Dải Bắc Tầng 2 (74.25..79.25 × 5.15..9.70, khóa T2-19/20)
      PHCQT: {
        maKhoaPhong: 'PHCQT',
        daGiac: [
          [74.25, 5.15],
          [79.25, 5.15],
          [79.25, 9.7],
          [74.25, 9.7],
        ],
        tamNhan: [76.75, 7.45],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 75.1, y: 6.6, w: 3.3, h: 1.8 }],
      },
      // PHÒNG QUẢN TRỊ THIẾT BỊ - VTYT (Thiết bị): Nửa Bắc cụm phòng Đông Thang 2 (76.25..86.20 × 11.70..14.95, khóa T2-36/48)
      PQTTB: {
        maKhoaPhong: 'PQTTB',
        daGiac: [
          [76.25, 11.7],
          [86.2, 11.7],
          [86.2, 14.95],
          [76.25, 14.95],
        ],
        tamNhan: [81.2, 13.32],
        nhomMau: 'ky-thuat',
        noiThat: [
          { loai: 'ban-lab', x: 77.0, y: 12.5, w: 4.8, h: 1.7 },
          { loai: 'ban-lab', x: 83.2, y: 12.5, w: 2.3, h: 1.7 },
        ],
      },
      // PHÒNG TÀI CHÍNH - KẾ TOÁN (Kế toán): Nửa Nam mặt hành lang chính + P. Thủ quỹ (76.25..86.20 × 15.05..18.05, khóa T2-47/49)
      PTCKT: {
        maKhoaPhong: 'PTCKT',
        daGiac: [
          [76.25, 15.05],
          [86.2, 15.05],
          [86.2, 18.05],
          [76.25, 18.05],
        ],
        tamNhan: [81.2, 16.55],
        nhomMau: 'hanh-chinh',
        phongCon: [
          { nhan: 'Kế toán | Thủ quỹ', x: 81.2, y: 16.55 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 77.0, y: 15.7, w: 4.8, h: 1.7 },
          { loai: 'quay-le-tan', x: 83.2, y: 15.5, w: 2.2, h: 1.9 },
        ],
      },
      // QUẦY THU TẦNG 2 (thuộc Phòng Tài chính - Kế toán): Nằm ngay cạnh Sảnh thang máy Thang 4 (Trục 7–8 · B–C, 33.70..42.40 × 41.40..45.50, khớp bản vẽ tang-2.webp)
      QTHU_T2: {
        maKhoaPhong: 'QTHU_T2',
        khoaLienKet: {
          maKhoa: 'PTCKT',
          tuKhoaPhong: 'quầy thu tầng 2',
          tenHienThi: 'Quầy thu Tầng 2',
          nhanNgan: 'Quầy thu T2',
          viTriMoTa: 'Tầng 2',
          tomTatPhong: 'Quầy thu Tầng 2',
        },
        daGiac: [
          [33.7, 41.4],
          [42.4, 41.4],
          [42.4, 45.5],
          [33.7, 45.5],
        ],
        tamNhan: [37.8, 43.45],
        nhomMau: 'tiep-don',
        phongCon: [{ nhan: 'Quầy thu Tầng 2', x: 37.8, y: 43.45 }],
        noiThat: [{ loai: 'quay-le-tan', x: 34.1, y: 42.2, w: 6.3, h: 1.9 }],
      },
      // BAN GIÁM ĐỐC (PHÍA BẮC HÀNH LANG ĐÔNG): Ô đối diện Phòng Giám đốc (89.25..92.80 × 11.75..18.05, khoét gọn WC góc 91.1..92.8, khóa T2-50/51)
      BGDDONG: {
        maKhoaPhong: 'BGDDONG',
        khoaLienKet: {
          maKhoa: 'PBGD',
          tuKhoaPhong: 'phó giám đốc',
          tenHienThi: 'Ban Giám đốc',
          nhanNgan: 'Ban GĐ',
          viTriMoTa: 'Tầng 2',
          tomTatPhong: 'Ban Giám đốc',
        },
        daGiac: [
          [89.25, 11.75],
          [92.8, 11.75],
          [92.8, 16.3],
          [91.1, 16.3],
          [91.1, 18.05],
          [89.25, 18.05],
        ],
        tamNhan: [90.95, 14.3],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 89.8, y: 12.9, w: 2.2, h: 2.6 }],
      },
      // PHÒNG PHÓ GIÁM ĐỐC (Phó GĐ): Sát bên phải Ban GĐ phía Đông, cạnh Thang 3 (92.90..96.25 × 11.75..18.05, khoét gọn WC góc 92.9..94.45)
      PHOGD: {
        maKhoaPhong: 'PHOGD',
        khoaLienKet: {
          maKhoa: 'PBGD',
          tuKhoaPhong: 'phó giám đốc',
          tenHienThi: 'Phòng Phó Giám đốc',
          nhanNgan: 'Phó GĐ',
          viTriMoTa: 'Tầng 2',
          tomTatPhong: 'Phòng Phó Giám đốc',
        },
        daGiac: [
          [92.9, 11.75],
          [96.25, 11.75],
          [96.25, 18.05],
          [94.45, 18.05],
          [94.45, 16.3],
          [92.9, 16.3],
        ],
        tamNhan: [94.55, 14.3],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 93.45, y: 12.9, w: 2.2, h: 2.6 }],
      },
      // PHÒNG TRUYỀN THÔNG (P TRUYỀN THÔNG): Sát bên trái Phòng CNTT/Server (58.10..61.60 × 20.65..27.60, khóa T2-67/68)
      PTT: {
        maKhoaPhong: 'PTT',
        daGiac: [
          [58.1, 20.65],
          [61.6, 20.65],
          [61.6, 27.6],
          [58.1, 27.6],
        ],
        tamNhan: [59.85, 24.15],
        nhomMau: 'hanh-chinh',
        phongCon: [{ nhan: 'P. Truyền thông', x: 59.85, y: 24.15 }],
        noiThat: [{ loai: 'ban-lab', x: 58.6, y: 22.8, w: 2.4, h: 2.8 }],
      },
      // PHÒNG CÔNG NGHỆ THÔNG TIN (IT) & PHÒNG SERVER: 1 Phòng Server phía Bắc (61.7..65.15 × 20.65..24.31) sau vách kính, phần còn lại phía Nam gộp thông suốt thành 1 Phòng CNTT chữ L (24.31..31.75)
      PCNTT: {
        maKhoaPhong: 'PCNTT',
        daGiac: [
          [61.7, 20.65],
          [65.15, 20.65],
          [65.15, 31.75],
          [63.0, 31.75],
          [63.0, 27.65],
          [61.7, 27.65],
        ],
        tamNhan: [63.5, 26.8],
        nhomMau: 'ky-thuat',
        phongCon: [
          { nhan: 'P. Server', x: 63.45, y: 22.45 },
          { nhan: 'P. CNTT', x: 63.7, y: 28.2 },
        ],
        noiThat: [
          // 1 Phòng Server duy nhất phía Bắc (61.7..65.15 × 20.65..24.31)
          { loai: 'tu-server', x: 62.1, y: 21.5, w: 2.5, h: 1.7 },
          // 1 Phòng CNTT thông suốt phía Nam (dãy bàn IT sát tường Tây, bàn kỹ thuật sát cửa Đông & 2 bàn Phó phòng thẳng hàng áp tường Tây gian Nam)
          { loai: 'ban-lab', x: 61.95, y: 24.75, w: 1.15, h: 2.55 },
          { loai: 'ban-lab', x: 63.65, y: 24.85, w: 1.25, h: 1.65 },
          { loai: 'ban-lab', x: 63.1, y: 28.1, w: 0.9, h: 3.1 },
        ],
      },
      // PHÒNG KẾ HOẠCH TỔNG HỢP: Thực tế nằm ngay sát Quầy Tiếp (vách kính 69.55..73.55 × 20.65..27.60, khóa T2-74) cạnh Ban Giám đốc
      PKHTH: {
        maKhoaPhong: 'PKHTH',
        daGiac: [
          [69.55, 20.65],
          [73.55, 20.65],
          [73.55, 27.6],
          [69.55, 27.6],
        ],
        tamNhan: [71.55, 24.15],
        nhomMau: 'hanh-chinh',
        phongCon: [{ nhan: 'P. Kế hoạch Tổng hợp', x: 71.55, y: 24.15 }],
        noiThat: [{ loai: 'ban-lab', x: 70.1, y: 22.8, w: 2.8, h: 2.8 }],
      },
      // PHÒNG HỌP TẦNG 2 (thuộc quản lý Phòng CNTT — 1 máy/màn hình trình chiếu Windows 10 Pro): 73.75..83.15 × 20.65..27.60
      PHONGHOP_T2: {
        maKhoaPhong: 'PHONGHOP_T2',
        khoaLienKet: {
          maKhoa: 'PCNTT',
          tuKhoaPhong: 'phòng họp',
          tenHienThi: 'Phòng họp Tầng 2',
          nhanNgan: 'Phòng họp T2',
          viTriMoTa: 'Tầng 2',
          tomTatPhong: 'Phòng họp Tầng 2',
        },
        daGiac: [
          [73.75, 20.65],
          [83.15, 20.65],
          [83.15, 27.6],
          [73.75, 27.6],
        ],
        tamNhan: [78.45, 24.15],
        nhomMau: 'ky-thuat',
        phongCon: [{ nhan: 'Phòng họp Tầng 2', x: 78.45, y: 24.15 }],
        noiThat: [{ loai: 'ban-hop', x: 75.4, y: 22.6, w: 5.8, h: 3.2 }],
      },
      // BAN GIÁM ĐỐC: Sát tường 83.25..92.85 × 20.65..27.60 (P. Giám đốc 83.25..89.20 + P. Phó GĐ 89.30..92.85)
      PBGD: {
        maKhoaPhong: 'PBGD',
        daGiac: [
          [83.25, 20.65],
          [92.85, 20.65],
          [92.85, 27.6],
          [83.25, 27.6],
        ],
        tamNhan: [88.3, 24.1],
        nhomMau: 'hanh-chinh',
        phongCon: [
          { nhan: 'P. Giám đốc', x: 86.2, y: 24.2 },
          { nhan: 'P. Phó GĐ', x: 91.0, y: 24.2 },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 84.2, y: 22.8, w: 3.6, h: 2.8 },
          { loai: 'ban-hop', x: 89.8, y: 22.8, w: 2.4, h: 2.8 },
        ],
      },
      // KHU KHÁM BỆNH VIP: Đa giác 8 đỉnh chuẩn 100% DWG (bám tường Đông 83.30, 3 phòng P. Tư vấn chéo 45° xuống 77.37, 42.28, khoét sạch VS/P. Chuẩn bị & né Thông tầng!)
      KHUVIP: {
        maKhoaPhong: 'KHUVIP',
        khoaLienKet: {
          maKhoa: 'KK2',
          tuKhoaPhong: 'vip',
          tenHienThi: 'Khu Khám Bệnh VIP',
          nhanNgan: 'Khu VIP',
          viTriMoTa: 'Tầng 2',
          tomTatPhong: 'Phòng VIP 1–6',
        },
        daGiac: [
          [65.2, 27.75],
          [83.3, 27.75],
          [83.3, 36.55],
          [77.37, 42.28],
          [73.7, 38.7],
          [58.15, 38.7],
          [58.15, 31.85],
          [65.2, 31.85],
        ],
        tamNhan: [71.5, 35.0],
        nhomMau: 'tiep-don',
        phongCon: [
          { nhan: 'Lấy mẫu XN | VIP 1–3', x: 73.0, y: 29.8 },
          { nhan: 'Khu chờ VIP', x: 67.8, y: 35.6 },
          { nhan: 'VIP 4 | Tư vấn | VIP 5–6', x: 79.4, y: 35.8 },
        ],
        noiThat: [
          { loai: 'quay-le-tan', x: 60.2, y: 34.8, w: 4.8, h: 1.7 },
          { loai: 'ghe-cho', x: 67.4, y: 34.6, w: 6.4, h: 2.0 },
          { loai: 'ban-lab', x: 67.4, y: 29.0, w: 2.0, h: 1.5 },
          { loai: 'ban-lab', x: 71.2, y: 29.0, w: 2.0, h: 1.5 },
          { loai: 'ban-lab', x: 75.0, y: 29.0, w: 2.0, h: 1.5 },
          { loai: 'ban-lab', x: 79.4, y: 29.0, w: 2.0, h: 1.5 },
        ],
      },
    },
    nhanKhuVucSan: [
      { nhan: 'TRỰC LÃNH ĐẠO', x: 50.5, y: -1.6, neoX: 56.54, neoY: 7.45 },
      { nhan: 'THÔNG TẦNG', x: 65.8, y: 44.0 },
    ],
  },

  // === TẦNG 3: Khớp 100% DWG từng góc lũng, 9 Phòng mổ, Khoa Dược, Sản phụ khoa, Sân thượng bắt đầu từ Trục 11 ===
  3: {
    thuTu: 3,
    loaiKhoi: 'chuyen-tiep',
    daGiacSan: DA_GIAC_TANG_3,
    sanThuong: [
      // Sân thượng lớn mặt Nam-Đông ôm chuẩn 2 mũi cánh chữ V & góc lũng Đông-Nam Khối đế
      {
        loai: 'vuon-cay',
        daGiac: [
          [33.6, 27.9],
          [46.74, 41.55],
          [47.74, 41.55],
          [51.48, 37.35],
          [52.28, 38.25],
          [64.38, 38.25],
          [65.17, 37.35],
          [68.92, 41.55],
          [69.92, 41.55],
          [83.05, 27.9],
          [83.4, 27.9],
          [83.4, 36.57],
          [67.55, 52.45],
          [33.6, 52.45],
        ],
      },
      // Sân lát phía Bắc giật cấp bắt đầu đúng tại Trục 11 (X = 65.25 .. 89.65, G–F)
      {
        loai: 'san-lat',
        daGiac: [
          [65.25, 5.1],
          [89.65, 5.1],
          [89.65, 11.55],
          [73.75, 11.55],
          [73.75, 11.15],
          [65.25, 11.15],
        ],
      },
    ],
    thongTang: [
      // Ô thông tầng Tây-Bắc cạnh Thang 1
      [
        [20.5, 5.1],
        [22.4, 5.1],
        [22.4, 12.1],
        [20.5, 12.1],
      ],
      // Ô thông tầng lớn Trục 5–7, D–B
      [
        [20.6, 28.0],
        [33.3, 28.0],
        [33.3, 39.8],
        [20.6, 39.8],
      ],
    ],
    hanhLang: [
      [
        [20.45, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [20.45, 20.6],
      ],
    ],
    thangMay: THANG_MAY_KHOI_DE,
    thangBo: THANG_BO_T3,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_3, 3.1, 'ngoai-kinh'),
      ...taoVachDwgTheoTang(3, 2.2, 0.22),
    ],
    chiTietCongCong: [
      // Khu Thân nhân chờ (Trục 10–11, G–F)
      { loai: 'ghe-cho', x: 59.2, y: 7.4, w: 5.2, h: 1.8 },
      // Giàn pergola lấy sáng & 5 bồn cây sân thượng Nam
      { loai: 'gian-hoa', x: 35.0, y: 47.0, w: 31.0, h: 4.2 },
      { loai: 'cay-xanh', x: 38.0, y: 42.2, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 46.5, y: 44.2, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 56.5, y: 44.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 66.5, y: 44.2, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 75.5, y: 38.5, w: 3.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'THÂN NHÂN CHỜ', x: 61.8, y: 8.6 },
      { nhan: 'P. HỘI CHẨN', x: 29.8, y: 50.1 },
      { nhan: 'SÂN THƯỢNG', x: 56.8, y: 48.2 },
    ],
    vungKhoa: {
      // KHOA PHẪU THUẬT - GMHS: 100% DWG khoét sạch Thang 1, Thông tầng, Lô-gia (17.05..22.55) & cụm VS/T.Đồ (49.00..51.45), khớp mũi chữ V + P. Kỹ thuật
      KGM: {
        maKhoaPhong: 'KGM',
        daGiac: [
          [0.55, 5.05],
          [17.05, 5.05],
          [17.05, 18.25],
          [22.55, 18.25],
          [22.55, 11.75],
          [49.0, 11.75],
          [49.0, 20.65],
          [58.2, 20.65],
          [58.2, 38.0],
          [52.3, 38.0],
          [52.3, 37.2],
          [51.48, 37.2],
          [47.74, 41.35],
          [46.78, 41.35],
          [46.78, 40.92],
          [33.6, 27.65],
          [18.6, 27.65],
          [18.6, 45.45],
          [0.55, 45.45],
        ],
        tamNhan: [11.0, 24.0],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'Phòng mổ 1–3', x: 9.2, y: 10.2 },
          { nhan: 'Phòng mổ 4–9', x: 9.2, y: 34.6 },
          { nhan: 'P. Chuẩn bị mổ | HL', x: 39.2, y: 15.0 },
          { nhan: 'P. Hồi tỉnh', x: 29.8, y: 24.1 },
          { nhan: 'Hành chính GMHS', x: 44.5, y: 33.4 },
        ],
        noiThat: [
          // Đủ 9 Phòng mổ áp lực dương (PM 1..9) khớp 100% DWG
          { loai: 'ban-mo', x: 14.4, y: 7.4, w: 2.2, h: 1.8 },
          { loai: 'ban-mo', x: 2.6, y: 9.2, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 2.6, y: 14.8, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 2.6, y: 22.8, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 10.4, y: 22.8, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 2.6, y: 31.8, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 10.4, y: 31.8, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 2.6, y: 40.2, w: 3.4, h: 2.4 },
          { loai: 'ban-mo', x: 10.4, y: 40.2, w: 3.4, h: 2.4 },
          { loai: 'giuong-benh', x: 24.0, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 31.8, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 39.6, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'quay-le-tan', x: 39.8, y: 24.6, w: 4.4, h: 1.8 },
        ],
      },
      // KHOA KIỂM SOÁT NHIỄM KHUẨN (Tiếp liệu thanh trùng — khớp 100% Bảng thang máy & tang-3.webp Trục 1–4, B–A: Rửa-Phân loại, Đóng gói T3.SW02.01, Kho tiệt trùng T3.SW02.02)
      KKS: {
        maKhoaPhong: 'KKS',
        daGiac: [
          [0.55, 45.65],
          [19.05, 45.65],
          [19.05, 52.35],
          [0.55, 52.35],
        ],
        tamNhan: [9.8, 49.0],
        nhomMau: 'ky-thuat',
        phongCon: [
          { nhan: 'Rửa | Phân loại', x: 3.4, y: 49.0 },
          { nhan: 'Đóng gói (T3.SW02.01)', x: 9.8, y: 49.0 },
          { nhan: 'Kho tiệt trùng (T3.SW02.02)', x: 16.0, y: 49.0 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 1.6, y: 47.6, w: 3.6, h: 1.6 },
          { loai: 'ban-lab', x: 7.4, y: 47.6, w: 4.8, h: 1.6 },
          { loai: 'ban-lab', x: 14.0, y: 47.6, w: 4.0, h: 1.6 },
        ],
      },
      // KHOA DƯỢC: Sát tường 30.55..58.55 × 5.05..9.70 (Kho chẵn, Kho lẻ, P. Hành chánh, P. Cấp phát thuốc)
      KDU: {
        maKhoaPhong: 'KDU',
        daGiac: [
          [30.55, 5.05],
          [58.55, 5.05],
          [58.55, 9.7],
          [30.55, 9.7],
        ],
        tamNhan: [44.6, 7.45],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'Kho chẵn', x: 36.6, y: 7.45 },
          { nhan: 'Kho lẻ', x: 47.2, y: 7.45 },
          { nhan: 'HC | Cấp phát', x: 55.2, y: 7.45 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 32.8, y: 6.6, w: 7.6, h: 1.8 },
          { loai: 'ban-lab', x: 44.0, y: 6.6, w: 6.2, h: 1.8 },
          { loai: 'quay-le-tan', x: 52.2, y: 6.6, w: 5.2, h: 1.8 },
        ],
      },
      // KHOA SẢN PHỤ KHOA: Sát tường mũi chữ V + P. Kỹ thuật, khoét sạch Thang 2 + P. Đệm & Sảnh thang Đông
      KSN: {
        maKhoaPhong: 'KSN',
        daGiac: [
          [73.75, 11.75],
          [96.2, 11.75],
          [96.2, 18.15],
          [93.0, 18.15],
          [93.0, 27.65],
          [83.0, 27.65],
          [69.85, 40.92],
          [69.85, 41.35],
          [68.95, 41.35],
          [65.17, 37.2],
          [64.38, 37.2],
          [64.38, 38.0],
          [58.45, 38.0],
          [58.45, 20.65],
          [73.75, 20.65],
        ],
        tamNhan: [77.5, 24.5],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'Tắm bé | Chờ sanh 1–2 | VIP', x: 84.5, y: 14.8 },
          { nhan: 'Sơ sinh | P. Sanh 1–3', x: 86.2, y: 24.8 },
          { nhan: 'Hậu sản | VIP', x: 74.2, y: 32.8 },
          { nhan: 'TK | HC Sản | BS', x: 60.8, y: 27.0 },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 78.0, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 85.0, y: 14.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 90.0, y: 14.8, w: 2.4, h: 1.6 },
          { loai: 'giuong-benh', x: 74.8, y: 31.8, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'giuong-benh', x: 70.6, y: 36.0, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'quay-le-tan', x: 70.4, y: 22.0, w: 4.2, h: 1.7 },
        ],
      },
    },
  },

  // === TẦNG 4: Khớp 100% DWG (Công viên Tâm linh + 3 Lỗ thông tầng + Khoa Tim mạch DSA + Khoa Nội tổng hợp) ===
  4: {
    thuTu: 4,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_TANG_4,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: [
          [0.45, 5.05],
          [20.25, 5.05],
          [20.25, 10.55],
          [16.85, 10.55],
          [16.85, 21.25],
          [20.25, 21.25],
          [20.25, 45.8],
          [33.6, 45.8],
          [33.6, 52.45],
          [0.45, 52.45],
        ],
      },
    ],
    thongTang: [
      // Ô thông tầng Tây-Bắc trong khối mở rộng T4 (20.5..22.4, 5.05..11.2)
      [
        [20.5, 5.05],
        [22.4, 5.05],
        [22.4, 11.2],
        [20.5, 11.2],
      ],
      // Ô thông tầng lớn Trục 5–7, D–B
      [
        [20.6, 28.0],
        [33.3, 28.0],
        [33.3, 45.2],
        [20.6, 45.2],
      ],
      // 3 Lỗ thông tầng kỹ thuật dọc trục 2–3 trên Công viên Tâm linh (đúng DWG T4)
      [
        [7.3, 8.6],
        [13.6, 8.6],
        [13.6, 14.0],
        [7.3, 14.0],
      ],
      [
        [7.3, 15.0],
        [13.6, 15.0],
        [13.6, 21.0],
        [7.3, 21.0],
      ],
      [
        [7.3, 22.0],
        [13.6, 22.0],
        [13.6, 27.4],
        [7.3, 27.4],
      ],
    ],
    hanhLang: [
      [
        [20.45, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [20.45, 20.6],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_4, 3.0, 'ngoai-kinh'),
      ...taoVachDwgTheoTang(4, 2.18, 0.22),
    ],
    chiTietCongCong: [
      // 7 bồn cây tròn Công viên Tâm linh đúng vị trí DWG T4
      { loai: 'cay-xanh', x: 5.5, y: 31.0, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 14.5, y: 31.0, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 5.5, y: 39.5, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 14.5, y: 39.5, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 5.5, y: 47.8, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 14.5, y: 47.8, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 25.2, y: 48.0, w: 3.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'CÔNG VIÊN TÂM LINH', x: 10.2, y: 35.5 },
      { nhan: 'PHÒNG CHỤP DSA', x: 46.0, y: 8.6 },
    ],
    vungKhoa: {
      // KHOA TIM MẠCH & CAN THIỆP TIM MẠCH (DSA): Khoét sạch Thông tầng Tây-Bắc (20.45..22.55, 5.0..11.75), bám mũi chữ V + P. Kỹ thuật
      KTM: {
        maKhoaPhong: 'KTM',
        daGiac: [
          [22.55, 5.0],
          [65.05, 5.0],
          [65.05, 11.45],
          [51.35, 11.45],
          [51.35, 20.65],
          [58.2, 20.65],
          [58.2, 38.0],
          [52.3, 38.0],
          [52.3, 37.2],
          [51.48, 37.2],
          [47.74, 41.35],
          [46.78, 41.35],
          [46.78, 40.92],
          [33.6, 27.65],
          [20.45, 27.65],
          [20.45, 11.75],
          [22.55, 11.75],
        ],
        tamNhan: [38.5, 23.5],
        nhomMau: 'can-lam-sang',
        phongCon: [
          { nhan: 'Phòng chụp DSA | CPU', x: 47.0, y: 8.2 },
          { nhan: 'P. Cấp cứu | Hồi tỉnh', x: 42.0, y: 15.0 },
          { nhan: 'P. VIP 4.1–4.4', x: 26.8, y: 24.8 },
          { nhan: 'P. Bệnh 4.5–4.7', x: 41.6, y: 32.4 },
        ],
        noiThat: [
          { loai: 'may-cdha', x: 43.2, y: 7.4, w: 5.0, h: 3.4 },
          { loai: 'giuong-benh', x: 22.8, y: 13.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 31.2, y: 13.8, w: 3.2, h: 1.6 },
          { loai: 'giuong-benh', x: 22.4, y: 23.2, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 29.2, y: 23.2, w: 3.0, h: 1.6 },
          { loai: 'ban-hop', x: 52.8, y: 23.6, w: 3.6, h: 1.8 },
          { loai: 'ban-hop', x: 52.8, y: 30.2, w: 3.6, h: 1.8 },
          { loai: 'giuong-benh', x: 38.0, y: 31.8, w: 3.0, h: 1.6, goc: 45 },
          { loai: 'giuong-benh', x: 42.4, y: 36.2, w: 3.0, h: 1.6, goc: 45 },
          { loai: 'quay-le-tan', x: 40.6, y: 22.8, w: 4.0, h: 1.7 },
        ],
      },
      // KHOA NỘI TỔNG HỢP: Sát tường mũi chữ V + P. Kỹ thuật, khoét sạch Thang 2 + P. Đệm & Sảnh thang Đông
      KNT: {
        maKhoaPhong: 'KNT',
        daGiac: [
          [73.75, 11.75],
          [96.2, 11.75],
          [96.2, 18.15],
          [93.0, 18.15],
          [93.0, 27.65],
          [83.0, 27.65],
          [69.85, 40.92],
          [69.85, 41.35],
          [68.95, 41.35],
          [65.17, 37.2],
          [64.38, 37.2],
          [64.38, 38.0],
          [58.45, 38.0],
          [58.45, 20.65],
          [73.75, 20.65],
        ],
        tamNhan: [77.5, 24.5],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. Bệnh 4.16–4.17 | VIP 4.14–4.15', x: 85.2, y: 14.5 },
          { nhan: 'P. VIP 4.11–4.13', x: 86.8, y: 24.8 },
          { nhan: 'P. Bệnh 4.8–4.10', x: 72.8, y: 32.4 },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 75.5, y: 14.8, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 83.2, y: 14.8, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 90.2, y: 14.8, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 83.6, y: 23.2, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 89.2, y: 23.2, w: 3.0, h: 1.6 },
          { loai: 'ban-hop', x: 59.8, y: 23.6, w: 3.6, h: 1.8 },
          { loai: 'ban-hop', x: 59.8, y: 30.2, w: 3.6, h: 1.8 },
          { loai: 'giuong-benh', x: 74.8, y: 31.8, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'giuong-benh', x: 70.6, y: 36.0, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'quay-le-tan', x: 71.0, y: 22.8, w: 4.0, h: 1.7 },
        ],
      },
    },
  },

  // === TẦNG 5: Khớp Bảng thang máy & tang-5.webp — Khoa Ung bướu (Trái) & Khoa Ngoại tổng hợp (Phải) ===
  5: taoTangThapChuVDoiXung(
    5,
    { ma: 'KUB', nhomMau: 'lam-sang' },
    { ma: 'KNK', nhomMau: 'lam-sang' },
  ),

  // === TẦNG 6: Khớp Bảng thang máy & tang-6.webp — Khoa Liên chuyên khoa (Trái) & Khoa Nhi (Phải) ===
  6: taoTangThapChuVDoiXung(
    6,
    { ma: 'KMH', nhomMau: 'lam-sang' },
    { ma: 'KNH', nhomMau: 'lam-sang' },
  ),

  // === TẦNG 7: Khớp Bảng thang máy & tang-7.webp — Thẩm mỹ DNC - La Ratio (Trái) & Đơn vị Thận nhân tạo (Phải — giường lọc máu) ===
  7: taoTangThapChuVDoiXung(
    7,
    { ma: 'QTM', nhomMau: 'lam-sang' },
    { ma: 'DNTNT', nhomMau: 'can-lam-sang' },
    { loaiTrai: 'giuong-benh', loaiPhai: 'giuong-benh', laThamMyTrai: true },
  ),

  // === TẦNG 8: Khớp 100% DWG từng phòng & góc lũng — YHCT (KPH), P. Chủ tịch HĐQT góc Tây (CTY), Ban Trợ lý & Họp HĐQT (BTLCC) ===
  8: {
    thuTu: 8,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      [
        [20.45, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [20.45, 20.6],
      ],
      [
        [39.2, 20.6],
        [42.6, 20.6],
        [51.2, 29.8],
        [48.4, 32.4],
      ],
      [
        [74.0, 20.6],
        [77.4, 20.6],
        [68.0, 32.4],
        [65.2, 29.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh'),
      ...taoVachDwgTheoTang(8, 2.18, 0.22),
    ],
    chiTietCongCong: [
      // Khu Đào tạo · Họp (Dải Bắc Cánh Tây sát Thang 1, Trục 5–7)
      { loai: 'ban-hop', x: 21.8, y: 13.8, w: 4.8, h: 2.8 },
      { loai: 'ban-hop', x: 28.2, y: 13.8, w: 5.0, h: 2.8 },
      { loai: 'ban-hop', x: 34.7, y: 13.8, w: 4.8, h: 2.8 },
      // Phòng Truyền thống (Khối Trung tâm Tầng 8, Trục 9–11 · E–C)
      { loai: 'ban-hop', x: 54.2, y: 22.6, w: 8.2, h: 2.6 },
      { loai: 'ban-hop', x: 54.0, y: 31.2, w: 8.6, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'KHU ĐÀO TẠO | HỌP', x: 26.6, y: 15.2 },
      { nhan: 'PHÒNG TRUYỀN THỐNG', x: 58.3, y: 34.4 },
    ],
    vungKhoa: {
      // KHOA YHCT & PHCN: Cánh chéo Phải (Đông-Nam) Tầng 8 bám chuẩn mũi chữ V (64.85..82.80 × 20.65..41.35)
      KPH: {
        maKhoaPhong: 'KPH',
        daGiac: [
          [64.85, 20.65],
          [82.8, 20.65],
          [82.8, 27.65],
          [69.85, 40.92],
          [69.85, 41.35],
          [68.95, 41.35],
          [65.17, 37.2],
          [64.85, 37.2],
        ],
        tamNhan: [74.2, 26.8],
        nhomMau: 'lam-sang',
        phongCon: [
          { nhan: 'P. Hành chính | Quầy trực', x: 67.6, y: 24.4 },
          { nhan: 'Khu điều trị YHCT | PHCN', x: 72.6, y: 29.2 },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 65.8, y: 21.8, w: 3.2, h: 1.6 },
          { loai: 'ban-lab', x: 65.8, y: 25.0, w: 3.2, h: 1.6 },
          { loai: 'quay-le-tan', x: 71.2, y: 22.4, w: 4.4, h: 1.7 },
          { loai: 'giuong-benh', x: 75.5, y: 30.1, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'giuong-benh', x: 71.7, y: 33.9, w: 3.0, h: 1.6, goc: -45 },
          { loai: 'giuong-benh', x: 68.4, y: 37.2, w: 2.8, h: 1.5, goc: -45 },
        ],
      },
      // CHỦ TỊCH HỘI ĐỒNG QUẢN TRỊ / HỘI ĐỒNG TRƯỜNG: Sát tường 20.45..27.10 × 20.70..27.65 (khóa T8-24, không nhô hành lang!)
      CTY: {
        maKhoaPhong: 'CTY',
        daGiac: [
          [20.45, 20.7],
          [27.1, 20.7],
          [27.1, 27.65],
          [20.45, 27.65],
        ],
        tamNhan: [23.8, 24.2],
        nhomMau: 'hanh-chinh',
        phongCon: [{ nhan: 'P. Chủ tịch HĐQT (T8-24)', x: 23.8, y: 24.2 }],
        noiThat: [{ loai: 'ban-hop', x: 21.8, y: 22.8, w: 4.0, h: 2.6 }],
      },
      // BAN TRỢ LÝ CẤP CAO & PHÒNG HỌP HĐQT: Cánh Tây Bắc sát lõi thang máy trung tâm (Trục 8–9 · 40.20..51.35 × 11.75..18.05)
      BTLCC: {
        maKhoaPhong: 'BTLCC',
        daGiac: [
          [40.2, 11.75],
          [51.35, 11.75],
          [51.35, 18.05],
          [40.2, 18.05],
        ],
        tamNhan: [48.2, 14.5],
        nhomMau: 'hanh-chinh',
        phongCon: [{ nhan: 'Ban Trợ lý | P. Họp HĐQT', x: 45.6, y: 14.9 }],
        noiThat: [{ loai: 'ban-hop', x: 41.4, y: 13.5, w: 6.8, h: 2.8 }],
      },
    },
  },

  // === TẦNG 9: Khớp 100% DWG — Công viên Hải Thượng Lãn Ông + Hội trường có 2 cánh thoát hiểm + Nhà hàng/Căn tin (TDD) ===
  9: {
    thuTu: 9,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_9_NHA,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: DA_GIAC_TANG_9_VUON_MAI,
      },
      // Vườn chéo 45° cánh phải kế bên Hội trường khớp chuẩn mũi chữ V DWG
      {
        loai: 'vuon-cay',
        daGiac: [
          [64.9, 27.9],
          [82.8, 27.9],
          [69.92, 41.35],
          [68.92, 41.35],
          [66.7, 37.25],
          [66.7, 35.7],
          [64.9, 34.3],
        ],
      },
    ],
    hanhLang: [
      [
        [51.6, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [51.6, 20.6],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_NHA, 3.3, 'ngoai-kinh'),
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_VUON_MAI, 1.15, 'lan-can', [3]),
      ...taoVachDwgTheoTang(9, 2.25, 0.22),
    ],
    chiTietCongCong: [
      // Công viên Hải Thượng Lãn Ông (đúng 4 cây lớn vườn Tây + cây vườn chéo phải DWG T9)
      { loai: 'gian-hoa', x: 21.5, y: 18.4, w: 28.0, h: 2.8 },
      { loai: 'cay-xanh', x: 30.8, y: 14.5, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 46.2, y: 14.5, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 26.8, y: 24.5, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 38.8, y: 29.0, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 70.5, y: 33.2, w: 3.2, h: 3.2 },
      // Hội trường lớn trung tâm (các dãy ghế & Sân khấu sát Nam)
      { loai: 'ghe-hoi-truong', x: 52.8, y: 23.0, w: 10.6, h: 1.6 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 25.8, w: 10.6, h: 1.6 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 28.6, w: 10.6, h: 1.6 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 31.4, w: 10.6, h: 1.6 },
      { loai: 'san-khau', x: 52.4, y: 34.8, w: 11.4, h: 2.8 },
    ],
    nhanKhuVucSan: [
      { nhan: 'CÔNG VIÊN HẢI THƯỢNG LÃN ÔNG', x: 34.5, y: 22.8 },
      { nhan: 'HỘI TRƯỜNG', x: 58.3, y: 30.0 },
    ],
    vungKhoa: {
      // CĂN TIN · TỔ DINH DƯỠNG: Sát tường Nhà hàng VIP, Khu Bếp, Nhà hàng & Kho (né Thang 2 & Sảnh thang Đông)
      TDD: {
        maKhoaPhong: 'TDD',
        daGiac: [
          [73.75, 11.75],
          [96.2, 11.75],
          [96.2, 18.15],
          [93.0, 18.15],
          [93.0, 24.25],
          [96.2, 24.25],
          [96.2, 27.65],
          [64.85, 27.65],
          [64.85, 20.65],
          [73.75, 20.65],
        ],
        tamNhan: [80.8, 23.2],
        nhomMau: 'ky-thuat',
        phongCon: [
          { nhan: 'Nhà hàng VIP', x: 84.5, y: 15.2 },
          { nhan: 'Khu Bếp', x: 92.6, y: 15.2 },
          { nhan: 'Nhà hàng | Căn tin', x: 78.6, y: 24.0 },
        ],
        noiThat: [
          // Nhà hàng VIP phía Bắc (2×2 cụm bàn ăn đặt gọn trong khoang Nhà hàng VIP 78.2..88.2, tách hẳn vách Vệ sinh chuẩn tang-9.webp)
          { loai: 'ban-can-tin', x: 79.4, y: 12.6, w: 2.8, h: 2.3 },
          { loai: 'ban-can-tin', x: 84.2, y: 12.6, w: 2.8, h: 2.3 },
          { loai: 'ban-can-tin', x: 79.4, y: 15.5, w: 2.8, h: 2.3 },
          { loai: 'ban-can-tin', x: 84.2, y: 15.5, w: 2.8, h: 2.3 },
          // Khu Bếp Dinh dưỡng phía Đông-Bắc (2 đảo sơ chế inox chuẩn tang-9.webp)
          { loai: 'ban-lab', x: 89.6, y: 12.6, w: 5.2, h: 2.0 },
          { loai: 'ban-lab', x: 89.6, y: 15.6, w: 5.2, h: 2.0 },
          // Quầy thu ngân Căn tin đặt đúng góc Tây-Bắc sát cửa đôi hành lang (ổ mạng T9.SW02.02 chuẩn 1:1 tang-9.webp!)
          { loai: 'quay-le-tan', x: 65.5, y: 21.8, w: 3.4, h: 1.6 },
          // Cụm bàn ăn Nhà hàng / Căn tin phía Nam
          { loai: 'ban-can-tin', x: 71.2, y: 22.4, w: 3.4, h: 3.2 },
          { loai: 'ban-can-tin', x: 77.6, y: 22.4, w: 3.4, h: 3.2 },
          { loai: 'ban-can-tin', x: 84.0, y: 22.4, w: 3.4, h: 3.2 },
          { loai: 'ban-can-tin', x: 89.2, y: 22.4, w: 3.2, h: 3.2 },
        ],
      },
    },
  },

  // === TẦNG 10 / TẦNG KỸ THUẬT: Khớp 100% DWG (+36.450 / +36.400) ===
  10: {
    thuTu: 10,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_10,
    sanThuong: [
      // Mái tôn sóng che trên Hội trường Tầng 9
      {
        loai: 'mai-ton',
        daGiac: [
          [51.5, 20.85],
          [64.75, 20.85],
          [64.75, 38.05],
          [51.5, 38.05],
        ],
      },
      // Sân thượng lộ thiên (+36.400) ôm quanh khối nhô P. Quản lý
      {
        loai: 'san-lat',
        daGiac: [
          [64.85, 20.85],
          [89.2, 20.85],
          [89.2, 24.3],
          [96.3, 24.3],
          [96.3, 27.75],
          [64.85, 27.75],
        ],
      },
      // Mái BTCT trên nóc Thang 1 cánh Tây (khớp hốc Thang 1 16.95..20.35)
      {
        loai: 'san-lat',
        daGiac: [
          [16.95, 10.65],
          [20.35, 10.65],
          [20.35, 21.15],
          [16.95, 21.15],
        ],
      },
    ],
    hanhLang: [
      [
        [65.2, 18.2],
        [96.2, 18.2],
        [96.2, 20.6],
        [65.2, 20.6],
      ],
    ],
    thangMay: [{ x: 96.45, y: 21.85, w: 2.95, h: 2.15 }],
    thangBo: [
      { x: 65.4, y: 11.35, w: 8.1, h: 4.55, huong: 'doc' }, // Thang 2
      { x: 96.45, y: 10.75, w: 3.15, h: 7.25, huong: 'doc' }, // Thang 3
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_10, 3.2, 'ngoai-dac'),
      // Lan can bao Sân thượng +36.400
      { x1: 64.85, y1: 27.75, x2: 96.3, y2: 27.75, cao: 1.1, day: 0.24, loai: 'lan-can' },
      { x1: 96.3, y1: 24.3, x2: 96.3, y2: 27.75, cao: 1.1, day: 0.24, loai: 'lan-can' },
      ...taoVachDwgTheoTang(10, 2.25, 0.22),
    ],
    chiTietCongCong: [
      // P. Kỹ thuật thang máy (tủ điều khiển tời máy thẳng trục 4 thang máy chính)
      { loai: 'tu-server', x: 55.4, y: 13.6, w: 5.4, h: 2.2 },
      { loai: 'tu-server', x: 55.4, y: 16.8, w: 5.4, h: 2.0 },
      // Khu Nhà giặt công nghiệp (+36.450): Kho vải sạch, P. Giặt ủi, Kho hóa chất & Kho KT
      { loai: 'ban-lab', x: 74.6, y: 13.8, w: 3.0, h: 2.8 },
      { loai: 'ban-hop', x: 79.4, y: 14.4, w: 3.0, h: 1.8 },
      { loai: 'may-giat-cn', x: 84.0, y: 13.2, w: 2.2, h: 2.0 },
      { loai: 'may-giat-cn', x: 86.8, y: 13.2, w: 2.2, h: 2.0 },
      { loai: 'may-giat-cn', x: 89.6, y: 13.2, w: 2.2, h: 2.0 },
      { loai: 'tu-server', x: 93.8, y: 12.6, w: 2.0, h: 1.8 },
      { loai: 'tu-server', x: 93.8, y: 15.2, w: 2.0, h: 1.8 },
      // P. Quản lý (nhô phía Nam 89.3..93.6, 20.8..24.1)
      { loai: 'ban-hop', x: 90.0, y: 21.8, w: 3.0, h: 1.5 },
    ],
    nhanKhuVucSan: [
      { nhan: 'MÁI BTCT', x: 18.6, y: 16.0 },
      { nhan: 'P. KỸ THUẬT THANG MÁY', x: 58.3, y: 16.0 },
      { nhan: 'KHU NHÀ GIẶT (+36.450)', x: 84.2, y: 15.2 },
      { nhan: 'P. QUẢN LÝ', x: 91.5, y: 22.6 },
      { nhan: 'SÂN THƯỢNG (+36.400)', x: 76.5, y: 24.4 },
      { nhan: 'MÁI TÔN (HỘI TRƯỜNG)', x: 58.3, y: 29.8 },
    ],
    vungKhoa: {},
  },
};

/** Kiểm tra 1 điểm 2D (tọa độ màn hình) có nằm trong đa giác lồi/lõm hay không (Ray-casting) */
export function diemTrongDaGiac(px: number, py: number, daGiac: ReadonlyArray<Diem2D>): boolean {
  let inside = false;
  for (let i = 0, j = daGiac.length - 1; i < daGiac.length; j = i++) {
    const xi = daGiac[i][0];
    const yi = daGiac[i][1];
    const xj = daGiac[j][0];
    const yj = daGiac[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
