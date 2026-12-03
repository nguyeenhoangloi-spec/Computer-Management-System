/**
 * Dữ liệu hình học kiến trúc tỷ lệ thực (đơn vị: mét — khung 100m ngang × 58m sâu)
 * được số hóa trực tiếp theo đúng kích thước mm từ 9 bản vẽ CAD gốc `HETHONGMANGLAN-BVNCT-HC.pdf`
 * của Bệnh viện Đại học Nam Cần Thơ:
 * - Lưới trục ngang 1..16 = 98,95 m (X1 = 0.50 -> X16 = 99.45; trục đối xứng Tháp Chữ V: Trục 10 = 58.10 m)
 * - Lưới trục dọc G..A   = 46,80 m (YG = 5.60 -> YA = 52.40)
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
    | 'gian-hoa';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Góc xoay (độ) cho các cánh chéo 45° */
  goc?: number;
}

/** Tọa độ chính xác theo bản vẽ CAD (tổng 98,95m ngang × 46,80m sâu) */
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

const YG = 5.6;
const YF = 12.2;
const YE = 21.2;
const YD = 27.8;
const YC = 36.8;
const YB = 45.8;
const YA = 52.4;

/** Tọa độ chuẩn lưới trục kết cấu CAD (Trục 1–16 ngang, G–A dọc) theo hồ sơ BV ĐH Nam Cần Thơ */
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
}

export interface HinhHocSanTangCad {
  thuTu: number;
  loaiKhoi: 'khoi-de' | 'chuyen-tiep' | 'thap-chu-v' | 'vuon-mai';
  /** Đa giác bao ngoài chính của sàn tầng (chính xác hình chữ V / vát góc 45°) */
  daGiacSan: Diem2D[];
  /** Các mảng sân thượng / vườn mái ngoài trời đi kèm tầng */
  sanThuong?: Array<{ daGiac: Diem2D[]; loai: 'san-lat' | 'vuon-cay' }>;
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

/** ĐA GIÁC TẦNG 10 (Thẳng trục trên khối nhà Tầng 9: Khu Kỹ thuật Trục 9–12 & Khu Nhà giặt Trục 12–15) */
export const DA_GIAC_TANG_10: Diem2D[] = [
  [X9, YF],
  [X15, YF],
  [X15, YD],
  [X9, YD],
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
    // Giường bệnh trong 3 phòng cánh chéo 45° trái
    { loai: itemLoai, x: 37.8, y: 31.6, w: 3.2, h: 1.7, goc: 45 },
    { loai: itemLoai, x: 42.2, y: 36.0, w: 3.2, h: 1.7, goc: 45 },
    { loai: itemLoai, x: 46.2, y: 39.2, w: 3.0, h: 1.6, goc: 45 },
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
    // Giường bệnh trong 3 phòng cánh chéo 45° phải
    { loai: itemLoai, x: 75.2, y: 31.6, w: 3.2, h: 1.7, goc: -45 },
    { loai: itemLoai, x: 70.8, y: 36.0, w: 3.2, h: 1.7, goc: -45 },
    { loai: itemLoai, x: 67.0, y: 39.2, w: 3.0, h: 1.6, goc: -45 },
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
  // === TẦNG HẦM (0): Khối đế kỹ thuật & bãi xe máy + Ban Quản trị tòa nhà / BMS ===
  0: {
    thuTu: 0,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      [
        [4, 24],
        [94, 24],
        [94, 29.5],
        [4, 29.5],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.0, 'ngoai-dac'),
      { x1: 30, y1: 12.2, x2: 74, y2: 12.2, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 30, y1: 12.2, x2: 30, y2: 40, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 74, y1: 12.2, x2: 74, y2: 40, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 30, y1: 40, x2: 74, y2: 40, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      { loai: 'tu-server', x: 78, y: 15.5, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 84, y: 15.5, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 78, y: 20.2, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 84, y: 20.2, w: 3.6, h: 2.2 },
    ],
    nhanKhuVucSan: [
      { nhan: 'BÃI ĐẬU XE MÁY', x: 15, y: 34 },
      { nhan: 'KHU KỸ THUẬT', x: 84, y: 31 },
    ],
    vungKhoa: {
      BQTTN: {
        maKhoaPhong: 'BQTTN',
        daGiac: [
          [31, 13.2],
          [73, 13.2],
          [73, 39],
          [31, 39],
        ],
        tamNhan: [52, 26.5],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 48, y1: 13.2, x2: 48, y2: 23.5, cao: 2.1, day: 0.35, loai: 'vach-ngan' },
          { x1: 61, y1: 25, x2: 61, y2: 39, cao: 2.1, day: 0.35, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'tu-server', x: 34.5, y: 16.5, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 39.5, y: 16.5, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 34.5, y: 20.2, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 39.5, y: 20.2, w: 3.5, h: 2.2 },
          { loai: 'quay-le-tan', x: 51, y: 32, w: 12, h: 2.6 },
        ],
      },
    },
  },

  // === TẦNG 1 (Khớp 100% tang-1.webp: Cấp cứu-ICU trái, CĐHA Bắc giữa, Thăm dò chức năng Bắc phải, Quầy thuốc & Sảnh chính vát 45°) ===
  1: {
    thuTu: 1,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      // Hành lang ngang chính dọc Trục E–D nối Cấp cứu -> CĐHA -> Sảnh thang -> Thăm dò chức năng
      [
        [X5, 22.6],
        [96.5, 22.6],
        [96.5, 26.2],
        [X5, 26.2],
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
      // Tường hành lang sau tách cụm CĐHA & Thăm dò chức năng
      { x1: X5, y1: 22.4, x2: X9, y2: 22.4, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      { x1: X11, y1: 22.4, x2: X15, y2: 22.4, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Sân vườn thông tầng trong nhà (Trục 5–7, D–B khớp tang-1.webp!)
      { loai: 'cay-xanh', x: 24.5, y: 31.5, w: 3.0, h: 3.0 },
      { loai: 'cay-xanh', x: 29.0, y: 36.5, w: 3.0, h: 3.0 },
      // Ghế ngồi khu chờ khám & khu giải khát (Trục 6–10)
      { loai: 'ghe-cho', x: 23.0, y: 27.6, w: 11.5, h: 2.0 },
      { loai: 'ghe-cho', x: 37.5, y: 27.6, w: 11.0, h: 2.0 },
      { loai: 'ghe-cho', x: 54.0, y: 36.5, w: 8.5, h: 2.0 },
      { loai: 'ghe-cho', x: 54.0, y: 40.5, w: 8.5, h: 2.0 },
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
      KNS: {
        maKhoaPhong: 'KNS',
        daGiac: [
          [X11 + 0.4, YG + 0.5],
          [92.2, YG + 0.5],
          [92.2, 22.0],
          [X11 + 0.4, 22.0],
        ],
        tamNhan: [78.6, 13.8],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(X12, 92.0, YG + 0.8, 21.8, 3, 2.15),
        noiThat: [
          { loai: 'giuong-benh', x: 75.6, y: 11.4, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 82.0, y: 11.4, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 87.6, y: 11.4, w: 3.4, h: 1.8 },
        ],
      },
      QDK: {
        maKhoaPhong: 'QDK',
        daGiac: [
          [64.5, 26.6],
          [75.5, 26.6],
          [75.5, 33.8],
          [64.5, 33.8],
        ],
        tamNhan: [70.0, 30.2],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 66.0, y: 29.2, w: 8.2, h: 2.2 }],
      },
      QTN: {
        maKhoaPhong: 'QTN',
        daGiac: [
          [76.2, 26.6],
          [87.5, 26.6],
          [87.5, 33.8],
          [76.2, 33.8],
        ],
        tamNhan: [81.8, 30.2],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 77.6, y: 29.2, w: 8.6, h: 2.2 }],
      },
      QHD: {
        maKhoaPhong: 'QHD',
        daGiac: [
          [56.2, 42.2],
          [66.2, 42.2],
          [66.2, 51.2],
          [56.2, 51.2],
        ],
        tamNhan: [61.2, 46.8],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 58.0, y: 45.6, w: 6.6, h: 2.1 }],
      },
      QTHU: {
        maKhoaPhong: 'QTHU',
        daGiac: [
          [67.0, 35.0],
          [81.5, 35.0],
          [75.2, 44.5],
          [67.0, 44.5],
        ],
        tamNhan: [73.0, 39.6],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 68.5, y: 38.2, w: 8.0, h: 2.1 }],
      },
    },
  },

  // === TẦNG 2 (Khớp 100% tang-2.webp: Xét nghiệm, Khám 2–3, Trung tâm Nha khoa, Khu Khám VIP, Khối Hành chính, CNTT, Ban Giám đốc) ===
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
      // Ô thông tầng lớn phía trên Sảnh chính (Trục 11–14, C–A)
      [
        [67.0, 39.2],
        [78.5, 39.2],
        [72.2, 48.2],
        [67.0, 48.2],
      ],
    ],
    hanhLang: [
      [
        [X5, 19.6],
        [96.0, 19.6],
        [96.0, 22.4],
        [X5, 22.4],
      ],
      [
        [56.0, 19.6],
        [60.0, 19.6],
        [60.0, YA - 0.8],
        [56.0, YA - 0.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.2, 'ngoai-kinh'),
      { x1: X5, y1: 19.4, x2: X9, y2: 19.4, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      { x1: X11, y1: 19.4, x2: 88.5, y2: 19.4, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      { x1: X5, y1: YG, x2: X5, y2: YA, cao: 2.3, day: 0.38, loai: 'vach-ngan' },
      { x1: X14, y1: YG, x2: X14, y2: YD, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      { loai: 'ghe-cho', x: 22.2, y: 24.4, w: 9.2, h: 2.0 },
    ],
    vungKhoa: {
      KXN: {
        maKhoaPhong: 'KXN',
        daGiac: [
          [X1 + 0.5, YG + 0.5],
          [X5 - 0.3, YG + 0.5],
          [X5 - 0.3, 25.5],
          [X1 + 0.5, 25.5],
        ],
        tamNhan: [10.4, 15.5],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          { x1: X1 + 0.8, y1: 15.6, x2: X5 - 0.5, y2: 15.6, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.8, y: 9.2, w: 12.2, h: 2.4 },
          { loai: 'ban-lab', x: 2.8, y: 19.0, w: 12.2, h: 2.4 },
        ],
      },
      KK2: {
        maKhoaPhong: 'KK2',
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
      PHCQT: {
        maKhoaPhong: 'PHCQT',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [35.8, YG + 0.5],
          [35.8, 19.0],
          [X5 + 0.4, 19.0],
        ],
        tamNhan: [28.2, 12.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-huan-luyen', x: 24.5, y: 10.2, w: 8.2, h: 4.5 }],
      },
      PQLCL: {
        maKhoaPhong: 'PQLCL',
        daGiac: [
          [36.4, YG + 0.5],
          [44.5, YG + 0.5],
          [44.5, 19.0],
          [36.4, 19.0],
        ],
        tamNhan: [40.4, 12.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 37.8, y: 10.6, w: 5.2, h: 2.4 }],
      },
      PDD: {
        maKhoaPhong: 'PDD',
        daGiac: [
          [45.0, YG + 0.5],
          [X9 - 0.3, YG + 0.5],
          [X9 - 0.3, 19.0],
          [45.0, 19.0],
        ],
        tamNhan: [48.1, 12.6],
        nhomMau: 'hanh-chinh',
      },
      KRH: {
        maKhoaPhong: 'KRH',
        daGiac: [
          [33.5, 22.8],
          [55.5, 22.8],
          [55.5, 31.2],
          [33.5, 31.2],
        ],
        tamNhan: [44.5, 27.0],
        nhomMau: 'lam-sang',
        vachNoiBo: taoDayPhongDoc(34.0, 55.2, 23.2, 30.8, 4, 2.0),
        noiThat: [
          { loai: 'ghe-nha', x: 35.6, y: 25.8, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 41.0, y: 25.8, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 46.4, y: 25.8, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 51.4, y: 25.8, w: 3.2, h: 1.8 },
        ],
      },
      KK3: {
        maKhoaPhong: 'KK3',
        daGiac: [
          [34.5, 32.5],
          [55.5, 32.5],
          [55.5, YA - 0.5],
          [34.5, YA - 0.5],
        ],
        tamNhan: [45.0, 42.2],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(35.0, 55.2, 33.0, 41.2, 3, 2.05),
          ...taoDayPhongDoc(35.0, 55.2, 43.8, YA - 0.8, 3, 2.05),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 37.0, y: 36.4, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 46.2, y: 36.4, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 37.0, y: 47.0, w: 3.4, h: 1.8 },
          { loai: 'ban-lab', x: 46.2, y: 47.0, w: 3.4, h: 1.8 },
        ],
      },
      PKHTH: {
        maKhoaPhong: 'PKHTH',
        daGiac: [
          [X11 + 0.4, YG + 0.5],
          [76.8, YG + 0.5],
          [76.8, 19.0],
          [X11 + 0.4, 19.0],
        ],
        tamNhan: [71.0, 12.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 67.6, y: 10.6, w: 6.5, h: 2.4 }],
      },
      PTCKT: {
        maKhoaPhong: 'PTCKT',
        daGiac: [
          [77.4, YG + 0.5],
          [X14 - 0.3, YG + 0.5],
          [X14 - 0.3, 19.0],
          [77.4, 19.0],
        ],
        tamNhan: [83.2, 12.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 79.8, y: 10.6, w: 6.5, h: 2.4 }],
      },
      PBGD: {
        maKhoaPhong: 'PBGD',
        daGiac: [
          [X14 + 0.4, YG + 0.5],
          [92.2, YG + 0.5],
          [92.2, 12.4],
          [98.6, 12.4],
          [98.6, 27.4],
          [X14 + 0.4, 27.4],
        ],
        tamNhan: [94.0, 19.8],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          { x1: X14 + 0.6, y1: 19.2, x2: 98.2, y2: 19.2, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 90.6, y: 13.8, w: 5.2, h: 3.2 },
          { loai: 'ban-hop', x: 90.6, y: 21.8, w: 5.2, h: 3.2 },
        ],
      },
      PCNTT: {
        maKhoaPhong: 'PCNTT',
        daGiac: [
          [60.6, 22.8],
          [74.2, 22.8],
          [74.2, 32.0],
          [60.6, 32.0],
        ],
        tamNhan: [67.4, 27.4],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 67.2, y1: 23.2, x2: 67.2, y2: 31.6, cao: 2.15, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'tu-server', x: 61.8, y: 24.6, w: 3.4, h: 2.0 },
          { loai: 'tu-server', x: 61.8, y: 28.0, w: 3.4, h: 2.0 },
          { loai: 'ban-lab', x: 68.8, y: 25.8, w: 4.0, h: 2.6 },
        ],
      },
      PQTTB: {
        maKhoaPhong: 'PQTTB',
        daGiac: [
          [74.8, 22.8],
          [X14 - 0.3, 22.8],
          [X14 - 0.3, 32.0],
          [74.8, 32.0],
        ],
        tamNhan: [81.9, 27.4],
        nhomMau: 'ky-thuat',
        noiThat: [{ loai: 'ban-lab', x: 77.6, y: 25.8, w: 7.5, h: 2.4 }],
      },
      PCSKH: {
        maKhoaPhong: 'PCSKH',
        daGiac: [
          [60.6, 32.8],
          [73.2, 32.8],
          [73.2, 38.4],
          [60.6, 38.4],
        ],
        tamNhan: [66.8, 35.6],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 62.6, y: 34.8, w: 7.5, h: 2.0 }],
      },
      PKHDV: {
        maKhoaPhong: 'PKHDV',
        daGiac: [
          [74.0, 32.8],
          [87.5, 32.8],
          [81.8, 38.4],
          [74.0, 38.4],
        ],
        tamNhan: [79.6, 35.6],
        nhomMau: 'hanh-chinh',
      },
      PTTR: {
        maKhoaPhong: 'PTTR',
        daGiac: [
          [60.6, 40.0],
          [66.4, 40.0],
          [66.4, YA - 0.6],
          [60.6, YA - 0.6],
        ],
        tamNhan: [63.5, 45.8],
        nhomMau: 'hanh-chinh',
      },
    },
    nhanKhuVucSan: [{ nhan: 'KHU KHÁM VIP', x: 80.5, y: 40.5 }],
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
      // P. Hồi tỉnh trung tâm (Trục 5–7, E–D)
      { loai: 'giuong-benh', x: 22.8, y: 23.8, w: 3.4, h: 1.8 },
      { loai: 'giuong-benh', x: 28.4, y: 23.8, w: 3.4, h: 1.8 },
      // Giàn pergola lấy sáng & 5 bồn cây tròn đúng bản vẽ tang-3.webp
      { loai: 'gian-hoa', x: 35.0, y: 47.0, w: 38.0, h: 4.4 },
      { loai: 'cay-xanh', x: 38.0, y: 42.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 46.5, y: 44.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 56.5, y: 44.2, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 66.5, y: 44.2, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 76.5, y: 40.5, w: 3.6, h: 3.6 },
    ],
    nhanKhuVucSan: [{ nhan: 'SÂN THƯỢNG', x: 58.1, y: 48.2 }],
    vungKhoa: {
      KGM: {
        maKhoaPhong: 'KGM',
        daGiac: [
          [X1 + 0.5, YG + 0.5],
          [X4 - 0.3, YG + 0.5],
          [X4 - 0.3, 45.2],
          [X1 + 0.5, 45.2],
        ],
        tamNhan: [8.6, 25.0],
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
        ],
      },
      KKS: {
        maKhoaPhong: 'KKS',
        daGiac: [
          [X1 + 0.5, 45.8],
          [X4 - 0.3, 45.8],
          [X4 - 0.3, YA - 0.5],
          [X1 + 0.5, YA - 0.5],
        ],
        tamNhan: [8.6, 49.1],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 8.6, y1: 46.0, x2: 8.6, y2: YA - 0.8, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 2.4, y: 47.8, w: 4.8, h: 2.2 },
          { loai: 'ban-lab', x: 10.2, y: 47.8, w: 4.8, h: 2.2 },
        ],
      },
      KDU: {
        maKhoaPhong: 'KDU',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [X12 - 0.3, YG + 0.5],
          [X12 - 0.3, 19.0],
          [X5 + 0.4, 19.0],
        ],
        tamNhan: [46.5, 12.2],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(X5 + 0.8, X9 - 0.5, YG + 0.8, 18.8, 3, 2.1),
        noiThat: [
          { loai: 'ban-lab', x: 23.0, y: 8.8, w: 7.2, h: 2.4 },
          { loai: 'ban-lab', x: 34.0, y: 8.8, w: 7.2, h: 2.4 },
          { loai: 'quay-le-tan', x: 44.5, y: 8.8, w: 6.0, h: 2.2 },
        ],
      },
      KSN: {
        maKhoaPhong: 'KSN',
        daGiac: [
          [X11 + 0.4, YF + 0.4],
          [X15 - 0.3, YF + 0.4],
          [X15 - 0.3, 27.4],
          [X13, 27.4],
          [69.2, 40.8],
          [X11 + 0.4, 36.2],
        ],
        tamNhan: [79.2, 24.5],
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

  // === TẦNG 4 (Khớp 100% tang-4.webp: Công viên Tâm linh 6 cây cánh Tây + khối DSA phía Bắc + Tháp chữ V Tim mạch & Nội tổng hợp) ===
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
    nhanKhuVucSan: [{ nhan: 'CÔNG VIÊN TÂM LINH', x: 10.2, y: 26.5 }],
    vungKhoa: {
      KNT: {
        maKhoaPhong: 'KNT',
        daGiac: [
          [X5 + 0.4, YG + 0.5],
          [X9 - 0.3, YG + 0.5],
          [X9 - 0.3, 19.2],
          [X10 - 0.2, 22.2],
          [X10 - 0.2, 38.2],
          [X9, 38.2],
          [47.0, 40.8],
          [X7, 27.4],
          [X5 + 0.4, 27.4],
        ],
        tamNhan: [38.0, 24.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X5 + 0.8, X9 - 0.5, YG + 0.8, 19.0, 3, 2.1),
          { x1: 38.0, y1: 32.2, x2: 43.2, y2: 27.0, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
          { x1: 42.6, y1: 36.8, x2: 47.8, y2: 31.6, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 22.8, y: 13.8, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 31.2, y: 13.8, w: 3.4, h: 1.8 },
          { loai: 'may-cdha', x: 43.5, y: 8.8, w: 4.8, h: 3.6 },
          { loai: 'giuong-benh', x: 38.0, y: 31.8, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'giuong-benh', x: 42.4, y: 36.2, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'quay-le-tan', x: 40.6, y: 22.8, w: 4.2, h: 1.8 },
        ],
      },
      KTM: {
        maKhoaPhong: 'KTM',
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
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(X12, X15 - 0.5, YF + 0.6, 19.2, 3, 2.1),
          { x1: 78.2, y1: 32.2, x2: 73.0, y2: 27.0, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'may-cdha', x: 58.6, y: 24.8, w: 4.2, h: 3.0 },
          { loai: 'giuong-benh', x: 75.5, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 83.2, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 90.2, y: 14.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 74.8, y: 31.8, w: 3.2, h: 1.7, goc: -45 },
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

  // === TẦNG 8: Khớp Bảng thang máy & tang-8.webp — Khu Huấn luyện đào tạo (Trái) + Chủ tịch HĐT & Họp HĐQT (Trục 9–11) + Truyền thông (Phải) ===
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
    chiTietCongCong: [
      // Các phòng Huấn luyện đào tạo cánh trái có dãy bàn học đúng bản vẽ tang-8.webp!
      { loai: 'ban-huan-luyen', x: 21.6, y: 13.6, w: 5.2, h: 4.8 },
      { loai: 'ban-huan-luyen', x: 29.0, y: 13.6, w: 5.2, h: 4.8 },
      { loai: 'ban-huan-luyen', x: 36.4, y: 13.6, w: 5.2, h: 4.8 },
      { loai: 'ban-huan-luyen', x: 44.0, y: 13.6, w: 5.6, h: 4.8 },
      { loai: 'ban-huan-luyen', x: 21.8, y: 23.0, w: 5.2, h: 3.6 },
      { loai: 'ban-huan-luyen', x: 38.0, y: 31.8, w: 4.4, h: 3.2, goc: 45 },
    ],
    nhanKhuVucSan: [{ nhan: 'KHU HUẤN LUYỆN ĐÀO TẠO', x: 35.5, y: 24.5 }],
    vungKhoa: {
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

  // === TẦNG 10: Khớp Bảng chỉ dẫn thang máy & thẳng trục Tầng 9 — Khu Kỹ thuật (Trục 9–12) & Khu Nhà giặt (Trục 12–15) ===
  10: {
    thuTu: 10,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_10,
    hanhLang: [
      [
        [X9, 19.6],
        [X15, 19.6],
        [X15, 22.0],
        [X9, 22.0],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: [
      { x: 68.5, y: YF + 0.2, w: 4.5, h: 5.4, huong: 'doc' },
      { x: X15 - 3.6, y: YF + 0.2, w: 3.2, h: 5.4, huong: 'doc' },
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_10, 3.2, 'ngoai-dac'),
      { x1: X12, y1: YF + 0.4, x2: X12, y2: YD - 0.4, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Khu Kỹ thuật mái (Trục 9–12)
      { loai: 'tu-server', x: 53.5, y: 22.8, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 59.5, y: 22.8, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 65.5, y: 22.8, w: 4.2, h: 2.8 },
      // Khu Nhà giặt công nghiệp (Trục 12–15)
      { loai: 'may-giat-cn', x: 75.5, y: 14.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 80.5, y: 14.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 85.5, y: 14.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 90.5, y: 14.2, w: 3.4, h: 2.8 },
      { loai: 'ban-lab', x: 76.2, y: 23.0, w: 15.5, h: 2.6 },
    ],
    nhanKhuVucSan: [
      { nhan: 'KHU KỸ THUẬT', x: 62.0, y: 26.2 },
      { nhan: 'KHU NHÀ GIẶT', x: 84.5, y: 19.6 },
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
