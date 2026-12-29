import type { MayTinhListItem } from '@qltsbv/types';
import {
  layBanVePhongCad3D,
  type BanVePhongCad3D,
} from '@/components/so-do/ban-ve-phong-cad-3d';
import {
  suyRaHuongManHinh,
  type BoTriPhongDaLuu,
} from '@/components/so-do/luu-bo-tri-phong';
import { boGhiChuNgoac } from '@/lib/format';

export type KhuVucTang =
  | 'canh-trai'
  | 'canh-phai'
  | 'mat-tien'
  | 'khu-sau'
  | 'trung-tam';

export type NhomMauKhuVuc = 'lam-sang' | 'can-lam-sang' | 'tiep-don' | 'hanh-chinh' | 'ky-thuat';

/** Hình dáng kiến trúc thực tế theo bản vẽ CAD Bệnh viện ĐH Nam Cần Thơ */
export type HinhDangTangCad = 'khoi-de' | 'thap-chu-v';

export interface ViTriKhoaTrenSan3D {
  /** Tọa độ phần trăm trên mặt sàn CAD chuẩn (0..100) khớp đúng ảnh /ban-ve-tang/tang-X.webp */
  x: number;
  y: number;
  w: number;
  h: number;
  khuVuc: KhuVucTang;
  /** Vị trí định hướng chi tiết kèm hệ trục lưới CAD (Trục 1..16, A..G) */
  nhanViTri: string;
  trucCad: string;
  nhomMau: NhomMauKhuVuc;
  chieuCaoKhoi: number;
}

export type KieuPhong3D =
  | 'quay-giao-dich'
  | 'lanh-dao'
  | 'ky-thuat-server'
  | 'buong-kham'
  | 'hanh-chinh';

export interface BanMayTinh3D {
  may: MayTinhListItem;
  /** Tọa độ tâm bàn thực tế theo mét trên mặt bằng CAD phòng (0..rw, 0..rd) */
  x: number;
  y: number;
  /** Kích thước bàn theo mét thực tế */
  w: number;
  d: number;
  /** Hướng quay thực của bàn & màn hình máy tính (độ quanh trục Z) khớp bản vẽ CAD */
  huongQuay: number;
  /** Có hiển thị mũi tên hướng đặt màn hình rõ ràng trên sơ đồ hay không */
  daThietLapHuong: boolean;
  /** Nguồn vị trí đã lưu (từ bản vẽ CAD gốc hay người quản lý vừa đặt/chỉnh) */
  nguonViTri: 'cad' | 'luu-thu-cong';
  /** Mã cổng mạng LAN chuẩn CAD (VD: T5.SW02.02, T3.SW02.11) */
  congLanCad: string;
  /** Mô tả góc vị trí dễ hiểu bằng tiếng Việt theo bản vẽ CAD */
  moTaGoc: string;
  /** Nhãn gọn gắn trên pin 3D */
  nhanNgan: string;
  /** Tên hiển thị ưu tiên theo mặt bằng thực tế (nếu cần ghi đè nhẹ trước khi đồng bộ DB) */
  tenHienThi?: string;
  /** Kiểu đồ nội thất tượng trưng */
  kieuBan: 'quay' | 'lanh-dao' | 'rack' | 'ban-may';
}

export const NHAN_KHU_VUC: Record<KhuVucTang, string> = {
  'canh-trai': 'Cánh trái',
  'canh-phai': 'Cánh phải',
  'mat-tien': 'Mặt tiền · Sảnh chính',
  'khu-sau': 'Khu sau · Dãy hành chính',
  'trung-tam': 'Khu trung tâm · Sảnh thang máy',
};

export interface MoTaTang3D {
  tenTangChuan: string;
  nhanNgan: string;
  nhanCallout: string;
  moTaKhu: string;
  nhomChinh: NhomMauKhuVuc;
  hinhDang: HinhDangTangCad;
  /** Các không gian kiến trúc/cảnh quan có trên Bảng chỉ dẫn thang máy nhưng không quản lý máy tính riêng */
  khongGianThem: Array<{ ten: string; trucCad: string; moTaViTri?: string }>;
  /** Đường dẫn ảnh mặt bằng CAD thật đã cắt gọn (null nếu tầng hầm/tầng 10 chưa có bản vẽ) */
  banVeCadUrl: string | null;
}

/** Thứ tự quy ước cho các khối nhà phụ nằm ngoài tòa nhà chính (trong khuôn viên gần cổng) */
export const THU_TU_KHU_NGOAI = -1;

/** Các đơn vị đặt tại khối nhà riêng bên ngoài tòa nhà chính (hiển thị thành khối độc lập trong khuôn viên 3D) */
export const MA_KHOA_NGOAI_TOA_NHA: ReadonlySet<string> = new Set(['TTTC']);

/**
 * Ánh xạ chuẩn hóa tầng hiển thị (Frontend-only) theo đúng thực tế vận hành
 * của Bệnh viện Đại học Nam Cần Thơ (Khu ngoài trời + 11 mặt sàn Hầm B -> Tầng 10).
 */
export const TANG_CHUAN_THEO_MA_KHOA: Record<string, number> = {
  // Khu nhà ngoài trời gần cổng (góc Tây-Nam khuôn viên) — Trung tâm Tiêm chủng
  TTTC: THU_TU_KHU_NGOAI,
  // Tầng Hầm (B)
  BQTTN: 0,
  // Tầng 1
  KCC: 1,
  KKB: 1,
  CDHA: 1,
  KNS: 1,
  QPT: 1,
  QHD: 1,
  QDK: 1,
  QTN: 1,
  QTHU: 1,
  // Tầng 2
  KXN: 2,
  KK2: 2,
  KK3: 2,
  KRH: 2,
  PHCQT: 2,
  PQLCL: 2,
  PDD: 2,
  PCNTT: 2,
  PKHTH: 2,
  PTCKT: 2,
  PBGD: 2,
  PQTTB: 2,
  PCSKH: 2,
  PKHDV: 2,
  PTTR: 2,
  PTT: 2,
  // Tầng 3 (khớp Bảng thang máy + tang-3.webp: Phẫu thuật - GMHS, Kiểm soát nhiễm khuẩn, Dược, Sản)
  KGM: 3,
  KKS: 3,
  KDU: 3,
  KSN: 3,
  // Tầng 4 (khớp Bảng thang máy + tang-4.webp)
  KTM: 4,
  KNT: 4,
  // Tầng 5 (khớp Bảng thang máy)
  KUB: 5,
  KNK: 5,
  // Tầng 6 (khớp Bảng thang máy)
  KMH: 6,
  KNH: 6,
  // Tầng 7 (khớp Bảng thang máy)
  QTM: 7,
  DNTNT: 7,
  // Tầng 8 (YHCT & PHCN cánh trái + Chủ tịch HĐT & Ban Trợ lý HĐQT)
  KPH: 8,
  CTY: 8,
  BTLCC: 8,
  // Tầng 9 (khớp Bảng thang máy + tang-9.webp: Hội trường, Căn tin/Bếp, CV Hải Thượng Lãn Ông)
  TDD: 9,
};

/** Đơn vị chưa bố trí khối riêng trên sơ đồ 3D (hiện tất cả 43 đơn vị đã bố trí đầy đủ trên mô hình 3D) */
export const MA_KHOA_AN_TREN_MO_HINH: ReadonlySet<string> = new Set();

/** Trả về thứ tự tầng chuẩn hóa (-1 khu ngoài trời, 0..10 tầng tòa nhà chính) */
export function layThuTuTangChuan(maKhoaPhong: string, thuTuMacDinh?: number | null): number {
  if (maKhoaPhong in TANG_CHUAN_THEO_MA_KHOA) {
    return TANG_CHUAN_THEO_MA_KHOA[maKhoaPhong];
  }
  return typeof thuTuMacDinh === 'number' ? thuTuMacDinh : 1;
}

/** Trả về tên tầng/khu chuẩn hóa theo thực tế bệnh viện (dùng chung cho toàn Frontend) */
export function layTenTangChuan(
  maKhoaPhong: string,
  tenTangMacDinh?: string | null,
): string | null {
  if (maKhoaPhong in TANG_CHUAN_THEO_MA_KHOA) {
    const thuTu = TANG_CHUAN_THEO_MA_KHOA[maKhoaPhong];
    return (
      MO_TA_TANG_3D[thuTu]?.tenTangChuan ??
      (thuTu === THU_TU_KHU_NGOAI
        ? 'Khu ngoài trời'
        : thuTu === 0
          ? 'Tầng hầm'
          : `Tầng ${thuTu}`)
    );
  }
  return tenTangMacDinh ?? null;
}

export const MO_TA_TANG_3D: Record<number, MoTaTang3D> = {
  [THU_TU_KHU_NGOAI]: {
    tenTangChuan: 'Khu ngoài trời',
    nhanNgan: 'Ngoài trời',
    nhanCallout: 'Trung tâm Tiêm chủng',
    moTaKhu: 'Khu nhà độc lập góc Tây-Nam gần cổng · Trung tâm Tiêm chủng',
    nhomChinh: 'lam-sang',
    hinhDang: 'khoi-de',
    khongGianThem: [],
    banVeCadUrl: null,
  },
  0: {
    tenTangChuan: 'Tầng hầm',
    nhanNgan: 'Hầm',
    nhanCallout: 'Quản trị tòa nhà, Bãi xe, Kỹ thuật',
    moTaKhu: 'Tầng hầm · Bãi để xe máy, Ban Quản trị tòa nhà & Cụm Kỹ thuật - Máy phát điện',
    nhomChinh: 'ky-thuat',
    hinhDang: 'khoi-de',
    khongGianThem: [
      { ten: 'Bãi giữ xe & lối xuống hầm', trucCad: 'Trục 5–15 | D–I', moTaViTri: 'Khu bãi xe tầng hầm' },
      { ten: 'Phòng điều hòa trung tâm (Chiller) & Máy phát điện', trucCad: 'Trục 9–15 | E–D', moTaViTri: 'Cụm kỹ thuật cơ điện' },
      { ten: 'Phòng Tập kết chất thải', trucCad: 'Trục 15–16 | E–D', moTaViTri: 'Khu tập kết chất thải' },
      { ten: 'Phòng Xử lý nước thải', trucCad: 'Trục 5–6 & 14–15 | H–I', moTaViTri: 'Khu kỹ thuật phía Bắc' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-0.webp',
  },
  1: {
    tenTangChuan: 'Tầng 1',
    nhanNgan: 'T1',
    nhanCallout: 'Tiếp nhận, Kiosk, Khám 1, Cấp cứu, Chẩn đoán hình ảnh',
    moTaKhu: 'Tầng 1 · Sảnh chính & Kiosk bốc số, Tiếp nhận bệnh, Nhà thuốc, Khu Khám 1, Cấp cứu - Hồi sức tích cực, Chẩn đoán hình ảnh & Thăm dò chức năng',
    nhomChinh: 'tiep-don',
    hinhDang: 'khoi-de',
    khongGianThem: [
      { ten: 'Phòng tủ mạng trung tâm (MDF) & Đào tạo', trucCad: 'Trục 11–12 | G–F', moTaViTri: 'Khu kỹ thuật & Đào tạo' },
      { ten: 'Khu Phụ trợ', trucCad: 'Trục 13–15 | G–F', moTaViTri: 'Khu phụ trợ Đông-Bắc' },
      { ten: 'Quầy BHYT', trucCad: 'Trục 9–10 | A–B', moTaViTri: 'Sảnh chính' },
      { ten: 'Quầy tiện ích', trucCad: 'Trục 10.5–11.2 | D–C', moTaViTri: 'Sảnh chính' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-1.webp',
  },
  2: {
    tenTangChuan: 'Tầng 2',
    nhanNgan: 'T2',
    nhanCallout: 'Khám 2–3, Nha khoa, Xét nghiệm, Hành chính, Ban Giám đốc',
    moTaKhu: 'Tầng 2 · Khu Khám 2–3, Nha khoa, Xét nghiệm, Khu Khám VIP, Khối Hành chính & Ban Giám đốc',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'khoi-de',
    khongGianThem: [
      { ten: 'Phòng Huấn luyện', trucCad: 'Trục 7–8.3 | G–F', moTaViTri: 'Dải Bắc' },
      { ten: 'Phòng Trực lãnh đạo', trucCad: 'Trục 9.5–10 | G–F', moTaViTri: 'Dải Bắc giữa Phòng Điều dưỡng & Chăm sóc khách hàng' },
      { ten: 'Kho Hồ sơ bệnh án', trucCad: 'Trục 13.5–14 | F–E', moTaViTri: 'Dải Hành chính Đông' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-2.webp',
  },
  3: {
    tenTangChuan: 'Tầng 3',
    nhanNgan: 'T3',
    nhanCallout: 'Phẫu thuật, Kiểm soát nhiễm khuẩn, Sản, Dược',
    moTaKhu: 'Tầng 3 · Khoa Phẫu thuật - Gây mê hồi sức, Khoa Kiểm soát nhiễm khuẩn, Khoa Sản phụ khoa & Khoa Dược',
    nhomChinh: 'lam-sang',
    hinhDang: 'khoi-de',
    khongGianThem: [
      { ten: 'Phòng Hội chẩn & Thân nhân chờ', trucCad: 'Trục 5–7 | A & Trục 10–11 | G–F', moTaViTri: 'Không gian hỗ trợ phẫu thuật' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-3.webp',
  },
  4: {
    tenTangChuan: 'Tầng 4',
    nhanNgan: 'T4',
    nhanCallout: 'Tim mạch, Nội tổng quát, Công viên Tâm linh',
    moTaKhu: 'Tầng 4 · Khoa Tim mạch & Can thiệp tim mạch, Khoa Nội tổng quát & Công viên Tâm linh',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [{ ten: 'Công viên Tâm linh', trucCad: 'Trục 1–4 | A–G (Sân thượng)', moTaViTri: 'Khu sân thượng' }],
    banVeCadUrl: '/ban-ve-tang/tang-4.webp',
  },
  5: {
    tenTangChuan: 'Tầng 5',
    nhanNgan: 'T5',
    nhanCallout: 'Ung bướu, Ngoại tổng hợp',
    moTaKhu: 'Tầng 5 · Cánh trái Khoa Ung bướu · Cánh phải Khoa Ngoại tổng hợp',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-5.webp',
  },
  6: {
    tenTangChuan: 'Tầng 6',
    nhanNgan: 'T6',
    nhanCallout: 'Liên chuyên khoa, Khoa Nhi',
    moTaKhu: 'Tầng 6 · Cánh trái Khoa Liên chuyên khoa (Mắt - Tai mũi họng - Răng hàm mặt) · Cánh phải Khoa Nhi',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-6.webp',
  },
  7: {
    tenTangChuan: 'Tầng 7',
    nhanNgan: 'T7',
    nhanCallout: 'Thẩm mỹ La Ratio, Thận nhân tạo',
    moTaKhu: 'Tầng 7 · Cánh trái Trung tâm Thẩm mỹ DNC - La Ratio · Cánh phải Đơn nguyên Thận nhân tạo',
    nhomChinh: 'can-lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-7.webp',
  },
  8: {
    tenTangChuan: 'Tầng 8',
    nhanNgan: 'T8',
    nhanCallout: 'Y học cổ truyền, Chủ tịch Hội đồng trường, Ban Trợ lý',
    moTaKhu: 'Tầng 8 · Khoa Y học cổ truyền - Phục hồi chức năng, Phòng Chủ tịch Hội đồng trường & Ban Trợ lý cấp cao',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'thap-chu-v',
    khongGianThem: [
      { ten: 'Phòng Truyền thống', trucCad: 'Trục 9–11 | E–C (Khối Trung tâm)', moTaViTri: 'Không gian trưng bày truyền thống' },
      { ten: 'Khu Đào tạo & Họp', trucCad: 'Trục 5–7 | F–E (Dải Bắc Cánh Tây)', moTaViTri: 'Phòng đào tạo & họp' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-8.webp',
  },
  9: {
    tenTangChuan: 'Tầng 9',
    nhanNgan: 'T9',
    nhanCallout: 'Hội trường, Căn tin, Công viên Hải Thượng Lãn Ông',
    moTaKhu: 'Tầng 9 · Hội trường trung tâm, Căn tin - Bếp & Công viên Hải Thượng Lãn Ông',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'thap-chu-v',
    khongGianThem: [
      { ten: 'Hội trường', trucCad: 'Trục 9–11 | C–E', moTaViTri: 'Khu trung tâm' },
      { ten: 'Công viên Hải Thượng Lãn Ông', trucCad: 'Trục 4–9 | C–F (Vườn mái)', moTaViTri: 'Khu vườn mái' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-9.webp',
  },
  10: {
    tenTangChuan: 'Tầng 10',
    nhanNgan: 'T10',
    nhanCallout: 'Nhà giặt, Kỹ thuật thang máy, Sân thượng',
    moTaKhu: 'Tầng 10 · Phòng Kỹ thuật thang máy, Khu Nhà giặt công nghiệp, Phòng Quản lý & Sân thượng',
    nhomChinh: 'ky-thuat',
    hinhDang: 'thap-chu-v',
    khongGianThem: [
      { ten: 'Phòng Kỹ thuật thang máy', trucCad: 'Trục 9–11 | E–F', moTaViTri: 'Khu trung tâm' },
      { ten: 'Khu Nhà giặt & Phòng Quản lý', trucCad: 'Trục 12–16 | E–F', moTaViTri: 'Cánh phải' },
      { ten: 'Sân thượng & Mái Hội trường', trucCad: 'Trục 9–15 | C–E', moTaViTri: 'Khu sân thượng' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-10.webp',
  },
};

/**
 * Tọa độ thật của 43 đơn vị trên 10 tầng được ánh xạ trực tiếp từ bản vẽ CAD
 * `HETHONGMANGLAN-BVNCT-HC.pdf` & `BV AP WIFI VNPT 260622 FULL-output capnhat 13092024.pdf`
 * (Lưới trục ngang 1..16, trục dọc I..A).
 */
const QUY_HOACH_SAN_THEO_MA: Record<string, ViTriKhoaTrenSan3D> = {
  // === TẦNG HẦM (0) ===
  BQTTN: {
    x: 40,
    y: 58,
    w: 11,
    h: 18,
    khuVuc: 'trung-tam',
    nhanViTri: 'Ban Quản trị tòa nhà (bên trái Phòng điều hòa trung tâm), hệ thống camera và quản lý tòa nhà (BMS)',
    trucCad: 'Trục 8–9 | E–D',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 30,
  },

  // === TẦNG 1 (khớp 100% DWG chi tiết) ===
  KCC: {
    x: 1,
    y: 10,
    w: 16,
    h: 62,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh trái · Phòng Hồi sức tích cực (10 giường), Phòng Cấp cứu (15 giường), Sơ cứu & dãy Phòng Cách ly - Bác sĩ - Trưởng khoa',
    trucCad: 'Trục 1–4 | G–C',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KKB: {
    x: 1,
    y: 74,
    w: 19,
    h: 20,
    khuVuc: 'canh-trai',
    nhanViTri: 'Góc trước Cánh Trái | Khu Khám 1 (P. Khám 1–8 & P. Tiếp nhận ngoại trú)',
    trucCad: 'Trục 1–5 | B–A',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 28,
  },
  CDHA: {
    x: 22,
    y: 10,
    w: 36,
    h: 28,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Bắc giữa & Khu Siêu âm Đông · Khoa Chẩn đoán hình ảnh (MRI, Đọc phim, CT, X-Quang 1–3, Siêu âm 1, 2, 5 & Hành chính)',
    trucCad: 'Trục 5–13 | G–D',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  QPT: {
    x: 34,
    y: 48,
    w: 21,
    h: 32,
    khuVuc: 'trung-tam',
    nhanViTri: 'Giữa sảnh trước | Nhà thuốc, Kho thuốc, P. Tư vấn Dược & P. Pha chế',
    trucCad: 'Trục 7–9.5 | D–B',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 26,
  },
  KNS: {
    x: 73,
    y: 12,
    w: 20,
    h: 35,
    khuVuc: 'khu-sau',
    nhanViTri: 'Khu Đông | Khoa TDCN & Nội soi (P. Nội soi, Hồi tỉnh, P. 43–46, Điện tim, Điện não & Điện cơ)',
    trucCad: 'Trục 12–14.8 | G–D',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  QHD: {
    x: 61,
    y: 63,
    w: 5,
    h: 6,
    khuVuc: 'mat-tien',
    nhanViTri: 'Giữa Sảnh chính | Quầy Hướng dẫn đón tiếp',
    trucCad: 'Trục 10.5–11.1 | C',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 22,
  },
  QDK: {
    x: 65,
    y: 49,
    w: 6,
    h: 6,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền | Quầy Đăng ký khám bệnh (1–4)',
    trucCad: 'Trục 11.1–11.8 | D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  QTN: {
    x: 71,
    y: 49,
    w: 6,
    h: 6,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền · Quầy Tiếp nhận mở rộng',
    trucCad: 'Trục 11.8–12.4 | D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  QTHU: {
    x: 77,
    y: 49,
    w: 6,
    h: 6,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền | Quầy Thu ngân BHYT (sát vách kính Đông Sảnh chính)',
    trucCad: 'Trục 12.4–13.1 | D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  TTTC: {
    x: 6,
    y: 70,
    w: 20,
    h: 20,
    khuVuc: 'canh-trai',
    nhanViTri: 'Khu nhà riêng bên ngoài gần cổng (góc Tây-Nam) | Trung tâm Tiêm chủng',
    trucCad: 'Khu ngoài trời | Gần cổng',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 26,
  },

  // === TẦNG 2 (15 đơn vị + Khu Khám VIP — khớp 100% DWG chi tiết & lớp TEN DIEU CHINH) ===
  KXN: {
    x: 1,
    y: 10,
    w: 33,
    h: 32,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh sau trái · Khoa Xét nghiệm (Phòng xét nghiệm tự động, Sinh hóa - Huyết học, Vi sinh, Giải phẫu bệnh & Lấy mẫu)',
    trucCad: 'Trục 1–7 | G–E',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KK2: {
    x: 34,
    y: 57,
    w: 21,
    h: 33,
    khuVuc: 'mat-tien',
    nhanViTri: 'Khu giữa trước | Khu Khám 2 (P. 9–12, P. Sinh hiệu & P. 12A–15, P. Niệu đồ & P. 16–18, Khu Khám VIP)',
    trucCad: 'Trục 7.5–9.5 | C–A',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KRH: {
    x: 24,
    y: 36,
    w: 31,
    h: 19,
    khuVuc: 'trung-tam',
    nhanViTri: 'Khu giữa trái · Trung tâm Nha khoa (Xưởng răng giả, X-Quang, Vô trùng, Phòng nha, 2 Phòng tiểu phẫu & dãy Phòng Răng hàm mặt 1–2, VIP, Tư vấn)',
    trucCad: 'Trục 5.5–9.5 | E–C',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 28,
  },
  KK3: {
    x: 1,
    y: 52,
    w: 19,
    h: 38,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh trước Trái | Khu Khám 3 (P. Sinh hiệu, P. 19–28, Phòng Sản, P. 30–36 gần Xét nghiệm)',
    trucCad: 'Trục 1–5 | D–A',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  PKHDV: {
    x: 65,
    y: 10,
    w: 3,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (cạnh Phòng Quản lý chất lượng) · Khu Phát triển dịch vụ (CSKH và PTDV)',
    trucCad: 'Trục 11–11.4 | G–F',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 26,
  },
  PTTR: {
    x: 71,
    y: 10,
    w: 3,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (giữa Quản lý chất lượng & Tổ chức - Hành chính) · Ban Thanh tra - Kiểm tra',
    trucCad: 'Trục 11.7–12 | G–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PQLCL: {
    x: 68,
    y: 10,
    w: 3,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (giữa Phát triển dịch vụ & Thanh tra) · Phòng Quản lý chất lượng',
    trucCad: 'Trục 11.4–11.7 | G–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PCSKH: {
    x: 58,
    y: 10,
    w: 3,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (kế Trực lãnh đạo & cạnh QLCL) · Phòng CSKH và PTDV',
    trucCad: 'Trục 10–11.4 | G–F',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 26,
  },
  PHCQT: {
    x: 74,
    y: 10,
    w: 5,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Hành chính Bệnh viện (sát Thanh tra) · Phòng Tổ chức - Hành chính',
    trucCad: 'Trục 12–12.7 | G–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 28,
  },
  PQTTB: {
    x: 76,
    y: 20,
    w: 10,
    h: 6,
    khuVuc: 'khu-sau',
    nhanViTri: 'Hành chính Đông (nửa Bắc gần Thang 2, trên Kế toán) · Phòng Quản trị thiết bị - Vật tư y tế',
    trucCad: 'Trục 12.2–13.5 | F–E',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 26,
  },
  PTCKT: {
    x: 76,
    y: 26,
    w: 10,
    h: 6,
    khuVuc: 'khu-sau',
    nhanViTri: 'Hành chính Đông (nửa Nam mặt hành lang chính + Phòng Thủ quỹ) · Phòng Tài chính - Kế toán',
    trucCad: 'Trục 12.2–13.5 | F–E',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 28,
  },
  PDD: {
    x: 52,
    y: 10,
    w: 3,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (bên trái Phòng Trực lãnh đạo) · Phòng Điều dưỡng',
    trucCad: 'Trục 9–9.5 | G–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PTT: {
    x: 58,
    y: 36,
    w: 4,
    h: 12,
    khuVuc: 'trung-tam',
    nhanViTri: 'Nam Sảnh thang (sát bên trái Phòng CNTT & Phòng máy chủ) · Phòng Truyền thông',
    trucCad: 'Trục 9.7–10.5 | E–D',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 28,
  },
  PKHTH: {
    x: 70,
    y: 36,
    w: 4,
    h: 12,
    khuVuc: 'canh-phai',
    nhanViTri: 'Kế Quầy tiếp đón (nhìn ra từ Phòng máy chủ, cạnh Ban Giám đốc) · Phòng Kế hoạch tổng hợp',
    trucCad: 'Trục 11.5–12 | E–D',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PCNTT: {
    x: 62,
    y: 36,
    w: 4,
    h: 20,
    khuVuc: 'trung-tam',
    nhanViTri: 'Khu trung tâm Tầng 2 · Phòng máy chủ sau vách kính & Phòng CNTT gộp thông suốt',
    trucCad: 'Trục 10.5–11.1 | E–C',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 32,
  },
  PBGD: {
    x: 74,
    y: 36,
    w: 19,
    h: 12,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh phải mặt Nam hành lang E (kế Phòng Kế hoạch tổng hợp) · Ban Giám đốc (Phòng Họp, Giám đốc & Phó Giám đốc)',
    trucCad: 'Trục 12–14.8 | E–D',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },

  // === TẦNG 3 (khớp 100% DWG: 9 Phòng mổ + Khoa Dược Trục 7–10.3 + Khoa Sản né Thang 2) ===
  KGM: {
    x: 1,
    y: 10,
    w: 57,
    h: 64,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh trái & Giữa · Khoa Phẫu thuật - Gây mê hồi sức (9 Phòng mổ, Chuẩn bị mổ, Hồi tỉnh & Hành chính)',
    trucCad: 'Trục 1–10 | G–B',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KKS: {
    x: 1,
    y: 86,
    w: 19,
    h: 13,
    khuVuc: 'canh-trai',
    nhanViTri: 'Góc Tây-Nam Tầng 3 | Khoa Kiểm soát nhiễm khuẩn (Tiếp liệu thanh trùng: Rửa, Đóng gói, Kho tiệt trùng)',
    trucCad: 'Trục 1–4 | B–A',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 30,
  },
  KDU: {
    x: 31,
    y: 10,
    w: 28,
    h: 8,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải sau Bắc · Khoa Dược (Kho chẵn, Kho lẻ, Hành chính & Cấp phát thuốc)',
    trucCad: 'Trục 7–10.3 | G–F',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  KSN: {
    x: 58,
    y: 20,
    w: 38,
    h: 42,
    khuVuc: 'canh-phai',
    nhanViTri: 'Trung tâm phải & Cánh phải · Khoa Sản phụ khoa (Tắm bé, Chờ sinh 1–2/VIP, Phòng sinh 1–3, Sơ sinh, Hậu sản)',
    trucCad: 'Trục 10–15 | F–C',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 4 (2 đơn vị + Công viên Tâm linh — khớp 100% t4-timmach-noi.png & Bảng thang máy: Tim mạch & DSA Cánh Trái, Nội tổng quát Cánh Phải) ===
  KTM: {
    x: 22,
    y: 14,
    w: 35,
    h: 48,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái & Khối Bắc DSA | Khoa Tim mạch & Can thiệp tim mạch (Phòng Chụp DSA)',
    trucCad: 'Trục 5–11 | C–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KNT: {
    x: 58,
    y: 22,
    w: 36,
    h: 40,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải | Khoa Nội tổng quát',
    trucCad: 'Trục 10–15 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 5 (2 đơn vị — Khối Tháp Chữ V tang-5.webp: Ung bướu & Ngoại tổng hợp) ===
  KUB: {
    x: 11,
    y: 19,
    w: 35,
    h: 46,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái & Cánh chéo 45° Trái | Khoa Ung bướu',
    trucCad: 'Trục 4–10 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KNK: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải | Khoa Ngoại tổng hợp',
    trucCad: 'Trục 10–16 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 6 (2 đơn vị — Khối Tháp Chữ V tang-6.webp: Liên chuyên khoa & Khoa Nhi) ===
  KMH: {
    x: 11,
    y: 19,
    w: 35,
    h: 46,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh trái & Cánh chéo 45° trái · Khoa Liên chuyên khoa (Mắt - Tai mũi họng - Răng hàm mặt)',
    trucCad: 'Trục 4–10 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KNH: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải | Khoa Nhi',
    trucCad: 'Trục 10–16 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KPH: {
    x: 65,
    y: 36,
    w: 18,
    h: 40,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải Tầng 8 (Đuôi cánh chéo Đông) | Khoa Y học cổ truyền & Phục hồi chức năng',
    trucCad: 'Trục 11–14 | E–C',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 7 (2 đơn vị — Khối Tháp Chữ V tang-7.webp: Thẩm mỹ DNC - La Ratio & Thận nhân tạo) ===
  QTM: {
    x: 11,
    y: 19,
    w: 35,
    h: 46,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái & Cánh chéo 45° Trái | Trung tâm Thẩm mỹ DNC - La Ratio',
    trucCad: 'Trục 4–10 | C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  DNTNT: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh phải & Cánh chéo 45° phải · Đơn nguyên Thận nhân tạo',
    trucCad: 'Trục 10–16 | C–F',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 8 (4 đơn vị + P. Kho lưu trữ HSBA — khớp 100% DWG & quyết định phân bố) ===
  CTY: {
    x: 20,
    y: 36,
    w: 7,
    h: 12,
    khuVuc: 'canh-trai',
    nhanViTri: 'Góc Tây Tầng 8 · Phòng Chủ tịch Hội đồng quản trị / Hội đồng trường',
    trucCad: 'Trục 5–6 | E–D',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },
  BTLCC: {
    x: 40,
    y: 20,
    w: 11,
    h: 12,
    khuVuc: 'khu-sau',
    nhanViTri: 'Cánh Tây Bắc Tầng 8 (Trục 8–9 | sát thang máy) | Ban Trợ lý cấp cao & Phòng Họp HĐQT',
    trucCad: 'Trục 8–9 | F–E',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },

  // === TẦNG 9 (Căn tin - Bếp/Dinh dưỡng + Hội trường + Công viên Hải Thượng Lãn Ông — tang-9.webp) ===
  TDD: {
    x: 60,
    y: 19,
    w: 28,
    h: 34,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải Tầng 9 | Căn tin, Nhà hàng VIP & Khu Bếp (Tổ Dinh dưỡng)',
    trucCad: 'Trục 11–15 | D–F',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 32,
  },
};

/**
 * Trả về vị trí 3D của 1 khoa/phòng trên sàn tầng khớp hệ lưới CAD.
 * Nếu là khoa mới thêm chưa có trong bản đồ định sẵn, tự động bố trí gọn theo lưới sàn.
 */
export function layViTriKhoaTrenSan3D(
  maKhoaPhong: string,
  indexTrongTang: number,
  tongSoKhoaTrongTang: number,
): ViTriKhoaTrenSan3D {
  const preset = QUY_HOACH_SAN_THEO_MA[maKhoaPhong];
  if (preset) return preset;

  const cols = tongSoKhoaTrongTang <= 2 ? tongSoKhoaTrongTang : tongSoKhoaTrongTang <= 6 ? 3 : 4;
  const rows = Math.max(1, Math.ceil(tongSoKhoaTrongTang / cols));
  const col = indexTrongTang % cols;
  const row = Math.floor(indexTrongTang / cols);
  const gapX = 3;
  const gapY = 4;
  const usableW = 86 - gapX * (cols - 1);
  const usableH = 66 - gapY * (rows - 1);
  const w = Math.floor(usableW / cols);
  const h = Math.floor(usableH / rows);
  const x = 7 + col * (w + gapX);
  const y = 20 + row * (h + gapY);
  const khuVuc: KhuVucTang =
    col === 0 ? 'canh-trai' : col === cols - 1 ? 'canh-phai' : row === rows - 1 ? 'mat-tien' : 'trung-tam';

  return {
    x,
    y,
    w,
    h,
    khuVuc,
    nhanViTri: NHAN_KHU_VUC[khuVuc],
    trucCad: 'Lưới trục 1–16',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 28,
  };
}

export function rutGonTenKhoa(tenKhoa: string): string {
  const mapped = tenKhoa
    .replace(/^Công ty TNHH MTV Bệnh viện Đại học Nam Cần Thơ$/i, 'Chủ tịch Hội đồng trường')
    .replace(/^Ban Trợ lý cấp cao$/i, 'Ban Trợ lý & Phòng họp')
    .replace(/^Tổ Dinh dưỡng$/i, 'Căn tin – Tổ Dinh dưỡng')
    .replace(/^Khoa Cấp cứu - Hồi sức tích cực, chống độc$/i, 'Cấp cứu – Hồi sức tích cực')
    .replace(/^Khoa Chẩn đoán hình ảnh$/i, 'Chẩn đoán hình ảnh')
    .replace(/^Khoa Thăm dò chức năng và Nội soi$/i, 'Thăm dò chức năng & Nội soi')
    .replace(/^Khoa Khám bệnh$/i, 'Khoa Khám bệnh')
    .replace(/^Quầy Phát thuốc$/i, 'Nhà thuốc')
    .replace(/^Khoa Nội tổng quát$/i, 'Khoa Nội tổng quát')
    .replace(/^Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ$/i, 'Khoa Ngoại tổng hợp')
    .replace(/^Khoa Y học cổ truyền và Phục hồi chức năng$/i, 'Y học cổ truyền & PHCN')
    .replace(/^Khoa Mắt - Tai mũi họng và Răng hàm mặt$/i, 'Liên chuyên khoa')
    .replace(/^Khoa Tim mạch và Can thiệp tim mạch$/i, 'Tim mạch & Can thiệp')
    .replace(/^Khoa Phẫu thuật - Gây mê hồi sức$/i, 'Phẫu thuật & Gây mê')
    .replace(/^Khoa Kiểm soát nhiễm khuẩn$/i, 'Kiểm soát nhiễm khuẩn')
    .replace(/^Phòng Quản trị thiết bị - Vật tư y tế$/i, 'Quản trị thiết bị')
    .replace(/^Phòng Công nghệ thông tin(?:\s*\(IT\))?$/i, 'Phòng CNTT')
    .replace(/^Phòng Tổ chức - Hành chính$/i, 'Tổ chức – Hành chính')
    .replace(/^Phòng Tài chính - Kế toán$/i, 'Tài chính – Kế toán')
    .replace(/^Phòng Kế hoạch tổng hợp$/i, 'Kế hoạch tổng hợp')
    .replace(/^Phòng Quản lý chất lượng$/i, 'Quản lý chất lượng')
    .replace(/^Phòng Chăm sóc khách hàng và Phát triển dịch vụ$/i, 'CSKH và PTDV')
    .replace(/^Phòng Chăm sóc khách hàng$/i, 'Chăm sóc khách hàng')
    .replace(/^Phòng Phát triển dịch vụ$/i, 'Phát triển dịch vụ')
    .replace(/^Ban Thanh tra - Kiểm tra$/i, 'Thanh tra – Kiểm tra')
    .replace(/^Đơn nguyên Thận nhân tạo$/i, 'Đơn nguyên Thận nhân tạo')
    .replace(/^Ban Quản trị tòa nhà$/i, 'Ban Quản trị tòa nhà')
    .replace(/^Trung tâm Thẩm mỹ$/i, 'Thẩm mỹ DNC – La Ratio')
    .replace(/^Trung tâm tiêm chủng$/i, 'Trung tâm Tiêm chủng')
    .replace(/^Trung tâm Nha Khoa$/i, 'Trung tâm Nha khoa');
  return boGhiChuNgoac(mapped);
}

export function xacDinhKieuPhong3D(tenPhong: string, maKhoaPhong: string): KieuPhong3D {
  const s = tenPhong.toLowerCase();
  if (
    s.includes('quầy') ||
    s.includes('tiếp nhận') ||
    s.includes('tiếp nhập') ||
    s.includes('đăng ký') ||
    s.includes('thu tiền') ||
    s.includes('phát thuốc') ||
    s.includes('hướng dẫn') ||
    maKhoaPhong.startsWith('Q')
  ) {
    return 'quay-giao-dich';
  }
  if (
    s.includes('giám đốc') ||
    s.includes('chủ tịch') ||
    s.includes('trợ lý') ||
    maKhoaPhong === 'PBGD' ||
    maKhoaPhong === 'CTY' ||
    maKhoaPhong === 'BTLCC'
  ) {
    return 'lanh-dao';
  }
  if (
    s.includes('hệ thống') ||
    s.includes('kỹ thuật') ||
    s.includes('máy chủ') ||
    s.includes('server') ||
    s.includes('cntt') ||
    maKhoaPhong === 'PCNTT' ||
    maKhoaPhong === 'BQTTN'
  ) {
    return 'ky-thuat-server';
  }
  if (
    s.includes('phòng khám') ||
    s.includes('vip') ||
    s.includes('nội soi') ||
    s.includes('siêu âm') ||
    s.includes('icu') ||
    s.includes('điện tim')
  ) {
    return 'buong-kham';
  }
  return 'hanh-chinh';
}

export const NHAN_KIEU_PHONG: Record<KieuPhong3D, string> = {
  'quay-giao-dich': 'Bố cục Quầy giao dịch mặt trước',
  'lanh-dao': 'Bố cục Phòng Lãnh đạo',
  'ky-thuat-server': 'Bố cục Trạm Kỹ thuật & Giám sát hệ thống',
  'buong-kham': 'Bố cục Dãy Buồng khám & Bàn bác sĩ',
  'hanh-chinh': 'Bố cục Văn phòng làm việc theo góc tường',
};

export function rutGonTenQuayTrongPhong(tenMay: string): string {
  const ten = tenMay.trim();
  if (!/^quầy(?:\s|-|$)/i.test(ten)) return boGhiChuNgoac(ten);

  // Dạng "Quầy thu Tầng 1-4", "Quầy Dược Tầng 1-2", "Quầy thu Tầng 2-3" -> "Quầy 4", "Quầy 2", "Quầy 3"
  const khopTangSo = ten.match(/tầng\s*\d+\s*-\s*(\d+)\s*(?:\([^)]*\))?$/i);
  if (khopTangSo?.[1]) {
    return `Quầy ${khopTangSo[1]}`;
  }

  // Bỏ ghi chú ngoặc đơn cuối tên (vd "(ĐK 5)") trước khi trích số thứ tự quầy
  const boNgoac = boGhiChuNgoac(ten);
  // Tránh nhầm số tầng cuối tên (vd "Quầy tiếp nhận Thẩm mỹ Tầng 1") thành "Quầy 1"
  if (/tầng\s*\d+$/i.test(boNgoac)) return boNgoac;

  const khopSoCuoi = boNgoac.match(/(?:\s+|-)(\d+)$/);
  if (khopSoCuoi?.[1]) {
    return `Quầy ${khopSoCuoi[1]}`;
  }

  return boNgoac;
}

function rutGonNhanMay(may: MayTinhListItem): string {
  const ten = rutGonTenQuayTrongPhong(may.tenMay || may.tenViTri || may.maTaiSan);
  if (ten.length <= 20) return ten;
  return `${ten.slice(0, 19)}…`;
}

function moTaGocTuToaDo(x: number, y: number, kieuBan: BanMayTinh3D['kieuBan'], idx: number): string {
  if (kieuBan === 'quay') {
    return `Quầy mặt trước | Vị trí số ${idx + 1}`;
  }
  if (kieuBan === 'lanh-dao') {
    if (x < 45) return 'Góc trong bên trái | Sát cửa sổ chính';
    if (x > 60) return 'Góc trong bên phải | Sát tường cửa sổ';
    return 'Khu bàn điều hành trung tâm';
  }
  if (kieuBan === 'rack') {
    if (y < 38) return 'Góc kỹ thuật sát tường cửa sổ';
    return 'Trạm giám sát dọc tường kỹ thuật';
  }

  const doc = y < 38 ? 'Sát tường cửa sổ' : y > 64 ? 'Khu phía trước' : 'Dãy giữa phòng';
  const ngang = x < 34 ? 'góc trái' : x > 66 ? 'góc phải' : 'giữa phòng';
  return `${doc} | ${ngang}`;
}

export function boTriMayTinhTrongPhong3D(
  danhSachMay: MayTinhListItem[],
  tenPhong: string,
  maKhoaPhong: string,
  boTriDaLuu?: BoTriPhongDaLuu,
): {
  kieuPhong: KieuPhong3D;
  banVePhong: BanVePhongCad3D;
  danhSachBan: BanMayTinh3D[];
  chuaXacDinhViTri: MayTinhListItem[];
} {
  const kieuPhong = xacDinhKieuPhong3D(tenPhong, maKhoaPhong);
  const banVePhong = layBanVePhongCad3D(maKhoaPhong, tenPhong);
  if (danhSachMay.length === 0) {
    return { kieuPhong, banVePhong, danhSachBan: [], chuaXacDinhViTri: [] };
  }

  // Sắp xếp ổn định theo mã tài sản tăng dần để gán khớp thứ tự ổ LAN trên bản vẽ CAD
  const ordered = [...danhSachMay].sort((a, b) => a.maTaiSan.localeCompare(b.maTaiSan, 'vi'));
  const goBoSet = new Set(boTriDaLuu?.goBoViTriIds ?? []);
  const customMap = boTriDaLuu?.viTriTuyChinh ?? {};
  const usedSlotIdx = new Set<number>();
  const matchedSlotByMayId = new Map<string, number>();

  // Vòng 1: Khớp chính xác theo từ khóa tên máy (bỏ qua máy đã gỡ khỏi sơ đồ hoặc có vị trí lưu thủ công)
  const slots = banVePhong.viTriMay;
  for (const may of ordered) {
    if (goBoSet.has(may.id) || customMap[may.id]) continue;
    const tenLower = may.tenMay.toLowerCase();
    let bestIdx = -1;
    let bestScore = 0;
    for (let i = 0; i < slots.length; i++) {
      if (usedSlotIdx.has(i)) continue;
      const keys = slots[i].khopTen;
      if (!keys || keys.length === 0) continue;
      for (const kw of keys) {
        const k = kw.toLowerCase();
        if (tenLower === k || tenLower.includes(k)) {
          const score = tenLower === k ? k.length + 50 : k.length;
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      }
    }
    if (bestIdx >= 0) {
      usedSlotIdx.add(bestIdx);
      matchedSlotByMayId.set(may.id, bestIdx);
    }
  }

  // Vòng 2: Lắp ráp danh sách đã đặt vị trí và tách riêng danh sách Chưa xác định vị trí (không tự đặt ngẫu nhiên vượt bàn!)
  const danhSachBan: BanMayTinh3D[] = [];
  const chuaXacDinhViTri: MayTinhListItem[] = [];
  let manualIdx = 0;

  for (const may of ordered) {
    if (goBoSet.has(may.id)) {
      chuaXacDinhViTri.push(may);
      continue;
    }

    const saved = customMap[may.id];
    if (saved) {
      manualIdx += 1;
      const huongInfo = suyRaHuongManHinh(saved.huongQuay);
      const kieuBan = saved.kieuBan ?? 'ban-may';
      danhSachBan.push({
        may,
        x: Math.max(0.95, Math.min(banVePhong.rw - 0.95, saved.x)),
        y: Math.max(0.95, Math.min(banVePhong.rd - 0.95, saved.y)),
        w: kieuBan === 'lanh-dao' ? 1.75 : 1.55,
        d: kieuBan === 'lanh-dao' ? 1.0 : 0.95,
        huongQuay: saved.huongQuay,
        daThietLapHuong: saved.daThietLapHuong,
        nguonViTri: 'luu-thu-cong',
        congLanCad: `${maKhoaPhong}.ADD.${String(manualIdx).padStart(2, '0')}`,
        moTaGoc:
          saved.moTaGoc ??
          `${moTaGocTuToaDo((saved.x / banVePhong.rw) * 100, (saved.y / banVePhong.rd) * 100, kieuBan, manualIdx - 1)} | Màn hình ${huongInfo.nhanDayDu.toLowerCase()}`,
        nhanNgan: rutGonNhanMay(may),
        kieuBan,
      });
      continue;
    }

    let slotIdx = matchedSlotByMayId.get(may.id);
    // Áp dụng đồng nhất toàn hệ thống: chỉ gán tuần tự vào các bàn CAD có sẵn cho máy đã có vị trí DB (ưu tiên bàn không khóa tên trước)
    if (slotIdx === undefined && may.viTriId !== null) {
      for (let i = 0; i < slots.length; i++) {
        if (usedSlotIdx.has(i)) continue;
        if (!slots[i].khopTen || slots[i].khopTen!.length === 0) {
          usedSlotIdx.add(i);
          slotIdx = i;
          break;
        }
      }
      if (slotIdx === undefined) {
        for (let i = 0; i < slots.length; i++) {
          if (usedSlotIdx.has(i)) continue;
          usedSlotIdx.add(i);
          slotIdx = i;
          break;
        }
      }
    }

    if (slotIdx !== undefined && slots[slotIdx]) {
      const s = slots[slotIdx];
      danhSachBan.push({
        may,
        x: s.x,
        y: s.y,
        w: s.w,
        d: s.d,
        huongQuay: s.huongQuay,
        daThietLapHuong: true,
        nguonViTri: 'cad',
        congLanCad: s.congLanCad,
        moTaGoc: s.moTaGocCad,
        nhanNgan: s.nhanHienThi ?? rutGonNhanMay(may),
        tenHienThi: s.nhanHienThi,
        kieuBan: s.kieuBan,
      });
    } else {
      // Thiết bị chưa có tọa độ trên mặt bằng: đưa vào danh sách Chưa xác định vị trí để người quản lý bổ sung
      chuaXacDinhViTri.push(may);
    }
  }

  return { kieuPhong, banVePhong, danhSachBan, chuaXacDinhViTri };
}
