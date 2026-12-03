/**
 * Dữ liệu hình học kiến trúc tỷ lệ thực (đơn vị: mét — 100m ngang × 58m sâu)
 * được số hóa trực tiếp từ hồ sơ bản vẽ CAD `HETHONGMANGLAN-BVNCT-HC.pdf`
 * của Bệnh viện Đại học Nam Cần Thơ (Lưới trục ngang 1..16 ≈ 99m, trục dọc G..A ≈ 56m).
 *
 * Quy ước hệ tọa độ mặt bằng (nhìn từ trên xuống):
 * - X: 0 -> 100 (Trục 1 bên trái -> Trục 16 bên phải)
 * - Y: 0 -> 58  (Trục G phía sau/Bắc -> Trục A mặt tiền/Nam)
 * - Lõi 6 thang máy trung tâm cố định tại X: 49..62, Y: 7..19 (Trục 9–11)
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

/** Tọa độ chuẩn lưới trục kết cấu CAD (Trục 1–16 ngang, G–A dọc) theo hồ sơ BV ĐH Nam Cần Thơ */
export const TRUC_NGANG_CAD: ReadonlyArray<{ nhan: string; x: number }> = [
  { nhan: '1', x: 3.5 },
  { nhan: '2', x: 10 },
  { nhan: '3', x: 16.5 },
  { nhan: '4', x: 20 },
  { nhan: '5', x: 23.5 },
  { nhan: '6', x: 30 },
  { nhan: '7', x: 36.5 },
  { nhan: '8', x: 43 },
  { nhan: '9', x: 49 },
  { nhan: '10', x: 55 },
  { nhan: '11', x: 61 },
  { nhan: '12', x: 67.5 },
  { nhan: '13', x: 74 },
  { nhan: '14', x: 80.5 },
  { nhan: '15', x: 87 },
  { nhan: '16', x: 96.5 },
];

export const TRUC_DOC_CAD: ReadonlyArray<{ nhan: string; y: number }> = [
  { nhan: 'G', y: 5.5 },
  { nhan: 'F', y: 12.5 },
  { nhan: 'E', y: 21.2 },
  { nhan: 'D', y: 29.8 },
  { nhan: 'C', y: 38.5 },
  { nhan: 'B', y: 46.8 },
  { nhan: 'A', y: 54.5 },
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

/** Đa giác Khối Đế vát góc 45° mặt tiền phải (Hầm, Tầng 1, Tầng 2 — Trục 1–16 × G–A) */
export const DA_GIAC_KHOI_DE: Diem2D[] = [
  [3, 5],
  [97, 5],
  [97, 37],
  [79, 55],
  [3, 55],
];

/** Đa giác Tầng 3 (Khối chuyển tiếp: cánh trái 8 phòng mổ + dải Dược sau giật cấp trục 11 + cánh chéo Sản phải, khớp tang-3.webp) */
export const DA_GIAC_TANG_3: Diem2D[] = [
  [3, 5],
  [65, 5],
  [65, 12],
  [97, 12],
  [97, 29],
  [84, 29],
  [71, 43],
  [65, 37],
  [62, 37],
  [62, 41],
  [44, 41],
  [44, 37],
  [41, 37],
  [35, 43],
  [25, 33],
  [25, 54],
  [3, 54],
];

/** Đa giác Tầng 4 (Khối tháp chữ V + khối hồi sức phía sau, bỏ sân thượng cánh trái) */
export const DA_GIAC_TANG_4: Diem2D[] = [
  [23, 6],
  [66, 6],
  [66, 13],
  [95, 13],
  [95, 31],
  [82, 31],
  [71, 44],
  [64, 37],
  [62, 37],
  [62, 42],
  [48, 42],
  [48, 37],
  [46, 37],
  [38, 44],
  [27, 31],
  [23, 31],
];

/**
 * ĐA GIÁC KHỐI THÁP CHỮ V / CÁNH BƯỚM ĐẶC TRƯNG (Tầng 5, 6, 7, 8 — Trục 4–16)
 * Khớp chính xác hình học 2 cánh chéo 45° đối xứng qua lõi thang máy & khối hành chính trung tâm.
 */
export const DA_GIAC_THAP_CHU_V: Diem2D[] = [
  [12, 9],
  [92, 9],
  [92, 29],
  [79, 29],
  [66, 45],
  [59, 38],
  [59, 41],
  [45, 41],
  [45, 38],
  [38, 45],
  [25, 29],
  [12, 29],
];

/** Đa giác Tầng 9 (Khối nhà Hội trường trung tâm + Cánh phải VIP, nửa trái là Vườn mái cảnh quan) */
export const DA_GIAC_TANG_9_NHA: Diem2D[] = [
  [43, 9],
  [92, 9],
  [92, 29],
  [60, 29],
  [60, 44],
  [43, 44],
];

export const DA_GIAC_TANG_9_VUON_MAI: Diem2D[] = [
  [12, 9],
  [43, 9],
  [43, 41],
  [38, 45],
  [25, 29],
  [12, 29],
];

/** Đa giác Tầng 10 (Khối tầng mái Khu Kỹ thuật trung tâm & Khu Nhà giặt công nghiệp cánh phải) */
export const DA_GIAC_TANG_10: Diem2D[] = [
  [43, 9],
  [92, 9],
  [92, 29],
  [43, 29],
];

/** Lõi 6 thang máy chuẩn xuyên suốt từ Hầm đến Tầng 9 (Trục 9–11) */
const THANG_MAY_CHUAN: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 46.5, y: 10, w: 3.4, h: 9.2 },
  { x: 56.5, y: 10, w: 3.4, h: 9.2 },
];

const THANG_BO_KHOI_DE: KhungThangBo[] = [
  { x: 20.5, y: 10, w: 3.4, h: 8.5, huong: 'doc' },
  { x: 64.5, y: 10, w: 4.2, h: 8.5, huong: 'doc' },
  { x: 92.2, y: 12, w: 3.6, h: 8.5, huong: 'doc' },
  { x: 29, y: 46, w: 5.5, h: 6.5, huong: 'ngang' },
];

const THANG_BO_THAP_V: KhungThangBo[] = [
  { x: 13.2, y: 10.2, w: 3.4, h: 7.4, huong: 'doc' },
  { x: 61.8, y: 10.2, w: 4.0, h: 7.4, huong: 'doc' },
  { x: 87.6, y: 10.2, w: 3.4, h: 7.4, huong: 'doc' },
];

/** Dựng một tầng Khối Tháp Chữ V tiêu chuẩn (Tầng 5, Tầng 6, Tầng 7) với 2 khoa đối xứng 2 cánh */
function taoTangThapChuVDoiXung(
  thuTu: number,
  khoaTrai: { ma: string; nhomMau: NhomMauKhuVuc },
  khoaPhai: { ma: string; nhomMau: NhomMauKhuVuc },
): HinhHocSanTangCad {
  const tuongBao = taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh');
  const tuongNoiBoChung: DoanTuong3D[] = [
    // Tường dọc hai bên hành lang ngang chính (Y = 19.5 .. 22.8)
    { x1: 16.5, y1: 19.5, x2: 45, y2: 19.5, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: 60.5, y1: 19.5, x2: 87.5, y2: 19.5, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: 16.5, y1: 23.0, x2: 33, y2: 23.0, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    { x1: 71, y1: 23.0, x2: 87.5, y2: 23.0, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
    // Khối hành chính trung tâm giữa 2 cánh chữ V (Trục 9–11, chia đôi trái/phải)
    { x1: 45.2, y1: 23, x2: 45.2, y2: 40.5, cao: 2.25, day: 0.38, loai: 'vach-ngan' },
    { x1: 58.8, y1: 23, x2: 58.8, y2: 40.5, cao: 2.25, day: 0.38, loai: 'vach-ngan' },
    { x1: 52.0, y1: 23, x2: 52.0, y2: 39.5, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: 45.2, y1: 29, x2: 58.8, y2: 29, cao: 2.0, day: 0.3, loai: 'vach-ngan' },
    { x1: 45.2, y1: 35, x2: 58.8, y2: 35, cao: 2.0, day: 0.3, loai: 'vach-ngan' },
  ];

  // Vách chia buồng bệnh cho Cánh Trái & Cánh Phải (gồm cả vách chéo 45°!)
  const vachTrai: DoanTuong3D[] = [
    ...taoDayPhongDoc(17, 45, 9.4, 19.4, 4, 2.15),
    ...taoDayPhongDoc(17, 31, 23.2, 28.6, 2, 2.1),
    // Vách ngăn buồng bệnh dọc cánh chéo 45° bên trái
    { x1: 30, y1: 34, x2: 35, y2: 29, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: 34, y1: 39, x2: 39.5, y2: 33.5, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
  ];

  const vachPhai: DoanTuong3D[] = [
    ...taoDayPhongDoc(66, 87, 9.4, 19.4, 3, 2.15),
    ...taoDayPhongDoc(73, 87, 23.2, 28.6, 2, 2.1),
    // Vách ngăn buồng bệnh dọc cánh chéo 45° bên phải
    { x1: 74, y1: 34, x2: 69, y2: 29, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
    { x1: 70, y1: 39, x2: 64.5, y2: 33.5, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
  ];

  const noiThatTrai: ChiTietNoiThat3D[] = [
    // Giường bệnh các phòng dãy sau
    { loai: 'giuong-benh', x: 19, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 19, y: 15.8, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 26, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 26, y: 15.8, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 33, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 33, y: 15.8, w: 3.4, h: 1.8 },
    // Quầy Điều dưỡng trực chữ L + cạnh chéo 45° ngã ba trái (khớp tang-5.webp!)
    { loai: 'quay-le-tan', x: 36.2, y: 23.6, w: 4.8, h: 1.7 },
    { loai: 'quay-le-tan', x: 35.8, y: 26.8, w: 4.4, h: 1.6, goc: 45 },
    // Giường bệnh trong cánh chéo 45° trái
    { loai: 'giuong-benh', x: 32.5, y: 35.5, w: 3.2, h: 1.7, goc: 45 },
    { loai: 'giuong-benh', x: 36.8, y: 40.0, w: 3.2, h: 1.7, goc: 45 },
  ];

  const noiThatPhai: ChiTietNoiThat3D[] = [
    { loai: 'giuong-benh', x: 68.5, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 68.5, y: 15.8, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 75.5, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 75.5, y: 15.8, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 82.5, y: 12.2, w: 3.4, h: 1.8 },
    { loai: 'giuong-benh', x: 82.5, y: 15.8, w: 3.4, h: 1.8 },
    // Quầy Điều dưỡng trực chữ L + cạnh chéo -45° ngã ba phải (khớp tang-5.webp!)
    { loai: 'quay-le-tan', x: 63.0, y: 23.6, w: 4.8, h: 1.7 },
    { loai: 'quay-le-tan', x: 63.8, y: 26.8, w: 4.4, h: 1.6, goc: -45 },
    // Giường bệnh trong cánh chéo 45° phải
    { loai: 'giuong-benh', x: 71.5, y: 35.5, w: 3.2, h: 1.7, goc: -45 },
    { loai: 'giuong-benh', x: 67.2, y: 40.0, w: 3.2, h: 1.7, goc: -45 },
  ];

  return {
    thuTu,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      // Hành lang ngang chính
      [
        [16.5, 19.5],
        [87.5, 19.5],
        [87.5, 23.0],
        [16.5, 23.0],
      ],
      // Nhánh hành lang chéo trái 45°
      [
        [33.5, 22.8],
        [37.5, 22.8],
        [44.5, 31.5],
        [41.5, 34.5],
      ],
      // Nhánh hành lang chéo phải 45°
      [
        [66.5, 22.8],
        [70.5, 22.8],
        [62.5, 34.5],
        [59.5, 31.5],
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
          [16.5, 9.6],
          [45.8, 9.6],
          [45.8, 19.3],
          [51.7, 23.2],
          [51.7, 40.2],
          [45.0, 40.2],
          [38.0, 44.2],
          [25.5, 28.6],
          [16.5, 28.6],
        ],
        tamNhan: [32.5, 24.5],
        nhomMau: khoaTrai.nhomMau,
        vachNoiBo: vachTrai,
        noiThat: noiThatTrai,
      },
      [khoaPhai.ma]: {
        maKhoaPhong: khoaPhai.ma,
        daGiac: [
          [60.5, 9.6],
          [87.3, 9.6],
          [87.3, 28.6],
          [78.5, 28.6],
          [66.0, 44.2],
          [59.0, 40.2],
          [52.3, 40.2],
          [52.3, 23.2],
          [60.5, 19.3],
        ],
        tamNhan: [71.5, 24.5],
        nhomMau: khoaPhai.nhomMau,
        vachNoiBo: vachPhai,
        noiThat: noiThatPhai,
      },
    },
  };
}

/** Toàn bộ hình học kiến trúc 3D thực tế của 10 tầng (0 = Hầm .. 9 = Tầng 9) */
export const HINH_HOC_SAN_TANG: Record<number, HinhHocSanTangCad> = {
  // === TẦNG HẦM (0): Khối đế kỹ thuật & bãi xe + Phòng Giám sát Camera / BMS ===
  0: {
    thuTu: 0,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      [
        [6, 25],
        [92, 25],
        [92, 31],
        [6, 31],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.0, 'ngoai-dac'),
      { x1: 28, y1: 12, x2: 72, y2: 12, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 28, y1: 12, x2: 28, y2: 42, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 72, y1: 12, x2: 72, y2: 42, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 28, y1: 42, x2: 72, y2: 42, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      { loai: 'tu-server', x: 76, y: 15, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 82, y: 15, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 76, y: 20, w: 3.6, h: 2.2 },
      { loai: 'tu-server', x: 82, y: 20, w: 3.6, h: 2.2 },
    ],
    nhanKhuVucSan: [
      { nhan: 'BÃI ĐẬU XE MÁY', x: 15, y: 34 },
      { nhan: 'KHU KỸ THUẬT', x: 83, y: 34 },
    ],
    vungKhoa: {
      BQTTN: {
        maKhoaPhong: 'BQTTN',
        daGiac: [
          [29, 13],
          [71, 13],
          [71, 41],
          [29, 41],
        ],
        tamNhan: [50, 27],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 46, y1: 13, x2: 46, y2: 24, cao: 2.1, day: 0.35, loai: 'vach-ngan' },
          { x1: 58, y1: 26, x2: 58, y2: 41, cao: 2.1, day: 0.35, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'tu-server', x: 33, y: 17, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 38, y: 17, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 33, y: 21, w: 3.5, h: 2.2 },
          { loai: 'tu-server', x: 38, y: 21, w: 3.5, h: 2.2 },
          { loai: 'quay-le-tan', x: 49, y: 34, w: 12, h: 2.6 },
        ],
      },
    },
  },

  // === TẦNG 1: Khối đế sảnh chính, Cấp cứu-ICU, CĐHA, Khám bệnh, Dược, Nội soi, Thẩm mỹ & Tiêm chủng ===
  1: {
    thuTu: 1,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    hanhLang: [
      // Trục hành lang ngang chính chạy từ Cấp cứu tới Cánh Phải
      [
        [20, 25],
        [94, 25],
        [94, 29],
        [20, 29],
      ],
      // Hành lang dọc nối Sảnh thang máy xuống Sảnh chính
      [
        [49, 19],
        [56, 19],
        [56, 54],
        [49, 54],
      ],
      // Sảnh đón bệnh góc vát 45° mặt tiền phải
      [
        [54, 34],
        [80, 34],
        [77, 54],
        [54, 54],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.3, 'ngoai-kinh'),
      // Tường hành lang sau tách cụm CĐHA & Nội soi
      { x1: 23, y1: 24.8, x2: 46, y2: 24.8, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      { x1: 60.5, y1: 24.8, x2: 83, y2: 24.8, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      // Tường tách Cấp cứu cánh trái
      { x1: 20.2, y1: 5.5, x2: 20.2, y2: 37, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
      // Tường tách Khoa Khám bệnh góc trước trái
      { x1: 23, y1: 38, x2: 23, y2: 54.5, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      // Tường tách cụm Thẩm mỹ / Tiêm chủng cánh phải
      { x1: 83.5, y1: 11, x2: 83.5, y2: 36, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Sân vườn giếng trời thông tầng trong lòng khối đế Tầng 1 (Trục 5–7, B–D)
      { loai: 'cay-xanh', x: 26.2, y: 36.2, w: 3.2, h: 3.2 },
      { loai: 'cay-xanh', x: 30.8, y: 42.2, w: 3.0, h: 3.0 },
      // Hàng ghế ngồi chờ Sảnh chính
      { loai: 'ghe-cho', x: 34, y: 31, w: 11, h: 2.2 },
      { loai: 'ghe-cho', x: 34, y: 35, w: 11, h: 2.2 },
      { loai: 'ghe-cho', x: 58, y: 47, w: 11, h: 2.2 },
      // Cây xanh trước sảnh mặt tiền
      { loai: 'cay-xanh', x: 86, y: 51, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 92, y: 45, w: 3.8, h: 3.8 },
    ],
    vungKhoa: {
      KCC: {
        maKhoaPhong: 'KCC',
        daGiac: [
          [4, 6],
          [19.8, 6],
          [19.8, 36.8],
          [4, 36.8],
        ],
        tamNhan: [11.8, 21],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          { x1: 4.5, y1: 17.5, x2: 19.5, y2: 17.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
          { x1: 4.5, y1: 27.5, x2: 19.5, y2: 27.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 6.5, y: 9, w: 3.6, h: 1.9 },
          { loai: 'giuong-benh', x: 13.5, y: 9, w: 3.6, h: 1.9 },
          { loai: 'giuong-benh', x: 6.5, y: 13.2, w: 3.6, h: 1.9 },
          { loai: 'giuong-benh', x: 13.5, y: 13.2, w: 3.6, h: 1.9 },
          { loai: 'giuong-benh', x: 6.5, y: 21, w: 3.6, h: 1.9 },
          { loai: 'giuong-benh', x: 13.5, y: 21, w: 3.6, h: 1.9 },
          { loai: 'quay-le-tan', x: 6.2, y: 31, w: 6.5, h: 2.2 },
        ],
      },
      KKB: {
        maKhoaPhong: 'KKB',
        daGiac: [
          [4, 38.2],
          [22.6, 38.2],
          [22.6, 54],
          [4, 54],
        ],
        tamNhan: [13.2, 46.2],
        nhomMau: 'lam-sang',
        vachNoiBo: taoDayPhongDoc(4.5, 22.4, 44.5, 53.8, 3, 2.0),
        noiThat: [
          { loai: 'ban-lab', x: 6, y: 49, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 12, y: 49, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 18, y: 49, w: 3.2, h: 1.8 },
        ],
      },
      CDHA: {
        maKhoaPhong: 'CDHA',
        daGiac: [
          [24.5, 6],
          [46, 6],
          [46, 24.4],
          [24.5, 24.4],
        ],
        tamNhan: [35.2, 15.2],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(24.8, 45.8, 6.4, 24.2, 4, 2.2),
        noiThat: [
          { loai: 'may-cdha', x: 27, y: 11, w: 4.2, h: 3.4 },
          { loai: 'may-cdha', x: 33.2, y: 11, w: 4.2, h: 3.4 },
          { loai: 'may-cdha', x: 39.4, y: 11, w: 4.2, h: 3.4 },
        ],
      },
      QPT: {
        maKhoaPhong: 'QPT',
        daGiac: [
          [35.5, 38.5],
          [48.5, 38.5],
          [48.5, 53.5],
          [35.5, 53.5],
        ],
        tamNhan: [42, 46],
        nhomMau: 'tiep-don',
        noiThat: [
          // Quầy Phát thuốc chạy dọc Bắc–Nam quay mặt sang Đông + 2 dãy kệ thuốc sau lưng (khớp tang-1.webp!)
          { loai: 'quay-le-tan', x: 45.6, y: 40.0, w: 2.2, h: 12.2 },
          { loai: 'ban-lab', x: 37.5, y: 40.5, w: 2.2, h: 11.2 },
          { loai: 'ban-lab', x: 41.2, y: 40.5, w: 2.2, h: 11.2 },
        ],
      },
      KNS: {
        maKhoaPhong: 'KNS',
        daGiac: [
          [60.8, 6],
          [83, 6],
          [83, 24.4],
          [60.8, 24.4],
        ],
        tamNhan: [72, 15.2],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(61, 82.8, 6.4, 24.2, 3, 2.15),
        noiThat: [
          { loai: 'giuong-benh', x: 64, y: 12, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 71, y: 12, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 78, y: 12, w: 3.4, h: 1.8 },
        ],
      },
      QDK: {
        maKhoaPhong: 'QDK',
        daGiac: [
          [55, 29.8],
          [67, 29.8],
          [67, 38.5],
          [55, 38.5],
        ],
        tamNhan: [61, 34.2],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 56.5, y: 33.2, w: 9, h: 2.2 }],
      },
      QTN: {
        maKhoaPhong: 'QTN',
        daGiac: [
          [68, 29.8],
          [81, 29.8],
          [81, 38.5],
          [68, 38.5],
        ],
        tamNhan: [74.5, 34.2],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 69.5, y: 33.2, w: 9.5, h: 2.2 }],
      },
      QHD: {
        maKhoaPhong: 'QHD',
        daGiac: [
          [55, 40.5],
          [66.5, 40.5],
          [66.5, 51],
          [55, 51],
        ],
        tamNhan: [60.8, 45.8],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 57, y: 44.5, w: 7.2, h: 2.1 }],
      },
      QTHU: {
        maKhoaPhong: 'QTHU',
        daGiac: [
          [68, 39.8],
          [80, 39.8],
          [76.5, 49.5],
          [68, 49.5],
        ],
        tamNhan: [73.2, 44.5],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 69.5, y: 43, w: 7.5, h: 2.1 }],
      },
    },
  },

  // === TẦNG 2: Xét nghiệm, Khu Khám 2–3, Nha Khoa, Phòng CNTT, Dãy Hành chính & Ban Giám đốc ===
  2: {
    thuTu: 2,
    loaiKhoi: 'khoi-de',
    daGiacSan: DA_GIAC_KHOI_DE,
    thongTang: [
      // Ô giếng trời thông tầng trái-giữa trên sân vườn trong nhà Tầng 1 (Trục 5–7, B–D)
      [
        [24.2, 33.5],
        [33.2, 33.5],
        [33.2, 45.2],
        [24.2, 45.2],
      ],
      // Ô giếng trời thông tầng phía trên sảnh chính (Trục 11–13, B–C)
      [
        [75, 44],
        [83, 36],
        [89, 42],
        [81, 50],
      ],
    ],
    hanhLang: [
      // Hành lang ngang chính chia dãy hành chính sau với dãy chuyên môn trước
      [
        [20, 19.5],
        [94, 19.5],
        [94, 23],
        [20, 23],
      ],
      // Hành lang dọc cạnh sảnh thang máy
      [
        [52.5, 19.5],
        [56.5, 19.5],
        [56.5, 53],
        [52.5, 53],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_KHOI_DE, 3.2, 'ngoai-kinh'),
      // Tường hành lang ngang dãy hành chính sau
      { x1: 23, y1: 19.2, x2: 46, y2: 19.2, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      { x1: 60.5, y1: 19.2, x2: 84, y2: 19.2, cao: 2.3, day: 0.36, loai: 'vach-ngan' },
      // Tường tách cụm Xét nghiệm & Khu khám 2
      { x1: 22.8, y1: 5.5, x2: 22.8, y2: 54.5, cao: 2.3, day: 0.38, loai: 'vach-ngan' },
      // Tường tách Ban Giám đốc cánh phải
      { x1: 84.2, y1: 5.5, x2: 84.2, y2: 33, cao: 2.4, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      { loai: 'ghe-cho', x: 25, y: 34, w: 8, h: 2.0 },
    ],
    vungKhoa: {
      KXN: {
        maKhoaPhong: 'KXN',
        daGiac: [
          [4, 6],
          [22.4, 6],
          [22.4, 27.5],
          [4, 27.5],
        ],
        tamNhan: [13, 16.5],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          { x1: 4.5, y1: 16.5, x2: 22, y2: 16.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 6.5, y: 10, w: 12, h: 2.4 },
          { loai: 'ban-lab', x: 6.5, y: 20, w: 12, h: 2.4 },
        ],
      },
      KK2: {
        maKhoaPhong: 'KK2',
        daGiac: [
          [4, 28.8],
          [22.4, 28.8],
          [22.4, 54],
          [4, 54],
        ],
        tamNhan: [13, 41.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(4.5, 22, 29.2, 41, 3, 2.05),
          ...taoDayPhongDoc(4.5, 22, 43.5, 53.6, 3, 2.05),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 6, y: 34, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 12, y: 34, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 6, y: 48, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 12, y: 48, w: 3.2, h: 1.8 },
        ],
      },
      PHCQT: {
        maKhoaPhong: 'PHCQT',
        daGiac: [
          [24.5, 6],
          [35.2, 6],
          [35.2, 18.8],
          [24.5, 18.8],
        ],
        tamNhan: [29.8, 12.4],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 26.5, y: 11, w: 6.5, h: 2.4 }],
      },
      PQLCL: {
        maKhoaPhong: 'PQLCL',
        daGiac: [
          [35.8, 6],
          [45.8, 6],
          [45.8, 18.8],
          [35.8, 18.8],
        ],
        tamNhan: [40.8, 12.4],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 37.5, y: 11, w: 6.2, h: 2.4 }],
      },
      PDD: {
        maKhoaPhong: 'PDD',
        daGiac: [
          [50.2, 6],
          [56.2, 6],
          [56.2, 18.8],
          [50.2, 18.8],
        ],
        tamNhan: [53.2, 12.4],
        nhomMau: 'hanh-chinh',
      },
      KRH: {
        maKhoaPhong: 'KRH',
        daGiac: [
          [24.5, 23.4],
          [51.8, 23.4],
          [51.8, 32.5],
          [24.5, 32.5],
        ],
        tamNhan: [38.2, 28],
        nhomMau: 'lam-sang',
        vachNoiBo: taoDayPhongDoc(25, 51.4, 23.8, 32.2, 4, 2.0),
        noiThat: [
          { loai: 'ghe-nha', x: 27, y: 27, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 34, y: 27, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 41, y: 27, w: 3.4, h: 1.8 },
          { loai: 'ghe-nha', x: 47, y: 27, w: 3.4, h: 1.8 },
        ],
      },
      KK3: {
        maKhoaPhong: 'KK3',
        daGiac: [
          [34.5, 34],
          [51.8, 34],
          [51.8, 54],
          [34.5, 54],
        ],
        tamNhan: [43.2, 44],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(35, 51.4, 34.5, 43, 3, 2.05),
          ...taoDayPhongDoc(35, 51.4, 45.5, 53.6, 3, 2.05),
        ],
        noiThat: [
          { loai: 'ban-lab', x: 37, y: 38, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 45, y: 38, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 37, y: 49, w: 3.2, h: 1.8 },
          { loai: 'ban-lab', x: 45, y: 49, w: 3.2, h: 1.8 },
        ],
      },
      PKHTH: {
        maKhoaPhong: 'PKHTH',
        daGiac: [
          [60.8, 6],
          [71.8, 6],
          [71.8, 18.8],
          [60.8, 18.8],
        ],
        tamNhan: [66.3, 12.4],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 63, y: 11, w: 6.5, h: 2.4 }],
      },
      PTCKT: {
        maKhoaPhong: 'PTCKT',
        daGiac: [
          [72.4, 6],
          [83.8, 6],
          [83.8, 18.8],
          [72.4, 18.8],
        ],
        tamNhan: [78.1, 12.4],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-lab', x: 74.5, y: 11, w: 6.5, h: 2.4 }],
      },
      PBGD: {
        maKhoaPhong: 'PBGD',
        daGiac: [
          [84.6, 6],
          [96, 6],
          [96, 33],
          [84.6, 33],
        ],
        tamNhan: [90.3, 19.5],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          { x1: 85, y1: 19.5, x2: 95.6, y2: 19.5, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 87.2, y: 11, w: 6.2, h: 3.4 },
          { loai: 'ban-hop', x: 87.2, y: 24, w: 6.2, h: 3.4 },
        ],
      },
      PCNTT: {
        maKhoaPhong: 'PCNTT',
        daGiac: [
          [57, 23.4],
          [70.2, 23.4],
          [70.2, 33.8],
          [57, 33.8],
        ],
        tamNhan: [63.6, 28.6],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 63.6, y1: 23.8, x2: 63.6, y2: 33.4, cao: 2.15, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'tu-server', x: 58.6, y: 25.5, w: 3.4, h: 2.0 },
          { loai: 'tu-server', x: 58.6, y: 29.2, w: 3.4, h: 2.0 },
          { loai: 'ban-lab', x: 65, y: 27, w: 3.8, h: 2.6 },
        ],
      },
      PQTTB: {
        maKhoaPhong: 'PQTTB',
        daGiac: [
          [70.8, 23.4],
          [83.8, 23.4],
          [83.8, 33.8],
          [70.8, 33.8],
        ],
        tamNhan: [77.3, 28.6],
        nhomMau: 'ky-thuat',
        noiThat: [{ loai: 'ban-lab', x: 73, y: 27, w: 7.5, h: 2.4 }],
      },
      PCSKH: {
        maKhoaPhong: 'PCSKH',
        daGiac: [
          [57, 34.6],
          [68.5, 34.6],
          [68.5, 43.2],
          [57, 43.2],
        ],
        tamNhan: [62.8, 39],
        nhomMau: 'tiep-don',
        noiThat: [{ loai: 'quay-le-tan', x: 59, y: 38, w: 7, h: 2.0 }],
      },
      PKHDV: {
        maKhoaPhong: 'PKHDV',
        daGiac: [
          [69.2, 34.6],
          [81, 34.6],
          [76, 43.2],
          [69.2, 43.2],
        ],
        tamNhan: [74.2, 38.8],
        nhomMau: 'hanh-chinh',
      },
      PTTR: {
        maKhoaPhong: 'PTTR',
        daGiac: [
          [57, 44.2],
          [67, 44.2],
          [67, 53.5],
          [57, 53.5],
        ],
        tamNhan: [62, 48.8],
        nhomMau: 'hanh-chinh',
      },
    },
    nhanKhuVucSan: [{ nhan: 'KHU KHÁM VIP', x: 74, y: 48.5 }],
  },

  // === TẦNG 3: Khớp 100% Bảng chỉ dẫn thang máy & tang-3.webp — Phẫu thuật-GMHS (Trái), KSNK (Dưới trái), Dược (Sau giữa), Sản phụ khoa (Phải) ===
  3: {
    thuTu: 3,
    loaiKhoi: 'chuyen-tiep',
    daGiacSan: DA_GIAC_TANG_3,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: [
          [26, 36],
          [35, 44],
          [45, 42],
          [62, 42],
          [71, 44],
          [83, 31],
          [94, 31],
          [78, 53],
          [26, 53],
        ],
      },
      {
        loai: 'san-lat',
        daGiac: [
          [65.4, 5.4],
          [89.5, 5.4],
          [89.5, 11.6],
          [65.4, 11.6],
        ],
      },
    ],
    thongTang: [
      [
        [25.6, 35.5],
        [33.6, 43.2],
        [33.6, 49.5],
        [25.6, 49.5],
      ],
    ],
    hanhLang: [
      [
        [20, 19.5],
        [94, 19.5],
        [94, 23],
        [20, 23],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_KHOI_DE.slice(0, 3),
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_3, 3.1, 'ngoai-kinh'),
      { x1: 24, y1: 19.2, x2: 46, y2: 19.2, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: 60.5, y1: 19.2, x2: 92, y2: 19.2, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: 23, y1: 5.5, x2: 23, y2: 53.5, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
      { x1: 44, y1: 23.2, x2: 44, y2: 40.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
      { x1: 54, y1: 23.2, x2: 54, y2: 40.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Giường hồi tỉnh trung tâm theo tang-3.webp
      { loai: 'giuong-benh', x: 28.5, y: 26, w: 3.4, h: 1.8 },
      { loai: 'giuong-benh', x: 34.5, y: 26, w: 3.4, h: 1.8 },
      // Giàn pergola & cây xanh trên Sân thượng Tầng 3
      { loai: 'gian-hoa', x: 36, y: 47, w: 30, h: 4.5 },
      { loai: 'cay-xanh', x: 39, y: 45, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 52, y: 46, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 64, y: 45, w: 3.6, h: 3.6 },
      { loai: 'cay-xanh', x: 76, y: 45, w: 3.4, h: 3.4 },
    ],
    nhanKhuVucSan: [{ nhan: 'SÂN THƯỢNG', x: 54, y: 49 }],
    vungKhoa: {
      KGM: {
        maKhoaPhong: 'KGM',
        daGiac: [
          [3.6, 5.8],
          [22.6, 5.8],
          [22.6, 40.2],
          [3.6, 40.2],
        ],
        tamNhan: [13.2, 23.5],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          { x1: 13.5, y1: 6.2, x2: 13.5, y2: 39.8, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
          { x1: 4.0, y1: 17.8, x2: 22.4, y2: 17.8, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
          { x1: 4.0, y1: 29.0, x2: 22.4, y2: 29.0, cao: 2.15, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          // 6 phòng mổ áp lực dương kèm bàn mổ & đèn mổ LED tròn (khớp tang-3.webp!)
          { loai: 'ban-mo', x: 6.5, y: 10.5, w: 4.2, h: 3.0 },
          { loai: 'ban-mo', x: 15.8, y: 10.5, w: 4.2, h: 3.0 },
          { loai: 'ban-mo', x: 6.5, y: 21.8, w: 4.2, h: 3.0 },
          { loai: 'ban-mo', x: 15.8, y: 21.8, w: 4.2, h: 3.0 },
          { loai: 'ban-mo', x: 6.5, y: 33.0, w: 4.2, h: 3.0 },
          { loai: 'ban-mo', x: 15.8, y: 33.0, w: 4.2, h: 3.0 },
        ],
      },
      KKS: {
        maKhoaPhong: 'KKS',
        daGiac: [
          [3.6, 40.8],
          [22.6, 40.8],
          [22.6, 53.5],
          [3.6, 53.5],
        ],
        tamNhan: [13.2, 47.2],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 13.5, y1: 41.2, x2: 13.5, y2: 53.2, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-lab', x: 5.5, y: 45.5, w: 6.2, h: 2.4 },
          { loai: 'ban-lab', x: 15.2, y: 45.5, w: 5.8, h: 2.4 },
        ],
      },
      KDU: {
        maKhoaPhong: 'KDU',
        daGiac: [
          [26, 6],
          [59.5, 6],
          [59.5, 18.8],
          [26, 18.8],
        ],
        tamNhan: [42.5, 12.2],
        nhomMau: 'can-lam-sang',
        vachNoiBo: taoDayPhongDoc(26.5, 59, 6.4, 18.5, 4, 2.1),
        noiThat: [
          { loai: 'ban-lab', x: 29, y: 10.5, w: 7, h: 2.4 },
          { loai: 'ban-lab', x: 39, y: 10.5, w: 7, h: 2.4 },
          { loai: 'quay-le-tan', x: 50, y: 10.5, w: 6.5, h: 2.2 },
        ],
      },
      KSN: {
        maKhoaPhong: 'KSN',
        daGiac: [
          [60.8, 12.4],
          [96, 12.4],
          [96, 28.5],
          [84, 28.5],
          [71, 42.2],
          [61.5, 34],
          [60.8, 22],
        ],
        tamNhan: [77.5, 24.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(68, 92, 12.8, 19.2, 3, 2.1),
          ...taoDayPhongDoc(74, 92, 23.2, 28.2, 3, 2.1),
          { x1: 77, y1: 34, x2: 71.5, y2: 28.5, cao: 2.1, day: 0.34, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 71, y: 15, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 79, y: 15, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 87, y: 15, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 73, y: 34.5, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'giuong-benh', x: 69, y: 38.5, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'quay-le-tan', x: 65, y: 25, w: 4.5, h: 2.2 },
        ],
      },
    },
  },

  // === TẦNG 4: Khớp Bảng thang máy & tang-4.webp — Công viên Tâm linh (Trái), Nội tổng hợp (Trái V), Tim mạch & Can thiệp (Phải V) ===
  4: {
    thuTu: 4,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_TANG_4,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: [
          [4, 7],
          [22.5, 7],
          [22.5, 51],
          [4, 51],
        ],
      },
    ],
    thongTang: [
      [
        [24.2, 33.5],
        [33.2, 33.5],
        [33.2, 45.2],
        [24.2, 45.2],
      ],
    ],
    hanhLang: [
      [
        [24, 19.5],
        [92, 19.5],
        [92, 22.8],
        [24, 22.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: [
      { x: 23.6, y: 12, w: 3.4, h: 7.2, huong: 'doc' },
      { x: 61.8, y: 13.5, w: 4.0, h: 6.2, huong: 'doc' },
      { x: 90.2, y: 13.5, w: 3.6, h: 6.2, huong: 'doc' },
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_4, 3.0, 'ngoai-kinh'),
      { x1: 27, y1: 19.3, x2: 46, y2: 19.3, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: 60.5, y1: 19.3, x2: 90, y2: 19.3, cao: 2.25, day: 0.36, loai: 'vach-ngan' },
      { x1: 48.2, y1: 23, x2: 48.2, y2: 41.5, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: 61.6, y1: 23, x2: 61.6, y2: 41.5, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: 54.9, y1: 23, x2: 54.9, y2: 41.5, cao: 2.15, day: 0.32, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Công viên Tâm linh cánh trái Tầng 4 (đúng 6 bồn cây xanh tròn + tiểu cảnh trên tang-4.webp!)
      { loai: 'gian-hoa', x: 7.5, y: 14, w: 11, h: 6 },
      { loai: 'cay-xanh', x: 9, y: 31, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 17, y: 31, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 9, y: 40, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 17, y: 40, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 9, y: 48, w: 3.4, h: 3.4 },
      { loai: 'cay-xanh', x: 17, y: 48, w: 3.4, h: 3.4 },
    ],
    nhanKhuVucSan: [{ nhan: 'CÔNG VIÊN TÂM LINH', x: 13.2, y: 24.5 }],
    vungKhoa: {
      KNT: {
        maKhoaPhong: 'KNT',
        daGiac: [
          [27.4, 6.6],
          [46.2, 6.6],
          [46.2, 19.0],
          [54.5, 23.2],
          [54.5, 41.2],
          [48.2, 41.2],
          [38, 43.2],
          [27.5, 30.6],
          [23.6, 30.6],
          [23.6, 23.2],
          [27.4, 19.0],
        ],
        tamNhan: [38.5, 29.5],
        nhomMau: 'lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(27.8, 45.8, 7, 18.8, 3, 2.1),
          { x1: 31, y1: 34, x2: 36, y2: 29, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
          { x1: 35, y1: 39, x2: 40, y2: 34, cao: 2.05, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'giuong-benh', x: 30, y: 12, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 36.5, y: 12, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 41.8, y: 12, w: 3.4, h: 1.8 },
          { loai: 'giuong-benh', x: 33.5, y: 35, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'giuong-benh', x: 37.5, y: 39.2, w: 3.2, h: 1.7, goc: 45 },
          { loai: 'quay-le-tan', x: 41, y: 25.5, w: 3.6, h: 2.2 },
        ],
      },
      KTM: {
        maKhoaPhong: 'KTM',
        daGiac: [
          [66.2, 13.6],
          [90, 13.6],
          [90, 30.4],
          [81.5, 30.4],
          [71, 43.2],
          [62, 35.5],
          [62, 41.2],
          [55.3, 41.2],
          [55.3, 23.2],
          [66.2, 19.6],
        ],
        tamNhan: [74.5, 26.5],
        nhomMau: 'can-lam-sang',
        vachNoiBo: [
          ...taoDayPhongDoc(68, 89.5, 14, 19.2, 3, 2.1),
          { x1: 77, y1: 34, x2: 71.5, y2: 28.5, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'may-cdha', x: 56.5, y: 27, w: 3.8, h: 2.8 },
          { loai: 'giuong-benh', x: 71, y: 15.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 78, y: 15.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 85, y: 15.8, w: 3.2, h: 1.7 },
          { loai: 'giuong-benh', x: 73.5, y: 35, w: 3.2, h: 1.7, goc: -45 },
          { loai: 'quay-le-tan', x: 64.5, y: 25.5, w: 3.6, h: 2.2 },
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

  // === TẦNG 6: Khớp Bảng thang máy & tang-6.webp — Khoa Liên chuyên khoa Mắt-TMH-RHM (Trái) & Khoa Nhi (Phải) ===
  6: taoTangThapChuVDoiXung(
    6,
    { ma: 'KMH', nhomMau: 'lam-sang' },
    { ma: 'KNH', nhomMau: 'lam-sang' },
  ),

  // === TẦNG 7: Khớp Bảng thang máy & tang-7.webp — Trung tâm Thẩm mỹ DNC - La Ratio (Trái) & Đơn vị Thận nhân tạo (Phải) ===
  7: taoTangThapChuVDoiXung(
    7,
    { ma: 'QTM', nhomMau: 'lam-sang' },
    { ma: 'DNTNT', nhomMau: 'can-lam-sang' },
  ),

  // === TẦNG 8: Khớp Bảng thang máy & tang-8.webp — Khu Huấn luyện đào tạo (Trái) + Chủ tịch HĐT & Họp HĐQT (Trung tâm) + Truyền thông (Phải) ===
  8: {
    thuTu: 8,
    loaiKhoi: 'thap-chu-v',
    daGiacSan: DA_GIAC_THAP_CHU_V,
    hanhLang: [
      [
        [16.5, 19.5],
        [87.5, 19.5],
        [87.5, 23.0],
        [16.5, 23.0],
      ],
      [
        [33.5, 22.8],
        [37.5, 22.8],
        [44.5, 31.5],
        [41.5, 34.5],
      ],
      [
        [66.5, 22.8],
        [70.5, 22.8],
        [62.5, 34.5],
        [59.5, 31.5],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_THAP_CHU_V, 3.0, 'ngoai-kinh'),
      { x1: 16.5, y1: 19.4, x2: 45, y2: 19.4, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
      { x1: 60.5, y1: 19.4, x2: 87.5, y2: 19.4, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
      ...taoDayPhongDoc(17, 45, 9.4, 19.2, 4, 2.1),
      ...taoDayPhongDoc(17, 31, 23.2, 28.6, 2, 2.1),
      { x1: 45.2, y1: 23, x2: 45.2, y2: 40.5, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
      { x1: 58.8, y1: 23, x2: 58.8, y2: 40.5, cao: 2.2, day: 0.36, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Các phòng Huấn luyện đào tạo cánh trái có dãy bàn học đúng bản vẽ tang-8.webp!
      { loai: 'ban-huan-luyen', x: 18.2, y: 11.4, w: 5.4, h: 5.8 },
      { loai: 'ban-huan-luyen', x: 25.2, y: 11.4, w: 5.4, h: 5.8 },
      { loai: 'ban-huan-luyen', x: 32.2, y: 11.4, w: 5.4, h: 5.8 },
      { loai: 'ban-huan-luyen', x: 39.2, y: 11.4, w: 4.8, h: 5.8 },
      { loai: 'ban-huan-luyen', x: 18.2, y: 24.0, w: 5.4, h: 3.8 },
      { loai: 'ban-huan-luyen', x: 32.5, y: 34.5, w: 4.2, h: 3.4, goc: 45 },
    ],
    nhanKhuVucSan: [{ nhan: 'KHU HUẤN LUYỆN ĐÀO TẠO', x: 30, y: 25.5 }],
    vungKhoa: {
      CTY: {
        maKhoaPhong: 'CTY',
        daGiac: [
          [45.6, 23.4],
          [58.4, 23.4],
          [58.4, 31.8],
          [45.6, 31.8],
        ],
        tamNhan: [52, 27.6],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 48.2, y: 26.2, w: 7.5, h: 3.2 }],
      },
      BTLCC: {
        maKhoaPhong: 'BTLCC',
        daGiac: [
          [45.6, 32.2],
          [58.4, 32.2],
          [58.4, 40.4],
          [45.6, 40.4],
        ],
        tamNhan: [52, 36.4],
        nhomMau: 'hanh-chinh',
        noiThat: [{ loai: 'ban-hop', x: 47.4, y: 34.6, w: 9.2, h: 3.6 }],
      },
      PTT: {
        maKhoaPhong: 'PTT',
        daGiac: [
          [60.8, 9.6],
          [87.2, 9.6],
          [87.2, 28.6],
          [78.5, 28.6],
          [66.0, 43.8],
          [59.4, 38.2],
          [59.4, 23.2],
        ],
        tamNhan: [73.5, 24.5],
        nhomMau: 'hanh-chinh',
        vachNoiBo: [
          ...taoDayPhongDoc(66, 87, 9.6, 19.2, 3, 2.1),
          { x1: 74, y1: 34, x2: 69, y2: 29, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          { loai: 'ban-hop', x: 68, y: 12.5, w: 5.8, h: 3.0 },
          { loai: 'ban-hop', x: 77, y: 12.5, w: 5.8, h: 3.0 },
          { loai: 'ban-lab', x: 65, y: 24.5, w: 6.2, h: 2.4 },
        ],
      },
    },
  },

  // === TẦNG 9: Khớp 100% Bảng thang máy & tang-9.webp — Công viên Hải Thượng Lãn Ông (Trái) + Hội trường (Giữa) + Căn tin/Bếp (Phải) ===
  9: {
    thuTu: 9,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_9_NHA,
    sanThuong: [
      {
        loai: 'vuon-cay',
        daGiac: DA_GIAC_TANG_9_VUON_MAI,
      },
      {
        loai: 'san-lat',
        daGiac: [
          [60.2, 29.2],
          [77.5, 29.2],
          [66.2, 43.2],
          [60.2, 37.2],
        ],
      },
    ],
    hanhLang: [
      [
        [45, 19.5],
        [88, 19.5],
        [88, 22.8],
        [45, 22.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: THANG_BO_THAP_V,
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_NHA, 3.3, 'ngoai-kinh'),
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_9_VUON_MAI, 1.15, 'lan-can', [1]),
      { x1: 59.5, y1: 19.4, x2: 59.5, y2: 29, cao: 2.3, day: 0.38, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Công viên Hải Thượng Lãn Ông (Vườn mái cánh trái khớp 100% tang-9.webp!)
      { loai: 'gian-hoa', x: 17, y: 18, w: 24, h: 3.4 },
      { loai: 'cay-xanh', x: 24, y: 14, w: 4.2, h: 4.2 },
      { loai: 'cay-xanh', x: 37, y: 14, w: 4.2, h: 4.2 },
      { loai: 'cay-xanh', x: 22, y: 26, w: 3.8, h: 3.8 },
      { loai: 'cay-xanh', x: 32, y: 31, w: 4.0, h: 4.0 },
      { loai: 'cay-xanh', x: 37, y: 39, w: 3.4, h: 3.4 },
      // Hội trường lớn trung tâm (các dãy ghế + Sân khấu phía Nam khớp tang-9.webp!)
      { loai: 'ghe-hoi-truong', x: 45.6, y: 24.8, w: 12, h: 1.8 },
      { loai: 'ghe-hoi-truong', x: 45.6, y: 28.0, w: 12, h: 1.8 },
      { loai: 'ghe-hoi-truong', x: 45.6, y: 31.2, w: 12, h: 1.8 },
      { loai: 'ghe-hoi-truong', x: 45.6, y: 34.4, w: 12, h: 1.8 },
      { loai: 'san-khau', x: 45.4, y: 38.6, w: 12.4, h: 3.4 },
    ],
    nhanKhuVucSan: [
      { nhan: 'CÔNG VIÊN HẢI THƯỢNG LÃN ÔNG', x: 28.5, y: 23.5 },
      { nhan: 'HỘI TRƯỜNG', x: 51.6, y: 32.5 },
    ],
    vungKhoa: {
      TDD: {
        maKhoaPhong: 'TDD',
        daGiac: [
          [60.2, 10],
          [87.4, 10],
          [87.4, 28.4],
          [60.2, 28.4],
        ],
        tamNhan: [73.8, 19.2],
        nhomMau: 'ky-thuat',
        vachNoiBo: [
          { x1: 79, y1: 10.4, x2: 79, y2: 28, cao: 2.2, day: 0.35, loai: 'vach-ngan' },
          { x1: 60.6, y1: 19.4, x2: 79, y2: 19.4, cao: 2.1, day: 0.32, loai: 'vach-ngan' },
        ],
        noiThat: [
          // Cụm bàn ăn Căn tin / Nhà hàng + Khu Bếp cánh phải (khớp tang-9.webp!)
          { loai: 'ban-can-tin', x: 63.5, y: 12.5, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 70.5, y: 12.5, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 63.5, y: 22.5, w: 3.6, h: 3.6 },
          { loai: 'ban-can-tin', x: 70.5, y: 22.5, w: 3.6, h: 3.6 },
          { loai: 'ban-lab', x: 80.5, y: 12.5, w: 5.5, h: 2.6 },
          { loai: 'quay-le-tan', x: 80.5, y: 22.0, w: 5.5, h: 2.4 },
        ],
      },
    },
  },

  // === TẦNG 10: Khớp Bảng chỉ dẫn thang máy — Khu Kỹ thuật (Trung tâm) & Khu Nhà giặt công nghiệp (Phải) ===
  10: {
    thuTu: 10,
    loaiKhoi: 'vuon-mai',
    daGiacSan: DA_GIAC_TANG_10,
    hanhLang: [
      [
        [45, 19.5],
        [88, 19.5],
        [88, 22.8],
        [45, 22.8],
      ],
    ],
    thangMay: THANG_MAY_CHUAN,
    thangBo: [
      { x: 61.8, y: 10.2, w: 4.0, h: 7.4, huong: 'doc' },
      { x: 87.6, y: 10.2, w: 3.4, h: 7.4, huong: 'doc' },
    ],
    tuongChinh: [
      ...taoTuongBaoTuDaGiac(DA_GIAC_TANG_10, 3.2, 'ngoai-dac'),
      { x1: 66.5, y1: 9.4, x2: 66.5, y2: 28.6, cao: 2.3, day: 0.4, loai: 'vach-ngan' },
    ],
    chiTietCongCong: [
      // Khu Kỹ thuật mái (trung tâm - trái): cụm tủ AHU, bơm & tủ kỹ thuật
      { loai: 'tu-server', x: 45.5, y: 23.4, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 51.5, y: 23.4, w: 4.2, h: 2.8 },
      { loai: 'tu-server', x: 57.5, y: 23.4, w: 4.2, h: 2.8 },
      // Khu Nhà giặt công nghiệp (cánh phải): dãy máy giặt/sấy công nghiệp + bàn xếp đồ vải
      { loai: 'may-giat-cn', x: 69.0, y: 12.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 74.0, y: 12.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 79.0, y: 12.2, w: 3.4, h: 2.8 },
      { loai: 'may-giat-cn', x: 84.0, y: 12.2, w: 3.4, h: 2.8 },
      { loai: 'ban-lab', x: 70.0, y: 23.8, w: 14.5, h: 2.6 },
    ],
    nhanKhuVucSan: [
      { nhan: 'KHU KỸ THUẬT', x: 53.5, y: 26.8 },
      { nhan: 'KHU NHÀ GIẶT', x: 77.5, y: 19.8 },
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
