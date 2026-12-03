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
    | 'may-phat-dien';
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
  /** Phân khu kiến trúc nổi bật gắn trực tiếp tới 1 tab phòng của khoa gốc (VD: Khu Khám VIP -> KK2) */
  khoaLienKet?: {
    maKhoa: string;
    tuKhoaPhong: string;
    tenHienThi: string;
    nhanNgan: string;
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
  nhanKhuVucSan?: Array<{ nhan: string; x: number; y: number }>;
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

/** Sinh các vách ngăn phòng dọc theo dải chữ nhật (tự chừa cửa mở về phía hành lang) */
function taoDayPhongDoc(
  xStart: number,
  xEnd: number,
  yBack: number,
  yFront: number,
  soPhong: number,
  cao = 2.1,
): DoanTuong3D[] {
  const walls: DoanTuong3D[] = [];
  const step = (xEnd - xStart) / soPhong;
  for (let i = 1; i < soPhong; i++) {
    const x = xStart + i * step;
    walls.push({ x1: x, y1: yBack, x2: x, y2: yFront, cao, day: 0.35, loai: 'vach-ngan' });
  }
  return walls;
}

/**
 * ĐA GIÁC KHỐI ĐẾ VÁT GÓC 45° SẢNH CHÍNH (Hầm B, Tầng 1, Tầng 2 — Trục 1..16 × G..A)
 * Cạnh vát 45° mặt tiền Đông-Nam đúng bản vẽ tang-1.webp & tang-2.webp: từ (X16=99.45, YD=27.8) xuống (74.85, YA=52.4)
 */
export const DA_GIAC_KHOI_DE: Diem2D[] = [
  [X1, YG],
  [92.6, YG],
  [92.6, YF],
  [X16, YF],
  [X16, YD],
  [74.85, YA],
  [X1, YA],
];

/**
 * ĐA GIÁC TẦNG 3 (Khối chuyển tiếp khớp 100% tang-3.webp):
 * - Cánh Tây (Trục 1–5, G–A): 8 Phòng mổ áp lực dương + Tiếp liệu thanh trùng (KSNK) + P. Hội chẩn (Trục 5–7, B–A)
 * - Dải Bắc (Trục 5–12, G–F): Khoa Dược giật cấp chính xác tại Trục 12 (73.70)
 * - Trung tâm & Cánh Đông: Khối chữ V đối xứng Trục 10 (58.10) chứa Hồi tỉnh, Hành chính Phẫu thuật & Khoa Sản phụ khoa
 */
export const DA_GIAC_TANG_3: Diem2D[] = [
  [X1, YG],
  [X12, YG],
  [X12, YF],
  [X16, YF],
  [X16, YD],
  [X13, YD],
  [69.2, 41.3],
  [X11, YC],
  [X11, 38.6],
  [X9, 38.6],
  [X9, YC],
  [47.0, 41.3],
  [X7, YD],
  [X5, YD],
  [X5, YB],
  [X7, YB],
  [X7, YA],
  [X1, YA],
];

/**
 * ĐA GIÁC TẦNG 4 (Khớp 100% tang-4.webp):
 * - Khối tháp chữ V chuẩn Trục 4..16 đối xứng Trục 10 (58.10) + dải Bắc DSA/Hồi tỉnh từ Trục 5..12 lên tận Trục G (5.60)
 * - Toàn bộ cánh Tây Trục 1..4 (G–A) & dải Nam Trục 4..7 là Công viên Tâm linh ngoài trời
 */
export const DA_GIAC_TANG_4: Diem2D[] = [
  [X4, YF],
  [X5, YF],
  [X5, YG],
  [X12, YG],
  [X12, YF],
  [X16, YF],
  [X16, 25.0],
  [X15, 25.0],
  [X15, YD],
  [X13, YD],
  [69.2, 41.3],
  [X11, YC],
  [X11, 38.6],
  [X9, 38.6],
  [X9, YC],
  [47.0, 41.3],
  [X7, YD],
  [X5, YD],
  [X5, 22.0],
  [X4, 22.0],
];

/**
 * ĐA GIÁC KHỐI THÁP CHỮ V / CÁNH BƯỚM ĐẶC TRƯNG (Tầng 5, 6, 7, 8 — Trục 4..16 = 82,70 m)
 * Đối xứng chính xác từng milimét qua Trục 10 (X = 58.10 m), có 2 khối thang bộ giật lùi hai đầu (Thang 1 & Thang 3)
 * và 2 cánh chéo 45° đối xứng hoàn hảo (7→8.5 & 13→11.5).
 */
export const DA_GIAC_THAP_CHU_V: Diem2D[] = [
  [X4, 11.8],
  [X5, 11.8],
  [X5, YF],
  [X15, YF],
  [X15, 11.8],
  [X16, 11.8],
  [X16, 25.0],
  [X15, 25.0],
  [X15, YD],
  [X13, YD],
  [69.2, 41.3],
  [X11, YC],
  [X11, 38.6],
  [X9, 38.6],
  [X9, YC],
  [47.0, 41.3],
  [X7, YD],
  [X5, YD],
  [X5, 22.0],
  [X4, 22.0],
];

/**
 * ĐA GIÁC TẦNG 9 — KHỐI NHÀ KÍN (Trục 9..16 khớp 100% tang-9.webp):
 * Sảnh thang máy + Hội trường lớn (Trục 9–11, E–C) + Nhà hàng VIP / Căn tin / Khu Bếp (Trục 11–16, F–D)
 */
export const DA_GIAC_TANG_9_NHA: Diem2D[] = [
  [X9, YF],
  [X15, YF],
  [X15, 11.8],
  [X16, 11.8],
  [X16, 25.0],
  [X15, 25.0],
  [X15, YD],
  [X11, YD],
  [X11, 39.2],
  [X9, 39.2],
];

/** Vườn mái Công viên Hải Thượng Lãn Ông (Nửa cánh Tây Tầng 9: Trục 4..9 gồm cả cánh chéo 45° trái) */
export const DA_GIAC_TANG_9_VUON_MAI: Diem2D[] = [
  [X4, 11.8],
  [X5, 11.8],
  [X5, YF],
  [X9, YF],
  [X9, YC],
  [47.0, 41.3],
  [X7, YD],
  [X5, YD],
  [X5, 22.0],
  [X4, 22.0],
];

/**
 * ĐA GIÁC TẦNG HẦM (Khớp 100% bản vẽ cập nhật 13/09/2024 `tang-0.webp`, cốt -3.200 / -3.150):
 * - Khối chính Trục 5..15 × Trục I..D (82,70 m × 35,40 m — mở rộng 2 nhịp H–I lên phía Bắc dưới sân nội bộ)
 * - Nhô hốc Thang 1 + P. Đệm phía Tây (Trục 4..5, F–E)
 * - Nhô hốc Thang 3 + P. Đệm + P. Đồ dơ phía Đông (Trục 15..16, F–D) & hộp lỗ thông gió máy phát (Trục 13..16, D)
 */
export const DA_GIAC_TANG_HAM: Diem2D[] = [
  [X5, YI],
  [X15, YI],
  [X15, 10.6],
  [X16, 10.6],
  [X16, YD + 1.0],
  [X13, YD + 1.0],
  [X13, YD],
  [X5, YD],
  [X5, 19.4],
  [X4, 19.4],
  [X4, 10.6],
  [X5, 10.6],
];

/**
 * ĐA GIÁC TẦNG 10 / TẦNG KỸ THUẬT (Khớp 100% bản vẽ cập nhật 13/09/2024 `tang-10.webp`, cốt +36.450):
 * - Dải nhà kín phía Bắc Trục 9..15 × Trục F..E (P. Kỹ thuật thang máy, Thang 2, Khu Nhà giặt, Kho hóa chất/KT)
 * - Nhô khối P. Quản lý phía Nam Trục E (Trục 14..15) + hốc Thang 3 / Lô-gia (Trục 15..16)
 */
export const DA_GIAC_TANG_10: Diem2D[] = [
  [X9, YF],
  [X15, YF],
  [X15, 11.4],
  [X16, 11.4],
  [X16, YE + 3.4],
  [X14, YE + 3.4],
  [X14, YE],
  [X9, YE],
];

/** Lõi 6 thang máy chuẩn xuyên suốt từ Hầm đến Tầng 10 (thẳng trục giữa Trục 9 = 51.50 và Trục 11 = 64.70) */
const THANG_MAY_CHUAN: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: X9 + 0.2, y: YF + 0.4, w: 3.2, h: 7.8 },
  { x: X11 - 3.4, y: YF + 0.4, w: 3.2, h: 7.8 },
];

const THANG_BO_KHOI_DE: KhungThangBo[] = [
  { x: X4 + 0.2, y: YF + 0.3, w: 3.1, h: 6.2, huong: 'doc' }, // Thang 1 (Trục 4–5)
  { x: 68.5, y: YF + 0.3, w: 4.5, h: 5.4, huong: 'doc' }, // Thang 2 (Trục 11–12)
  { x: X15 + 0.2, y: YF + 0.3, w: 3.1, h: 6.2, huong: 'doc' }, // Thang 3 (Trục 15–16)
  { x: 23.6, y: 40.8, w: 8.6, h: 4.6, huong: 'ngang' }, // Thang 4 (Trục 5–7, B)
];

const THANG_BO_THAP_V: KhungThangBo[] = [
  { x: X4 + 0.2, y: YF + 0.2, w: 3.1, h: 6.2, huong: 'doc' }, // Thang 1
  { x: 68.5, y: YF + 0.2, w: 4.5, h: 5.4, huong: 'doc' }, // Thang 2
  { x: X15 + 0.2, y: YF + 0.2, w: 3.1, h: 6.2, huong: 'doc' }, // Thang 3
];

/** Dựng một tầng Khối Tháp Chữ V tiêu chuẩn (Tầng 5, Tầng 6, Tầng 7) khớp chính xác tang-5/6/7.webp */
function taoTangThapChuVDoiXung(
  thuTu: number,
  khoaTrai: { ma: string; nhomMau: NhomMauKhuVuc },
  khoaPhai: { ma: string; nhomMau: NhomMauKhuVuc },
  laPhongDaoTaoHoacThamMy = false,
): HinhHocSanTangCad {
  const tuongBao = taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh');
  const tuongNoiBoChung: DoanTuong3D[] = [
    // Tường dọc hai bên hành lang ngang chính (Trục E: Y = 19.6 .. 22.0)
    { x1: X5, y1: 19.6, x2: X9, y2: 19.6, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: X11, y1: 19.6, x2: X15, y2: 19.6, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: X5, y1: 22.0, x2: 39.2, y2: 22.0, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: 77.0, y1: 22.0, x2: X15, y2: 22.0, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    // Khối hành chính trung tâm giữa 2 cánh chữ V (Trục 9–11: P. ĐD trưởng, P. Trưởng khoa, P. Bác sĩ, P. Nhân viên)
    { x1: X9, y1: 22.0, x2: X9, y2: 37.8, cao: 2.25, day: 0.38, loai: 'vach-ngan' },
    { x1: X11, y1: 22.0, x2: X11, y2: 37.8, cao: 2.25, day: 0.38, loai: 'vach-ngan' },
    { x1: X10, y1: 22.0, x2: X10, y2: 36.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: X9, y1: 26.8, x2: X11, y2: 26.8, cao: 2.0, day: 0.3, loai: 'vach-ngan' },
    { x1: X9, y1: 31.6, x2: X11, y2: 31.6, cao: 2.0, day: 0.3, loai: 'vach-ngan' },
    { x1: X9, y1: 35.8, x2: X11, y2: 35.8, cao: 2.0, day: 0.3, loai: 'vach-ngan' },
  ];

  // Vách chia buồng bệnh/phòng chức năng cho Cánh Trái & Cánh Phải (gồm cả vách chéo 45° chuẩn CAD!)
  const vachTrai: DoanTuong3D[] = [
    ...taoDayPhongDoc(X5, X9, YF + 0.3, 19.4, 4, 2.15),
    ...taoDayPhongDoc(X5, X7, 22.2, YD - 0.3, 2, 2.1),
    // Vách ngăn 3 buồng bệnh dọc cánh chéo 45° bên trái
    { x1: 38.0, y1: 32.2, x2: 43.2, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: 42.6, y1: 36.8, x2: 47.8, y2: 31.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
  ];

  const vachPhai: DoanTuong3D[] = [
    ...taoDayPhongDoc(X12, X15, YF + 0.3, 19.4, 3, 2.15),
    ...taoDayPhongDoc(X13, X15, 22.2, YD - 0.3, 2, 2.1),
    // Vách ngăn 3 buồng bệnh dọc cánh chéo 45° bên phải (đối xứng qua X10 = 58.1)
    { x1: 78.2, y1: 32.2, x2: 73.0, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: 73.6, y1: 36.8, x2: 68.4, y2: 31.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
  ];

  const itemLoai: ChiTietNoiThat3D['loai'] = laPhongDaoTaoHoacThamMy ? 'ban-huan-luyen' : 'giuong-benh';

  const noiThatTrai: ChiTietNoiThat3D[] = [
    // Dãy phòng phía Bắc (Trục 5–9, F–E)
    { loai: itemLoai, x: 22.0, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 22.0, y: 16.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 29.2, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 29.2, y: 16.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 36.6, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 36.6, y: 16.8, w: 3.4, h: 1.8 },
    // P. Huấn luyện (Trục 8–9, F–E đúng tang-5.webp!)
    { loai: 'ban-huan-luyen', x: 44.2, y: 14.0, w: 5.2, h: 4.2 },
    // Quầy Điều dưỡng trực chữ L + cạnh chéo 45° ngã ba Trục 8 (khớp 100% tang-5.webp!)
    { loai: 'quay-le-tan', x: 40.4, y: 22.6, w: 4.6, h: 1.7 },
    { loai: 'quay-le-tan', x: 41.2, y: 25.4, w: 4.0, h: 1.5, goc: 45 },
    // Giường bệnh trong 3 phòng cánh chéo 45° trái (căn gọn hoàn toàn bên trong mặt kính 45°)
    { loai: itemLoai, x: 37.7, y: 30.1, w: 3.0, h: 1.6, goc: 45 },
    { loai: itemLoai, x: 41.5, y: 33.9, w: 3.0, h: 1.6, goc: 45 },
    { loai: itemLoai, x: 45.0, y: 37.2, w: 2.8, h: 1.5, goc: 45 },
  ];

  const noiThatPhai: ChiTietNoiThat3D[] = [
    // Dãy phòng phía Bắc (Trục 12–15, F–E)
    { loai: itemLoai, x: 75.5, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 75.5, y: 16.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 83.4, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 83.4, y: 16.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 90.6, y: 13.8, w: 3.4, h: 1.8 },
    { loai: itemLoai, x: 90.6, y: 16.8, w: 3.4, h: 1.8 },
    // Quầy Điều dưỡng trực chữ L + cạnh chéo -45° ngã ba Trục 12 (đối xứng 100% tang-5.webp!)
    { loai: 'quay-le-tan', x: 71.2, y: 22.6, w: 4.6, h: 1.7 },
    { loai: 'quay-le-tan', x: 71.0, y: 25.4, w: 4.0, h: 1.5, goc: -45 },
    // Giường bệnh trong 3 phòng cánh chéo 45° phải (đối xứng hoàn hảo qua Trục 10 = 58.1)
    { loai: itemLoai, x: 75.5, y: 30.1, w: 3.0, h: 1.6, goc: -45 },
    { loai: itemLoai, x: 71.7, y: 33.9, w: 3.0, h: 1.6, goc: -45 },
    { loai: itemLoai, x: 68.4, y: 37.2, w: 2.8, h: 1.5, goc: -45 },
  ];

  return {
    thuTu,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      // Hành lang ngang chính (Trục E)
      [
        [X5, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X5, 22.0],
      ],
      // Nhánh hành lang chéo trái 45°
      [
        [39.0, 21.8],
        [42.4, 21.8],
        [51.2, 30.8],
        [48.4, 33.4],
      ],
      // Nhánh hành lang chéo phải 45°
      [
        [73.8, 21.8],
        [77.2, 21.8],
        [67.8, 33.4],
        [65.0, 30.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [...tuongBao, ...tuongNoiBoChung],
    chiTietCongCong: [],
    vungKhoa: {
      [khoaTrai.ma]: {
        maKhoaPhong: khoaTrai.ma,
        daGiac: [
          [X5 + 0.3, YF + 0.4],
          [X9 - 0.3, YF + 0.4],
          [X9 - 0.3, 19.4],
          [X10 - 0.2, 22.2],
          [X10 - 0.2, 38.2],
          [X9, 38.2],
          [47.0, 40.8],
          [X7, 27.4],
          [X5 + 0.3, 27.4],
        ],
        tamNhan: [38.2, 24.5],
        nhomMau: khoaTrai.nhomMau,
        vachNoiBo: vachTrai,
        noiThat: noiThatTrai,
      },
      [khoaPhai.ma]: {
        maKhoaPhong: khoaPhai.ma,
        daGiac: [
          [X11 + 0.3, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X13, 27.4],
          [69.2, 40.8],
          [X11, 38.2],
          [X10 + 0.2, 38.2],
          [X10 + 0.2, 22.2],
          [X11 + 0.3, 19.4],
        ],
        tamNhan: [78.0, 24.5],
        nhomMau: khoaPhai.nhomMau,
        vachNoiBo: vachPhai,
        noiThat: noiThatPhai,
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
    thangBo: [
      { x: X4 + 0.25, y: 11.2, w: 3.0, h: 5.4, huong: 'doc' }, // Thang 1 (Trục 4–5) + P. Đệm -3.150
      { x: 68.5, y: YF + 0.3, w: 4.5, h: 5.4, huong: 'doc' }, // Thang 2 (Trục 11–12)
      { x: X15 + 0.25, y: 11.2, w: 3.0, h: 5.4, huong: 'doc' }, // Thang 3 (Trục 15–16) + P. Đệm -3.150
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_HAM, 3.0, 'ngoai-dac'),
      // Tường chắn dải kỹ thuật & 2 ram dốc phía Bắc (dọc Trục H = -1.0)
      { x1: X5, y1: YH, x2: 34.8, y2: YH, cao: 2.35, day: 0.42, loai: 'vach-ngan' },
      { x1: 81.4, y1: YH, x2: X15, y2: YH, cao: 2.35, day: 0.42, loai: 'vach-ngan' },
      { x1: X6, y1: YI, x2: X6, y2: YH, cao: 2.35, day: 0.38, loai: 'vach-ngan' }, // P. Xử lý nước thải | Ram Tây
      { x1: 34.8, y1: YI, x2: 34.8, y2: YH, cao: 2.35, day: 0.38, loai: 'vach-ngan' }, // Mép Đông Ram Tây
      { x1: 81.4, y1: YI, x2: 81.4, y2: YH, cao: 2.35, day: 0.38, loai: 'vach-ngan' }, // Mép Tây Ram Đông
      { x1: X14, y1: YI, x2: X14, y2: YH, cao: 2.35, day: 0.38, loai: 'vach-ngan' }, // Ram Đông | P. Máy bơm
      // Tường bao cụm phòng kỹ thuật phía Nam (Trục 9–16, E–D) & các phòng cơ điện độc lập đúng tang-0.webp
      { x1: X9, y1: 19.6, x2: X9, y2: YD, cao: 2.4, day: 0.42, loai: 'vach-ngan' },
      { x1: X9, y1: YE + 0.3, x2: X15, y2: YE + 0.3, cao: 2.4, day: 0.42, loai: 'vach-ngan' },
      { x1: X11, y1: YE + 0.3, x2: X11, y2: YD - 0.1, cao: 2.25, day: 0.36, loai: 'vach-ngan' }, // P. Xử lý KK | P. Thiết bị (BQTTN)
      { x1: X12, y1: YE + 0.3, x2: X12, y2: YD - 0.1, cao: 2.25, day: 0.36, loai: 'vach-ngan' }, // P. Thiết bị (BQTTN) | P. Lưu trữ điện
      { x1: 78.2, y1: YE + 0.3, x2: 78.2, y2: YD - 0.1, cao: 2.2, day: 0.32, loai: 'vach-ngan' }, // P. Lưu trữ điện | P. Tủ điện
      { x1: X13, y1: YE + 0.3, x2: X13, y2: YD + 0.6, cao: 2.25, day: 0.38, loai: 'vach-ngan' }, // P. Tủ điện | P. Máy phát điện
      { x1: 92.2, y1: YE + 0.3, x2: 92.2, y2: YD + 0.6, cao: 2.25, day: 0.36, loai: 'vach-ngan' }, // P. Máy phát | Sảnh đồ dơ
      { x1: X15, y1: YE + 0.3, x2: X15, y2: YD + 0.6, cao: 2.25, day: 0.36, loai: 'vach-ngan' }, // Sảnh đồ dơ | P. Đồ dơ
      { x1: 92.2, y1: 25.4, x2: X15, y2: 25.4, cao: 2.1, day: 0.3, loai: 'vach-ngan' }, // Sảnh tập kết | P. Đồ thải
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
      // Bãi để xe máy khu Tây-Nam (Trục 5–9, E–D) & sát gờ chắn dầu Đông
      { loai: 'bai-xe-may', x: 23.2, y: 20.6, w: 15.2, h: 3.6 },
      { loai: 'bai-xe-may', x: 41.8, y: 20.6, w: 7.8, h: 3.6 },
      { loai: 'bai-xe-may', x: 23.0, y: 25.1, w: 26.8, h: 1.9 },
      { loai: 'bai-xe-may', x: 75.5, y: 16.8, w: 17.2, h: 2.1 },
      // Thiết bị các phòng cơ điện phụ trợ phía Nam (AHU Trục 9–11, UPS/MSB Trục 12–13, Máy phát Trục 13–14.5)
      { loai: 'tu-server', x: 53.2, y: 23.0, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 58.8, y: 23.0, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 74.6, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'tu-server', x: 79.1, y: 23.2, w: 2.8, h: 2.8 },
      { loai: 'may-phat-dien', x: 83.8, y: 22.8, w: 7.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'P. XLNT', x: 23.6, y: -5.6 },
      { nhan: 'RAM LÊN', x: 31.2, y: -2.4 },
      { nhan: 'BÃI ĐỂ XE MÁY (-3.200)', x: 58.1, y: 0.9 },
      { nhan: 'RAM XUỐNG', x: 85.0, y: -2.4 },
      { nhan: 'P. MÁY BƠM', x: 92.6, y: -5.6 },
      { nhan: 'BÃI ĐỂ XE MÁY', x: 34.5, y: 18.2 },
      { nhan: 'P. XỬ LÝ KK', x: 58.1, y: 24.8 },
      { nhan: 'P. MÁY PHÁT', x: 87.5, y: 24.8 },
    ],
    vungKhoa: {
      // Ban QT Tòa nhà nằm gọn trong 1 phòng duy nhất `P. THIẾT BỊ (-3.150)` Trục 11–12 · D–E (KHÔNG chia phòng!)
      BQTTN: {
        maKhoaPhong: 'BQTTN',
        daGiac: [
          [X11 + 0.15, YE + 0.45],
          [X12 - 0.15, YE + 0.45],
          [X12 - 0.15, YD - 0.2],
          [X11 + 0.15, YD - 0.2],
        ],
        tamNhan: [69.2, 24.6],
        nhomMau: 'ky-thuat',
        vachNoiBo: [],
        noiThat: [
          { loai: 'quay-le-tan', x: 66.2, y: 22.8, w: 5.8, h: 1.8 },
          { loai: 'tu-server', x: 66.4, y: 25.2, w: 2.4, h: 1.7 },
          { loai: 'tu-server', x: 69.6, y: 25.2, w: 2.4, h: 1.7 },
        ],
      },
    },
  },

  // === TẦNG 1 (Khớp 100% tang-1.webp: Cấp cứu-ICU trái, CĐHA Bắc giữa, TDCN & Nội soi Bắc+Đông phải, Nhà thuốc & Sảnh chính 1 dãy Quầy ĐK-TN-Thu) ===
  1: {
    thuTu: 1,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      // Hành lang ngang nhánh Tây–Giữa dọc Trục E–D nối Cấp cứu -> CĐHA -> Sảnh thang
      [
        [X5, 22.6],
        [X11, 22.6],
        [X11, 26.2],
        [X5, 26.2],
      ],
      // Hành lang ngang nhánh Đông dọc Trục E nối Sảnh thang -> Nội soi (Bắc) & Siêu âm / Điện tim / Điện cơ (Nam)
      [
        [X11, 19.6],
        [X15, 19.6],
        [X15, 21.8],
        [X11, 21.8],
      ],
      // Hành lang dọc từ Sảnh 6 thang máy (Trục 9–11) xuống Sảnh chính
      [
        [52.0, 20.4],
        [59.5, 20.4],
        [59.5, YA - 0.6],
        [52.0, YA - 0.6],
      ],
      // Sảnh chính thông thoáng tiếp giáp mặt kính vát 45° Đông-Nam
      [
        [56.0, 32.0],
        [91.0, 32.0],
        [74.2, YA - 0.6],
        [56.0, YA - 0.6],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.3, 'ngoai-kinh'),
      // Tường tách Cấp cứu – ICU cánh Tây (Trục 4)
      { x1: X4, y1: YG, x2: X4, y2: 36.2, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      // Tường tách Khu Khám 1 (góc Nam-Tây, Trục 1–5)
      { x1: X5, y1: 37.5, x2: X5, y2: YA, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      // Tường hành lang sau tách cụm CĐHA & cụm Nội soi / TDCN (Trục E)
      { x1: X5, y1: 22.4, x2: X9, y2: 22.4, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      { x1: X12, y1: 19.4, x2: X15, y2: 19.4, cao: 2.35, day: 0.36, loai: 'vach-ngan' },
      // Tường lưng tách dãy P. Siêu âm / Điện tim / Điện cơ với dãy Quầy Đăng ký – Tiếp nhập – Thu
      { x1: X11, y1: 26.1, x2: X15, y2: 26.1, cao: 2.35, day: 0.38, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Sân vườn thông tầng trong nhà (Trục 5–7, D–B khớp tang-1.webp!)
      { loai: 'cay-xanh', x: 24.5, y: 31.5, w: 3.0, h: 3.0 },
      { loai: 'cay-xanh', x: 29.0, y: 36.5, w: 3.0, h: 3.0 },
      // Ghế ngồi khu chờ khám & khu giải khát (Trục 6–10)
      { loai: 'ghe-cho', x: 23.0, y: 27.6, w: 11.5, h: 2.0 },
      { loai: 'ghe-cho', x: 37.5, y: 27.6, w: 11.0, h: 2.0 },
      { loai: 'ghe-cho', x: 54.2, y: 45.2, w: 9.0, h: 2.0 },
      { loai: 'ghe-cho', x: 54.2, y: 48.6, w: 9.0, h: 2.0 },
      // Cây xanh trước sảnh vát 45° mặt tiền
      { loai: 'cay-xanh', x: 87.5, y: 47.0, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 94.5, y: 40.0, w: 3.8, h: 3.8 },
    ],
    vungKhoa: {
      KCC: {
        maKhoaPhong: 'KCC',
        daGiac: [
          [X1 + 0.5, YG + 0.5],
          [X4 - 0.3, YG + 0.5],
          [X4 - 0.3, 36.2],
          [X1 + 0.5, 36.2],
        ],
        tamNhan: [8.6, 21.0],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          { x1: X1 + 0.8, y1: 17.0, x2: X4 - 0.5, y2: 17.0, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
          { x1: X1 + 0.8, y1: 27.0, x2: X4 - 0.5, y2: 27.0, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 3.0, y: 8.5, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 10.2, y: 8.5, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 3.0, y: 12.6, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 10.2, y: 12.6, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 3.0, y: 20.5, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 10.2, y: 20.5, w: 3.4, h: 1.8 },
          { loai: 'quay-le-tan', x: 3.2, y: 30.8, w: 6.4, h: 2.0 },
        ],
      },
      KKB: {
        maKhoaPhong: 'KKB',
        daGiac: [
          [X1 + 0.5, 37.6],
          [X5 - 0.3, 37.6],
          [X5 - 0.3, YA - 0.5],
          [X1 + 0.5, YA - 0.5],
        ],
        tamNhan: [10.4, 45.2],
        nhomMau: 'lam-sang',
        vachNoiBo: taoDayPhongDoc(X1 + 0.8, X5 - 0.5, 43.2, YA - 0.8, 3, 2.0),
        noiThat: [
          { loai: 'ban-lab', x: 2.6, y: 47.4, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 8.8, y: 47.4, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 15.0, y: 47.4, w: 3.2, h: 1.8 },
        ],
      },
      CDHA: {
        maKhoaPhong: 'CDHA',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [X9 - 0.3, YG + 0.5],
          [X9 - 0.3, 22.0],
          [X5 + 0.4, 22.0],
        ],
        tamNhan: [35.8, 13.8],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(X5 + 0.8, X9 - 0.5, YG + 0.8, 21.8, 4, 2.2),
        noiThat: [
          { loai: 'may-cdha', x: 23.2, y: 10.6, w: 4.4, h: 3.4 },
          { loai: 'may-cdha', x: 31.0, y: 10.6, w: 4.4, h: 3.4 },
          { loai: 'may-cdha', x: 38.8, y: 10.6, w: 4.4, h: 3.4 },
          { loai: 'may-cdha', x: 45.6, y: 10.6, w: 4.0, h: 3.2 },
        ],
      },
      QPT: {
        maKhoaPhong: 'QPT',
        daGiac: [
          [38.2, 33.0],
          [51.2, 33.0],
          [51.2, 47.5],
          [38.2, 47.5],
        ],
        tamNhan: [44.8, 40.5],
        nhomMau: 'tiep-don',
        noiThat: [
          // Quầy Phát thuốc 11 cửa chạy dọc Bắc–Nam quay mặt sang Đông + 2 dãy kệ thuốc sau lưng (khớp 100% tang-1.webp!)
          { loai: 'quay-le-tan', x: 48.2, y: 34.4, w: 2.2, h: 11.8 },
          { loai: 'ban-lab', x: 40.4, y: 35.0, w: 2.2, h: 10.6 },
          { loai: 'ban-lab', x: 44.0, y: 35.0, w: 2.2, h: 10.6 },
        ],
      },
      // Khoa TDCN & Nội soi khớp 100% t1-cdha-duoc-sanh.png: Nội soi + Hồi tỉnh (G–E) & Siêu âm 43–46, Điện tim, Điện cơ (E–D, T1.SW03.29–39), né Thang 2!
      KNS: {
        maKhoaPhong: 'KNS',
        daGiac: [
          [X11 + 0.4, YG + 0.5],
          [92.2, YG + 0.5],
          [92.2, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 25.8],
          [X11 + 0.4, 25.8],
          [X11 + 0.4, 22.0],
          [X12 + 0.1, 22.0],
          [X12 + 0.1, 12.1],
          [X11 + 0.4, 12.1],
        ],
        tamNhan: [83.2, 15.6],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X12 + 0.2, 92.0, YG + 0.8, 19.2, 3, 2.15),
          ...taoDayPhongDoc(X11 + 0.6, X15 - 0.5, 22.1, 25.7, 4, 2.05),
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 75.6, y: 11.4, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 82.0, y: 11.4, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 87.6, y: 11.4, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 67.2, y: 23.0, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 75.0, y: 23.0, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 82.6, y: 23.0, w: 3.0, h: 1.6 },
          { loai: 'giuong-benh', x: 90.2, y: 23.0, w: 3.0, h: 1.6 },
        ],
      },
      // 1 dãy liên tiếp chuẩn thực tế & tang-1.webp (T1.SW03.15..28): Quầy Đăng ký — Quầy Tiếp nhập — Quầy Thu
      QDK: {
        maKhoaPhong: 'QDK',
        daGiac: [
          [63.0, 26.6],
          [72.8, 26.6],
          [72.8, 33.2],
          [63.0, 33.2],
        ],
        tamNhan: [67.9, 30.0],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 63.8, y: 29.0, w: 8.6, h: 2.2 }],
      },
      QTN: {
        maKhoaPhong: 'QTN',
        daGiac: [
          [73.2, 26.6],
          [81.4, 26.6],
          [81.4, 33.2],
          [73.2, 33.2],
        ],
        tamNhan: [77.3, 30.0],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 73.5, y: 29.0, w: 7.6, h: 2.2 }],
      },
      QTHU: {
        maKhoaPhong: 'QTHU',
        daGiac: [
          [81.8, 26.6],
          [92.6, 26.6],
          [92.6, 33.2],
          [81.8, 33.2],
        ],
        tamNhan: [87.2, 30.0],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 82.1, y: 29.0, w: 9.4, h: 2.2 }],
      },
      QHD: {
        maKhoaPhong: 'QHD',
        daGiac: [
          [60.2, 36.2],
          [68.4, 36.2],
          [68.4, 42.6],
          [60.2, 42.6],
        ],
        tamNhan: [64.4, 39.6],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 61.2, y: 38.4, w: 6.2, h: 2.0 }],
      },
    },
  },

  // === TẦNG 2 (Khớp 100% HETHONGMANGLAN-BVNCT-HC.pdf trang 2 & bản cập nhật 13/09/2024: XN 1–7, Nha 5–9, CSKH 9.5–10.5, IT 10.5–11.2, TCHC 12–13.3 G–F, TCKT 12–13.6 F–E, ĐD 14–15 F–E, BGĐ 12–15 E–D, Khu Khám VIP 11–14.5 E–B) ===
  2: {
    thuTu: 2,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    thongTang: [
      // Ô thông tầng trái phía trên sân vườn trong nhà Tầng 1 (Trục 5–7, D–B)
      [
        [X5 + 0.6, YD + 0.6],
        [X7 - 0.6, YD + 0.6],
        [X7 - 0.6, 40.0],
        [X5 + 0.6, 40.0],
      ],
      // Ô thông tầng Sảnh chính (Trục 10–12, B–A — đúng bản vẽ 13/09/2024, nằm gọn phía dưới Khu Khám VIP!)
      [
        [58.8, 45.4],
        [76.8, 45.4],
        [71.2, 51.4],
        [58.8, 51.4],
      ],
    ],
    hanhLang: [
      // Hành lang phụ phía Bắc dải Hành chính (giữa G–F và F–E)
      [
        [X7, 11.2],
        [86.6, 11.2],
        [86.6, 12.5],
        [X7, 12.5],
      ],
      // Hành lang ngang chính dọc Trục E (nối XN -> Khu Hành chính -> Sảnh thang -> TCKT/ĐD/BGĐ -> Thang 3)
      [
        [X5, 19.6],
        [X15, 19.6],
        [X15, 22.2],
        [X5, 22.2],
      ],
      // Hành lang dọc Trung tâm từ Sảnh thang máy xuống Khu Khám 2 & Khu Khám VIP
      [
        [52.6, 19.6],
        [56.0, 19.6],
        [56.0, YA - 0.6],
        [52.6, YA - 0.6],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.2, 'ngoai-kinh'),
      // Tường hành lang Bắc (G–F) và Hành lang chính (Trục E)
      { x1: X7, y1: 11.1, x2: 85.8, y2: 11.1, cao: 2.25, day: 0.34, loai: 'vach-ngan' },
      { x1: X5, y1: 19.4, x2: X9, y2: 19.4, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 19.4, x2: X15, y2: 19.4, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      // Vách chia Cánh Tây (KXN / KK3) & Hành lang giữa (KRH / KK2 | PCSKH / VIP)
      { x1: X5, y1: 22.4, x2: X5, y2: YA, cao: 2.3, day: 0.38, loai: 'vach-ngan' },
      { x1: 52.5, y1: 22.4, x2: 52.5, y2: YA, cao: 2.25, day: 0.34, loai: 'vach-ngan' },
      // Tường tách cụm CSKH / IT / Ban Giám đốc với Khu Khám VIP phía Nam (chừa lối vào Tiếp tân VIP 67..73.8)
      { x1: 56.4, y1: 30.8, x2: 66.8, y2: 30.8, cao: 2.25, day: 0.34, loai: 'vach-ngan' },
      { x1: 74.0, y1: 30.8, x2: 95.5, y2: 30.8, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      // Vách ngăn khu vệ sinh/kho Đông-Bắc (86..92.4) và P. Phó Giám đốc (T2.SW03.26, 87..89.6 F–E)
      { x1: 86.0, y1: YG, x2: 86.0, y2: 11.1, cao: 2.2, day: 0.34, loai: 'vach-ngan' },
      { x1: 87.0, y1: 12.6, x2: 87.0, y2: 19.4, cao: 2.2, day: 0.34, loai: 'vach-ngan' },
      { x1: 89.6, y1: 12.6, x2: 89.6, y2: 19.4, cao: 2.2, day: 0.34, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Bàn P. Phó Giám đốc (T2.SW03.26, giữa P. TCKT và P. ĐD Trưởng trên bản vẽ CAD)
      { loai: 'ban-hop', x: 87.3, y: 14.4, w: 2.0, h: 3.4 },
    ],
    vungKhoa: {
      // KHOA XÉT NGHIỆM: đúng 100% chữ in CAD `KHOA XÉT NGHIỆM` Trục 1–7 · G–E (gồm Lab tự động 1–4 + Lab Vi sinh & Giải phẫu bệnh 5–7, né Thang 1)
      KXN: {
        maKhoaPhong: 'KXN',
        daGiac: [
          [X1 + 0.4, YG + 0.4],
          [X7 - 0.3, YG + 0.4],
          [X7 - 0.3, 19.3],
          [X5 + 0.25, 19.3],
          [X5 + 0.25, 12.1],
          [X4 - 0.15, 12.1],
          [X4 - 0.15, 25.5],
          [X1 + 0.4, 25.5],
        ],
        tamNhan: [11.8, 15.8],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          { x1: X1 + 0.8, y1: 15.6, x2: X4 - 0.3, y2: 15.6, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
          { x1: X6, y1: YG + 0.6, x2: X6, y2: 19.1, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          { x1: X5 + 0.4, y1: 12.4, x2: X7 - 0.5, y2: 12.4, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.8, y: 9.2, w: 11.4, h: 2.4 },
          { loai: 'ban-lab', x: 2.8, y: 19.0, w: 11.4, h: 2.4 },
          { loai: 'ban-lab', x: 21.8, y: 8.2, w: 4.2, h: 2.0 },
          { loai: 'ban-lab', x: 28.0, y: 8.2, w: 4.2, h: 2.0 },
          { loai: 'ban-lab', x: 21.8, y: 14.8, w: 4.2, h: 2.0 },
        ],
      },
      // KHU KHÁM 3: Trục 1–5 · D–A (đã đổi chỗ chuẩn thực tế với Khu Khám 2)
      KK3: {
        maKhoaPhong: 'KK3',
        daGiac: [
          [X1 + 0.5, 26.8],
          [X5 - 0.3, 26.8],
          [X5 - 0.3, YA - 0.5],
          [X1 + 0.5, YA - 0.5],
        ],
        tamNhan: [10.4, 39.8],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X1 + 0.8, X5 - 0.5, 27.2, 38.6, 3, 2.05),
          ...taoDayPhongDoc(X1 + 0.8, X5 - 0.5, 41.2, YA - 0.8, 3, 2.05),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.8, y: 31.8, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 9.2, y: 31.8, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 2.8, y: 45.8, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 9.2, y: 45.8, w: 3.2, h: 1.8 },
        ],
      },
      // TRUNG TÂM NHA KHOA: đúng 100% CAD Trục 5–9 · E–D (`LABO. RĂNG GIẢ` Trục 5–7 + `P. NHA` 5 ghế Trục 7–9, T2.SW02.40)
      KRH: {
        maKhoaPhong: 'KRH',
        daGiac: [
          [X5 + 0.4, 22.6],
          [52.2, 22.6],
          [52.2, 31.0],
          [X5 + 0.4, 31.0],
        ],
        tamNhan: [36.4, 26.8],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          { x1: X7, y1: 22.8, x2: X7, y2: 30.8, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
          ...taoDayPhongDoc(X7 + 0.3, 52.0, 23.0, 30.6, 4, 2.0),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 22.4, y: 25.4, w: 8.6, h: 2.2 },
          { loai: 'ghe-nha', x: 35.0, y: 25.6, w: 3.2, h: 1.8 },
          { loai: 'ghe-nha', x: 39.6, y: 25.6, w: 3.2, h: 1.8 },
          { loai: 'ghe-nha', x: 44.2, y: 25.6, w: 3.2, h: 1.8 },
          { loai: 'quay-le-tan', x: 48.6, y: 25.4, w: 2.8, h: 2.2 },
        ],
      },
      // KHU KHÁM 2: Trục 7–9.2 · D–A (đã đổi chỗ chuẩn thực tế với Khu Khám 3)
      KK2: {
        maKhoaPhong: 'KK2',
        daGiac: [
          [X7 + 0.4, 32.4],
          [52.2, 32.4],
          [52.2, YA - 0.5],
          [X7 + 0.4, YA - 0.5],
        ],
        tamNhan: [43.0, 42.2],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X7 + 0.7, 52.0, 32.8, 41.2, 3, 2.05),
          ...taoDayPhongDoc(X7 + 0.7, 52.0, 43.8, YA - 0.8, 3, 2.05),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 35.8, y: 36.2, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 44.6, y: 36.2, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 35.8, y: 47.0, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 44.6, y: 47.0, w: 3.4, h: 1.8 },
        ],
      },
      // KHỐI HÀNH CHÍNH BẮC — Trục 7–8.5 · G–F: Phòng Quản trị thiết bị - VTYT (khoang lớn 9 PC + Kho VTYT)
      PQTTB: {
        maKhoaPhong: 'PQTTB',
        daGiac: [
          [X7 + 0.4, YG + 0.4],
          [46.6, YG + 0.4],
          [46.6, 11.0],
          [X7 + 0.4, 11.0],
        ],
        tamNhan: [40.2, 8.5],
        nhomMau: 'ky-thuat',
        noiThat: [{ loai: 'ban-huan-luyen', x: 36.0, y: 7.1, w: 8.6, h: 2.8 }],
      },
      // KHỐI HÀNH CHÍNH BẮC — Trục 7–8.5 · F–E: Phòng Phát triển dịch vụ (mặt hành lang E, đối diện Nha khoa & CSKH)
      PKHDV: {
        maKhoaPhong: 'PKHDV',
        daGiac: [
          [X7 + 0.4, 12.7],
          [46.6, 12.7],
          [46.6, 19.3],
          [X7 + 0.4, 19.3],
        ],
        tamNhan: [40.2, 16.0],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-huan-luyen', x: 36.0, y: 14.3, w: 8.6, h: 3.4 }],
      },
      // KHỐI HÀNH CHÍNH BẮC — Trục 8.6–9.8 · G–F: Ban Thanh tra - Kiểm tra (`Hành chánh K. XN`, T2.SW03.42–44)
      PTTR: {
        maKhoaPhong: 'PTTR',
        daGiac: [
          [47.1, YG + 0.4],
          [55.6, YG + 0.4],
          [55.6, 11.0],
          [47.1, 11.0],
        ],
        tamNhan: [51.4, 8.5],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 48.6, y: 7.4, w: 5.4, h: 2.2 }],
      },
      // KHỐI HÀNH CHÍNH BẮC — Trục 9.8–11 · G–F: Phòng Quản lý chất lượng (`Hành chánh K. Khám Tây`, ngay trên Sảnh thang)
      PQLCL: {
        maKhoaPhong: 'PQLCL',
        daGiac: [
          [56.1, YG + 0.4],
          [64.3, YG + 0.4],
          [64.3, 11.0],
          [56.1, 11.0],
        ],
        tamNhan: [60.2, 8.5],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 57.6, y: 7.4, w: 5.2, h: 2.2 }],
      },
      // KHỐI HÀNH CHÍNH BẮC — Trục 11–12 · G–F: Phòng Kế hoạch tổng hợp (`Hành chánh K. Khám Đông`, T2.SW03.35–39)
      PKHTH: {
        maKhoaPhong: 'PKHTH',
        daGiac: [
          [64.8, YG + 0.4],
          [73.4, YG + 0.4],
          [73.4, 11.0],
          [64.8, 11.0],
        ],
        tamNhan: [69.1, 8.5],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 66.2, y: 7.4, w: 5.8, h: 2.2 }],
      },
      // PHÒNG TỔ CHỨC - HÀNH CHÍNH: đúng 100% chữ in CAD `P. NHÂN SỰ` + `P. HÀNH CHÍNH QUẢN TRỊ` (Trục 12–13.3 · G–F, T2.SW03.28–34)
      PHCQT: {
        maKhoaPhong: 'PHCQT',
        daGiac: [
          [X12 + 0.2, YG + 0.4],
          [85.6, YG + 0.4],
          [85.6, 11.0],
          [X12 + 0.2, 11.0],
        ],
        tamNhan: [79.8, 8.5],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          { x1: 79.4, y1: YG + 0.6, x2: 79.4, y2: 10.8, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 75.0, y: 7.4, w: 3.6, h: 2.2 },
          { loai: 'ban-lab', x: 80.6, y: 7.4, w: 4.0, h: 2.2 },
        ],
      },
      // PHÒNG TÀI CHÍNH - KẾ TOÁN: đúng 100% chữ in CAD `P. TÀI CHÍNH KẾ TOÁN` + `P. TRƯỞNG PHÒNG` + `THỦ QUỸ` (Trục 12–13.6 · F–E, T2.SW03.11–25)
      PTCKT: {
        maKhoaPhong: 'PTCKT',
        daGiac: [
          [X12 + 0.2, 12.7],
          [86.7, 12.7],
          [86.7, 19.3],
          [X12 + 0.2, 19.3],
        ],
        tamNhan: [80.3, 16.0],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          { x1: 82.2, y1: 12.9, x2: 82.2, y2: 19.1, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 75.0, y: 14.0, w: 6.2, h: 1.8 },
          { loai: 'ban-lab', x: 75.0, y: 16.8, w: 6.2, h: 1.8 },
          { loai: 'quay-le-tan', x: 83.2, y: 15.0, w: 2.6, h: 2.4 },
        ],
      },
      // PHÒNG ĐIỀU DƯỠNG: đúng 100% chữ in CAD `P. ĐD TRƯỞNG` (Trục 14–15 · F–E, T2.SW03.27, sát Thang 3)
      PDD: {
        maKhoaPhong: 'PDD',
        daGiac: [
          [89.9, 12.7],
          [X15 - 0.3, 12.7],
          [X15 - 0.3, 19.3],
          [89.9, 19.3],
        ],
        tamNhan: [92.8, 16.0],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 91.0, y: 14.6, w: 3.6, h: 2.4 }],
      },
      // PHÒNG CHĂM SÓC KHÁCH HÀNG: đúng 100% chữ in CAD `P. CHĂM SÓC KH.` (Trục 9.5–10.5 · E–D, T2.SW02.41–42, giữa P. Nha & P. IT)
      PCSKH: {
        maKhoaPhong: 'PCSKH',
        daGiac: [
          [56.4, 22.6],
          [61.4, 22.6],
          [61.4, 30.6],
          [56.4, 30.6],
        ],
        tamNhan: [58.9, 26.6],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 57.2, y: 25.0, w: 3.4, h: 2.6 }],
      },
      // PHÒNG CÔNG NGHỆ THÔNG TIN (IT): đúng 100% chữ in CAD `P. IT` + `P. MÁY TÍNH` + `P. SERVER` (Trục 10.5–11.2 · E–D, T2.SW02.43–44)
      PCNTT: {
        maKhoaPhong: 'PCNTT',
        daGiac: [
          [61.8, 22.6],
          [66.8, 22.6],
          [66.8, 30.6],
          [61.8, 30.6],
        ],
        tamNhan: [64.3, 26.6],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 62.0, y1: 26.6, x2: 66.6, y2: 26.6, cao: 2.1, day: 0.3, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 62.6, y: 23.6, w: 3.4, h: 2.0 },
          { loai: 'tu-server', x: 62.6, y: 27.6, w: 3.4, h: 2.0 },
        ],
      },
      // BAN GIÁM ĐỐC: đúng 100% chữ in CAD `P. HỌP` (T2.SW03.03) + `P. GIÁM ĐỐC` (T2.SW03.06) + `P. PHÓ GIÁM ĐỐC` (T2.SW03.07) — Trục 12–15 · E–D!
      PBGD: {
        maKhoaPhong: 'PBGD',
        daGiac: [
          [X12 + 0.3, 22.6],
          [X15 - 0.3, 22.6],
          [X15 - 0.3, 30.6],
          [X12 + 0.3, 30.6],
        ],
        tamNhan: [84.8, 26.6],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          { x1: X13, y1: 22.8, x2: X13, y2: 30.4, cao: 2.2, day: 0.34, loai: 'vach-ngan' },
          { x1: X14, y1: 22.8, x2: X14, y2: 30.4, cao: 2.2, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 75.6, y: 24.4, w: 5.6, h: 3.6 },
          { loai: 'ban-hop', x: 84.0, y: 24.8, w: 4.0, h: 3.0 },
          { loai: 'ban-hop', x: 90.4, y: 24.8, w: 4.0, h: 3.0 },
        ],
      },
      // KHU KHÁM BỆNH VIP: đúng 100% chữ in CAD Trục 11–14.5 · E–B (`TIẾP TÂN`, `P. TIẾP KHÁCH`, `P. LẤY MẪU XN`, `KHU CHỜ KHÁM VIP`, 6 `P. KHÁM VIP`, `P. TƯ VẤN`) — nhấn mở thẳng Khu Phòng VIP 1–6 (KK2)!
      KHUVIP: {
        maKhoaPhong: 'KHUVIP',
        khoaLienKet: {
          maKhoa: 'KK2',
          tuKhoaPhong: 'vip',
          tenHienThi: 'Khu Khám Bệnh VIP (Phòng VIP 1–6)',
          nhanNgan: 'Khu VIP',
        },
        daGiac: [
          [67.2, 22.6],
          [73.6, 22.6],
          [73.6, 31.1],
          [95.3, 31.1],
          [81.8, 44.6],
          [56.6, 44.6],
          [56.6, 31.1],
          [67.2, 31.1],
        ],
        tamNhan: [74.6, 37.8],
        nhomMau: 'tiep-don',
        vachNoiBo: [
          // Vách ngăn Tiếp tân VIP & P. Tiếp khách (Trục 11–12 · E–D)
          { x1: 70.4, y1: 22.8, x2: 70.4, y2: 30.8, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          // Dãy 4 Phòng khám VIP dọc Trục D–C (T2.SW03.01, .02, .04, .05) & P. Lấy mẫu XN (T2.SW02.46)
          { x1: 66.8, y1: 31.3, x2: 66.8, y2: 36.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          { x1: 72.2, y1: 31.3, x2: 72.2, y2: 36.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          { x1: 77.6, y1: 31.3, x2: 77.6, y2: 36.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          { x1: 83.4, y1: 31.3, x2: 83.4, y2: 36.6, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
          { x1: 66.8, y1: 36.6, x2: 83.4, y2: 36.6, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'quay-le-tan', x: 67.8, y: 24.2, w: 2.2, h: 4.4 },
          { loai: 'ban-hop', x: 70.9, y: 24.8, w: 2.2, h: 3.4 },
          { loai: 'quay-le-tan', x: 58.0, y: 38.6, w: 5.2, h: 1.8 },
          { loai: 'ghe-cho', x: 67.4, y: 39.8, w: 7.6, h: 2.2 },
          { loai: 'ban-lab', x: 68.0, y: 32.8, w: 3.0, h: 1.6 },
          { loai: 'ban-lab', x: 73.4, y: 32.8, w: 3.0, h: 1.6 },
          { loai: 'ban-lab', x: 78.8, y: 32.8, w: 3.0, h: 1.6 },
          { loai: 'ban-lab', x: 84.4, y: 33.4, w: 3.2, h: 1.6, goc: -45 },
        ],
      },
    },
    nhanKhuVucSan: [],
  },

  // === TẦNG 3 (Khớp 100% tang-3.webp: 8 Phòng mổ, KSNK, Khoa Dược giật cấp Trục 12, Sản phụ khoa, Sân thượng Pergola) ===
  3: {
    thuTu: 3,
    loaiKhoi: 'chuyen-tiep',
    daGiacSan: DA_GIAC_TANG_3,
    sanThuong: [
      // Sân thượng lớn mặt Nam-Đông bao quanh 2 cánh chữ V + giàn pergola dọc Trục A–B
      {
        loai: 'vuon-cay',
        daGiac: [
          [X7, 28.2],
          [47.0, 41.6],
          [X9, 38.8],
          [X11, 38.8],
          [69.2, 41.6],
          [X13, 28.2],
          [99.0, 28.2],
          [74.85, YA],
          [X7, YA],
        ],
      },
      // Sân lát phía sau giật cấp Trục 12..15 (G–F khớp tang-3.webp!)
      {
        loai: 'san-lat',
        daGiac: [
          [X12 + 0.3, YG + 0.2],
          [92.4, YG + 0.2],
          [92.4, YF - 0.2],
          [X12 + 0.3, YF - 0.2],
        ],
      },
    ],
    thongTang: [
      // Ô thông tầng lớn Trục 5–7, D–B
      [
        [X5 + 0.5, YD + 0.5],
        [X7 - 0.5, YD + 0.5],
        [X7 - 0.5, 40.2],
        [X5 + 0.5, 40.2],
      ],
    ],
    hanhLang: [
      [
        [X5, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X5, 22.0],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_3, 3.1, 'ngoai-kinh'),
      { x1: X5, y1: 19.4, x2: X9, y2: 19.4, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 19.4, x2: X15, y2: 19.4, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: X4, y1: YG, x2: X4, y2: YA, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: X9, y1: 22.2, x2: X9, y2: 38.2, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
      { x1: X10, y1: 22.2, x2: X10, y2: 38.2, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
      { x1: X11, y1: 22.2, x2: X11, y2: 38.2, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Khu Thân nhân chờ (Trục 10.5–12, G–F đúng bản vẽ t3-duoc-san.png)
      { loai: 'ghe-cho', x: 63.0, y: 7.6, w: 9.2, h: 2.2 },
      // Giàn pergola lấy sáng & 5 bồn cây tròn đúng bản vẽ tang-3.webp
      { loai: 'gian-hoa', x: 35.0, y: 47.0, w: 38.0, h: 4.4 },
      { loai: 'cay-xanh', x: 38.0, y: 42.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 46.5, y: 44.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 56.5, y: 44.2, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 66.5, y: 44.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 76.5, y: 40.5, w: 3.6, h: 3.6 },
    ],
    nhanKhuVucSan: [
      { nhan: 'THÂN NHÂN CHỜ', x: 67.6, y: 8.8 },
      { nhan: 'SÂN THƯỢNG', x: 58.1, y: 48.2 },
    ],
    vungKhoa: {
      // KHOA PHẪU THUẬT - GMHS: 8 Phòng mổ (Trục 1–4) + P. Chuẩn bị mổ (Trục 5–9, F–E) + Hành chính GMHS (Trục 7–10, E–C) — khớp 100% t3-duoc-san.png!
      KGM: {
        maKhoaPhong: 'KGM',
        daGiac: [
          [X1 + 0.5, YG + 0.5],
          [X4 - 0.3, YG + 0.5],
          [X4 - 0.3, 19.3],
          [X5 + 0.3, 19.3],
          [X5 + 0.3, 12.5],
          [X9 - 0.3, 12.5],
          [X9 - 0.3, 19.3],
          [X10 - 0.2, 22.3],
          [X10 - 0.2, 38.2],
          [X9, 38.2],
          [47.0, 40.8],
          [X7, 27.4],
          [X4 - 0.3, 27.4],
          [X4 - 0.3, 45.2],
          [X1 + 0.5, 45.2],
        ],
        tamNhan: [10.8, 25.0],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          { x1: 8.6, y1: YG + 0.8, x2: 8.6, y2: 44.8, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
          { x1: X1 + 0.8, y1: 15.6, x2: X4 - 0.5, y2: 15.6, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
          { x1: X1 + 0.8, y1: 25.6, x2: X4 - 0.5, y2: 25.6, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
          { x1: X1 + 0.8, y1: 35.6, x2: X4 - 0.5, y2: 35.6, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          // Đủ 8 Phòng mổ áp lực dương (PM 2..9) xếp 2 cột × 4 hàng khớp 100% tang-3.webp!
          { loai: 'ban-mo', x: 2.6, y: 9.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 10.4, y: 9.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 2.6, y: 19.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 10.4, y: 19.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 2.6, y: 29.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 10.4, y: 29.2, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 2.6, y: 39.0, w: 3.8, h: 2.8 },
          { loai: 'ban-mo', x: 10.4, y: 39.0, w: 3.8, h: 2.8 },
          // P. Chuẩn bị mổ (Trục 5–9, F–E) & P. Hồi tỉnh / Hành chính GMHS
          { loai: 'giuong-benh', x: 24.0, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 31.8, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 39.6, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'quay-le-tan', x: 39.8, y: 24.6, w: 4.8, h: 2.0 },
        ],
      },
      // KHOA DƯỢC: đúng 100% t3-duoc-san.png Trục 5–10.5 · G–F (Kho chẵn, Kho lẻ, P. Hành chính & Cấp phát thuốc)
      KDU: {
        maKhoaPhong: 'KDU',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [61.8, YG + 0.5],
          [61.8, 12.0],
          [X5 + 0.4, 12.0],
        ],
        tamNhan: [41.2, 8.8],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(X5 + 0.8, 61.5, YG + 0.8, 11.8, 3, 2.1),
        noiThat: [
          { loai: 'ban-lab', x: 22.8, y: 7.8, w: 7.2, h: 2.4 },
          { loai: 'ban-lab', x: 36.2, y: 7.8, w: 7.2, h: 2.4 },
          { loai: 'quay-le-tan', x: 50.8, y: 7.8, w: 6.4, h: 2.2 },
        ],
      },
      // KHOA SẢN PHỤ KHOA: đúng 100% t3-duoc-san.png Trục 10–15 · F–C (Hành chính Sản Trục 10–11 + P. Chờ sanh, P. Sanh, Hậu sản, Trẻ sơ sinh)
      KSN: {
        maKhoaPhong: 'KSN',
        daGiac: [
          [X11 + 0.4, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X13, 27.4],
          [69.2, 40.8],
          [X11, 38.2],
          [X10 + 0.2, 38.2],
          [X10 + 0.2, 22.3],
          [X11 + 0.4, 19.4],
        ],
        tamNhan: [78.6, 24.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X12, X15 - 0.5, YF + 0.6, 19.2, 3, 2.1),
          ...taoDayPhongDoc(X13, X15 - 0.5, 22.2, 27.2, 3, 2.1),
          { x1: 78.2, y1: 32.2, x2: 73.0, y2: 27.0, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 75.5, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 83.2, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 90.2, y: 14.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 74.8, y: 31.8, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'giuong-benh', x: 70.6, y: 36.0, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'quay-le-tan', x: 70.4, y: 23.6, w: 4.5, h: 2.0 },
        ],
      },
    },
  },

  // === TẦNG 4 (Khớp 100% t4-timmach-noi.png & Bảng thang máy: Công viên Tâm linh + Cánh Trái Khoa Tim mạch & Can thiệp DSA + Cánh Phải Khoa Nội tổng quát) ===
  4: {
    thuTu: 4,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_TANG_4,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: [
          [X1, YG],
          [X4, YG],
          [X4, 28.0],
          [X5, 28.0],
          [X5, 45.8],
          [X7, 45.8],
          [X7, YA],
          [X1, YA],
        ],
      },
    ],
    thongTang: [
      [
        [X5 + 0.5, YD + 0.5],
        [X7 - 0.5, YD + 0.5],
        [X7 - 0.5, 45.2],
        [X5 + 0.5, 45.2],
      ],
    ],
    hanhLang: [
      [
        [X5, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X5, 22.0],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_4, 3.0, 'ngoai-kinh'),
      { x1: X5, y1: 19.4, x2: X9, y2: 19.4, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 19.4, x2: X15, y2: 19.4, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: X9, y1: 22.0, x2: X9, y2: 38.0, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 22.0, x2: X11, y2: 38.0, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: X10, y1: 22.0, x2: X10, y2: 37.5, cao: 2.15, day: 0.32, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Khối P. Xử lý không khí & 6 bồn cây tròn Công viên Tâm linh xếp 2×3 đúng tang-4.webp!
      { loai: 'tu-server', x: 6.5, y: 10.5, w: 7.0, h: 12.0 },
      { loai: 'cay-xanh', x: 5.5, y: 31.0, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 13.5, y: 31.0, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 5.5, y: 39.5, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 13.5, y: 39.5, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 5.5, y: 47.8, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 13.5, y: 47.8, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 25.0, y: 48.2, w: 3.6, h: 3.6 },
    ],
    nhanKhuVucSan: [
      { nhan: 'CÔNG VIÊN TÂM LINH', x: 10.2, y: 26.5 },
      { nhan: 'PHÒNG CHỤP DSA', x: 46.0, y: 8.8 },
    ],
    vungKhoa: {
      // KHOA TIM MẠCH & CAN THIỆP TIM MẠCH (DSA): đúng 100% t4-timmach-noi.png & Bảng thang máy — Cánh Trái + Khối DSA phía Bắc (Trục 5–11, G–F)!
      KTM: {
        maKhoaPhong: 'KTM',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [X11 - 0.2, YG + 0.5],
          [X11 - 0.2, 12.0],
          [X9 - 0.3, 12.0],
          [X9 - 0.3, 19.2],
          [X10 - 0.2, 22.2],
          [X10 - 0.2, 38.2],
          [X9, 38.2],
          [47.0, 40.8],
          [X7, 27.4],
          [X5 + 0.4, 27.4],
        ],
        tamNhan: [38.0, 24.5],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X5 + 0.8, X9 - 0.5, YG + 0.8, 19.0, 3, 2.1),
          { x1: 38.0, y1: 32.2, x2: 43.2, y2: 27.0, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
          { x1: 42.6, y1: 36.8, x2: 47.8, y2: 31.6, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          // Phòng chụp DSA C-arm (T4.SW02.01, Trục 8–9 · G–F) + P. Cấp cứu / Hồi tỉnh + Quầy ĐD Trực Tim mạch (T4.SW02.02–06)
          { loai: 'may-cdha', x: 43.2, y: 7.4, w: 5.2, h: 3.8 },
          { loai: 'giuong-benh', x: 22.8, y: 13.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 31.2, y: 13.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 38.0, y: 31.8, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'giuong-benh', x: 42.4, y: 36.2, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'quay-le-tan', x: 40.6, y: 22.8, w: 4.2, h: 1.8 },
        ],
      },
      // KHOA NỘI TỔNG QUÁT / NỘI TỔNG HỢP: đúng 100% t4-timmach-noi.png & Bảng thang máy — Cánh Phải (Trục 10–15 · F–C)!
      KNT: {
        maKhoaPhong: 'KNT',
        daGiac: [
          [X11 + 0.4, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X13, 27.4],
          [69.2, 40.8],
          [X11, 38.2],
          [X10 + 0.2, 38.2],
          [X10 + 0.2, 22.2],
          [X11 + 0.4, 19.4],
        ],
        tamNhan: [77.5, 24.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X12, X15 - 0.5, YF + 0.6, 19.2, 3, 2.1),
          { x1: 78.2, y1: 32.2, x2: 73.0, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 75.5, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 83.2, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 90.2, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 74.8, y: 31.8, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'giuong-benh', x: 70.6, y: 36.0, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'quay-le-tan', x: 71.0, y: 22.8, w: 4.2, h: 1.8 },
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

  // === TẦNG 7: Khớp Bảng thang máy & tang-7.webp — Thẩm mỹ DNC - La Ratio (Trái) & Đơn vị Thận nhân tạo (Phải) ===
  7: taoTangThapChuVDoiXung(
    7,
    { ma: 'QTM', nhomMau: 'lam-sang' },
    { ma: 'DNTNT', nhomMau: 'can-lam-sang' },
    true,
  ),

  // === TẦNG 8: Khoa Y học cổ truyền & PHCN (Cánh Trái) + Chủ tịch HĐT & Họp HĐQT (Trục 9–11) + Truyền thông (Cánh Phải) ===
  8: {
    thuTu: 8,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      [
        [X5, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X5, 22.0],
      ],
      [
        [39.0, 21.8],
        [42.4, 21.8],
        [51.2, 30.8],
        [48.4, 33.4],
      ],
      [
        [73.8, 21.8],
        [77.2, 21.8],
        [67.8, 33.4],
        [65.0, 30.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh'),
      { x1: X5, y1: 19.4, x2: X9, y2: 19.4, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
      { x1: X11, y1: 19.4, x2: X15, y2: 19.4, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
      ...taoDayPhongDoc(X5, X9, YF + 0.3, 19.2, 4, 2.1),
      ...taoDayPhongDoc(X5, X7, 22.2, YD - 0.3, 2, 2.1),
      { x1: X9, y1: 22.0, x2: X9, y2: 38.2, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 22.0, x2: X11, y2: 38.2, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [],
    nhanKhuVucSan: [],
    vungKhoa: {
      KPH: {
        maKhoaPhong: 'KPH',
        daGiac: [
          [X5 + 0.3, YF + 0.4],
          [X9 - 0.4, YF + 0.4],
          [X9 - 0.4, 36.2],
          [47.0, 40.8],
          [X7, 27.4],
          [X5 + 0.3, 27.4],
        ],
        tamNhan: [37.7, 24.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          { x1: 38.0, y1: 32.2, x2: 43.2, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 22.0, y: 14.0, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 29.2, y: 14.0, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 36.6, y: 14.0, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 44.0, y: 14.2, w: 4.8, h: 2.2 },
          { loai: 'quay-le-tan', x: 40.6, y: 22.8, w: 4.6, h: 1.8 },
          { loai: 'giuong-benh', x: 37.8, y: 30.2, w: 3.0, h: 1.6, goc: 45 },
          { loai: 'giuong-benh', x: 41.6, y: 34.0, w: 3.0, h: 1.6, goc: 45 },
        ],
      },
      CTY: {
        maKhoaPhong: 'CTY',
        daGiac: [
          [X9 + 0.4, 22.4],
          [X11 - 0.4, 22.4],
          [X11 - 0.4, 30.2],
          [X9 + 0.4, 30.2],
        ],
        tamNhan: [X10, 26.3],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 54.0, y: 24.8, w: 8.2, h: 3.2 }],
      },
      BTLCC: {
        maKhoaPhong: 'BTLCC',
        daGiac: [
          [X9 + 0.4, 30.8],
          [X11 - 0.4, 30.8],
          [X11 - 0.4, 38.2],
          [X9 + 0.4, 38.2],
        ],
        tamNhan: [X10, 34.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 53.2, y: 32.8, w: 9.8, h: 3.6 }],
      },
      PTT: {
        maKhoaPhong: 'PTT',
        daGiac: [
          [X11 + 0.4, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X13, 27.4],
          [69.2, 40.8],
          [X11 + 0.4, 36.2],
        ],
        tamNhan: [78.5, 24.5],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          ...taoDayPhongDoc(X12, X15 - 0.5, YF + 0.6, 19.2, 3, 2.1),
          { x1: 78.2, y1: 32.2, x2: 73.0, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 75.5, y: 14.0, w: 5.8, h: 3.2 },
          { loai: 'ban-hop', x: 84.0, y: 14.0, w: 5.8, h: 3.2 },
          { loai: 'ban-lab', x: 71.0, y: 23.4, w: 6.4, h: 2.4 },
        ],
      },
    },
  },

  // === TẦNG 9 (Khớp 100% tang-9.webp: Công viên Hải Thượng Lãn Ông Trục 4–9 + Hội trường Trục 9–11 + Căn tin/Bếp Trục 11–16 + vườn chéo phải) ===
  9: {
    thuTu: 9,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_9_NHA,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: DA_GIAC_TANG_9_VUON_MAI,
      },
      // Vườn chéo 45° cánh phải kế bên Hội trường (đúng bản vẽ tang-9.webp!)
      {
        loai: 'vuon-cay',
        daGiac: [
          [X11 + 0.2, YD + 0.2],
          [X13 - 0.2, YD + 0.2],
          [69.2, 41.1],
          [X11 + 0.2, YC],
        ],
      },
    ],
    hanhLang: [
      [
        [X9, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X9, 22.0],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_NHA, 3.3, 'ngoai-kinh'),
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_VUON_MAI, 1.15, 'lan-can', [3]),
      { x1: X11, y1: 19.4, x2: X11, y2: YD, cao: 2.3, day: 0.38, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Công viên Hải Thượng Lãn Ông (4 cây lớn + giàn lam dọc Trục E khớp tang-9.webp!)
      { loai: 'gian-hoa', x: 21.5, y: 18.6, w: 28.0, h: 3.2 },
      { loai: 'cay-xanh', x: 28.5, y: 14.5, w: 4.2, h: 4.2 },
      { loai: 'cay-xanh', x: 43.0, y: 14.5, w: 4.2, h: 4.2 },
      { loai: 'cay-xanh', x: 26.5, y: 24.5, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 37.5, y: 29.0, w: 4.0, h: 4.0 },
      { loai: 'cay-xanh', x: 45.2, y: 36.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 70.5, y: 33.2, w: 3.4, h: 3.4 },
      // Hội trường lớn trung tâm (đúng giữa Trục 9–11 với các dãy ghế & Sân khấu phía Nam khớp tang-9.webp!)
      { loai: 'ghe-hoi-truong', x: 52.8, y: 23.0, w: 10.6, h: 1.7 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 25.8, w: 10.6, h: 1.7 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 28.6, w: 10.6, h: 1.7 },
      { loai: 'ghe-hoi-truong', x: 52.8, y: 31.4, w: 10.6, h: 1.7 },
      { loai: 'san-khau', x: 52.4, y: 34.8, w: 11.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'CÔNG VIÊN HẢI THƯỢNG LÃN ÔNG', x: 34.5, y: 22.8 },
      { nhan: 'HỘI TRƯỜNG', x: X10, y: 30.2 },
    ],
    vungKhoa: {
      TDD: {
        maKhoaPhong: 'TDD',
        daGiac: [
          [X11 + 0.4, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X11 + 0.4, 27.4],
        ],
        tamNhan: [80.2, 20.0],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 87.6, y1: YF + 0.6, x2: 87.6, y2: 27.2, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
          { x1: X11 + 0.6, y1: 19.4, x2: 87.6, y2: 19.4, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          // Nhà hàng VIP (Bắc) + Căn tin/Nhà hàng (Nam) + Khu Bếp (Đông Trục 14–15) đúng tang-9.webp!
          { loai: 'ban-can-tin', x: 74.5, y: 14.0, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 81.2, y: 14.0, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 67.8, y: 22.4, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 74.5, y: 22.4, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 81.2, y: 22.4, w: 3.6, h: 3.6 },
          { loai: 'ban-lab', x: 89.2, y: 14.2, w: 5.4, h: 2.6 },
          { loai: 'quay-le-tan', x: 89.2, y: 22.4, w: 5.4, h: 2.4 },
        ],
      },
    },
  },

  // === TẦNG 10 / TẦNG KỸ THUẬT: Khớp 100% bản vẽ cập nhật 13/09/2024 `tang-10.webp` (+36.450 / +36.400) ===
  10: {
    thuTu: 10,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_10,
    sanThuong: [
      // Mái tôn sóng che trên Hội trường Tầng 9 (Trục 9–11, E–C)
      {
        loai: 'mai-ton',
        daGiac: [
          [X9, YE],
          [X11, YE],
          [X11, 38.0],
          [X9, 38.0],
        ],
      },
      // Sân thượng lộ thiên (+36.400) phía trước Khu Nhà giặt, ôm quanh khối P. Quản lý (Trục 11–15, E–D)
      {
        loai: 'san-lat',
        daGiac: [
          [X11, YE],
          [X14, YE],
          [X14, YE + 3.4],
          [X15, YE + 3.4],
          [X15, YD],
          [X11, YD],
        ],
      },
      // Mái BTCT trên nóc Thang 1 cánh Tây (Trục 4–5, F–E)
      {
        loai: 'san-lat',
        daGiac: [
          [X4, 11.4],
          [X5, 11.4],
          [X5, YE],
          [X4, YE],
        ],
      },
    ],
    hanhLang: [
      // Hành lang +36.450 nối Thang 2 -> Khu Nhà giặt -> P. Quản lý -> Lô-gia Thang 3
      [
        [X11, 18.8],
        [X15, 18.8],
        [X15, YE - 0.15],
        [X11, YE - 0.15],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: [
      { x: 68.5, y: YF + 0.3, w: 4.5, h: 5.4, huong: 'doc' }, // Thang 2 (Trục 11–12)
      { x: X15 + 0.25, y: 11.9, w: 3.0, h: 5.4, huong: 'doc' }, // Thang 3 (Trục 15–16)
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_10, 3.2, 'ngoai-dac'),
      // Lan can bao Sân thượng +36.400 (mặt Nam Trục D & mép Đông Trục 15)
      { x1: X11, y1: YD, x2: X15, y2: YD, cao: 1.1, day: 0.26, loai: 'lan-can' },
      { x1: X15, y1: YE + 3.4, x2: X15, y2: YD, cao: 1.1, day: 0.26, loai: 'lan-can' },
      // Vách ngăn nội bộ khớp 100% t10-penthouse-detail.png
      { x1: X11, y1: YF + 0.3, x2: X11, y2: YE - 0.2, cao: 2.35, day: 0.4, loai: 'vach-ngan' }, // P. Kỹ thuật thang máy | Thang 2
      { x1: X12, y1: YF + 0.3, x2: X12, y2: 18.8, cao: 2.35, day: 0.38, loai: 'vach-ngan' }, // Thang 2 | Khu Nhà giặt
      { x1: X12, y1: 18.8, x2: X15, y2: 18.8, cao: 2.3, day: 0.34, loai: 'vach-ngan' }, // Dọc Hành lang +36.450
      { x1: 78.6, y1: YF + 0.3, x2: 78.6, y2: 18.8, cao: 2.2, day: 0.32, loai: 'vach-ngan' }, // Khoang nhận đồ | Khoang ủi gấp
      { x1: 83.4, y1: YF + 0.3, x2: 83.4, y2: 18.8, cao: 2.2, day: 0.32, loai: 'vach-ngan' }, // Khoang ủi gấp | Xưởng giặt chính
      { x1: 92.4, y1: YF + 0.3, x2: 92.4, y2: 18.8, cao: 2.25, day: 0.34, loai: 'vach-ngan' }, // Xưởng giặt | Kho hóa chất & Kho KT
      { x1: 92.4, y1: 15.6, x2: X15, y2: 15.6, cao: 2.15, day: 0.3, loai: 'vach-ngan' }, // Kho hóa chất | Kho kỹ thuật
      { x1: X14, y1: YE, x2: X15, y2: YE, cao: 2.2, day: 0.32, loai: 'vach-ngan' }, // Vách cửa P. Quản lý
      { x1: X15, y1: 11.5, x2: X15, y2: YE + 3.3, cao: 2.35, day: 0.36, loai: 'vach-ngan' }, // Vách tách Thang 3 & Lô-gia
    ],
    chiTietCongCong: [
      // P. Kỹ thuật thang máy (tủ điều khiển tời máy thẳng trục 6 thang máy)
      { loai: 'tu-server', x: 55.4, y: 13.8, w: 5.4, h: 2.4 },
      { loai: 'tu-server', x: 55.4, y: 17.2, w: 5.4, h: 2.2 },
      // Khu Nhà giặt công nghiệp (+36.450): bàn phân loại, bàn ủi/gấp & 3 máy giặt công nghiệp + kho hóa chất
      { loai: 'ban-lab', x: 74.6, y: 14.0, w: 3.2, h: 3.2 },
      { loai: 'ban-hop', x: 79.4, y: 14.6, w: 3.2, h: 2.0 },
      { loai: 'may-giat-cn', x: 84.4, y: 13.4, w: 2.3, h: 2.2 },
      { loai: 'may-giat-cn', x: 87.2, y: 13.4, w: 2.3, h: 2.2 },
      { loai: 'may-giat-cn', x: 89.8, y: 13.4, w: 2.2, h: 2.2 },
      { loai: 'ban-lab', x: 84.8, y: 16.4, w: 6.4, h: 1.6 },
      // Kho hóa chất & Kho kỹ thuật (Trục 14.5–15)
      { loai: 'tu-server', x: 93.1, y: 13.0, w: 2.1, h: 2.0 },
      { loai: 'tu-server', x: 93.1, y: 16.3, w: 2.1, h: 2.0 },
      // P. Quản lý (nhô phía Nam Trục E, Trục 14–15)
      { loai: 'ban-hop', x: 90.5, y: 22.1, w: 4.2, h: 1.6 },
    ],
    nhanKhuVucSan: [
      { nhan: 'MÁI BTCT', x: 18.5, y: 16.5 },
      { nhan: 'P. KỸ THUẬT THANG MÁY', x: X10, y: 16.5 },
      { nhan: 'KHU NHÀ GIẶT (+36.450)', x: 84.2, y: 15.6 },
      { nhan: 'P. QUẢN LÝ', x: 92.6, y: 23.0 },
      { nhan: 'SÂN THƯỢNG (+36.400)', x: 76.5, y: 24.6 },
      { nhan: 'MÁI TÔN (HỘI TRƯỜNG)', x: X10, y: 29.8 },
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
