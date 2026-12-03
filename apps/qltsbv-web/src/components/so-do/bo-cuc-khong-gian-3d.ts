import type { MayTinhListItem } from '@qltsbv/types';
import {
  layBanVePhongCad3D,
  type BanVePhongCad3D,
} from '@/components/so-do/ban-ve-phong-cad-3d';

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
  /** Mã cổng mạng LAN chuẩn CAD (VD: T5.SW02.02, T3.SW02.11) */
  congLanCad: string;
  /** Mô tả góc vị trí dễ hiểu bằng tiếng Việt theo bản vẽ CAD */
  moTaGoc: string;
  /** Nhãn gọn gắn trên pin 3D */
  nhanNgan: string;
  /** Kiểu đồ nội thất tượng trưng */
  kieuBan: 'quay' | 'lanh-dao' | 'rack' | 'ban-may';
}

export const NHAN_KHU_VUC: Record<KhuVucTang, string> = {
  'canh-trai': 'Cánh Trái',
  'canh-phai': 'Cánh Phải',
  'mat-tien': 'Mặt tiền · Sảnh chính',
  'khu-sau': 'Khu sau · Dãy hành chính',
  'trung-tam': 'Khu Trung tâm · Sảnh thang máy',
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
export const MA_KHOA_NGOAI_TOA_NHA: ReadonlySet<string> = new Set(['KKS']);

/**
 * Ánh xạ chuẩn hóa tầng hiển thị (Frontend-only) theo đúng thực tế vận hành
 * của Bệnh viện Đại học Nam Cần Thơ (Khu ngoài trời + 11 mặt sàn Hầm B -> Tầng 10).
 */
export const TANG_CHUAN_THEO_MA_KHOA: Record<string, number> = {
  // Khu nhà ngoài trời gần cổng (góc Tây-Nam khuôn viên)
  KKS: THU_TU_KHU_NGOAI,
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
  // Tầng 3 (khớp Bảng thang máy + tang-3.webp)
  KGM: 3,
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
  // Tầng 8 (YHCT & PHCN cánh trái + Chủ tịch HĐT, HĐQT & Truyền thông)
  KPH: 8,
  CTY: 8,
  BTLCC: 8,
  PTT: 8,
  // Tầng 9 (khớp Bảng thang máy + tang-9.webp: Hội trường, Căn tin/Bếp, CV Hải Thượng Lãn Ông)
  TDD: 9,
};

/** Đơn vị chưa bố trí khối riêng trên sơ đồ 3D -> ẩn khỏi sơ đồ tầng 3D, vẫn giữ trong danh sách & tìm kiếm */
export const MA_KHOA_AN_TREN_MO_HINH: ReadonlySet<string> = new Set(['TTTC']);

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
        ? 'Khu ngoài trời (Gần cổng)'
        : thuTu === 0
          ? 'Tầng Hầm (B)'
          : `Tầng ${thuTu}`)
    );
  }
  return tenTangMacDinh ?? null;
}

export const MO_TA_TANG_3D: Record<number, MoTaTang3D> = {
  [THU_TU_KHU_NGOAI]: {
    tenTangChuan: 'Khu ngoài trời (Gần cổng)',
    nhanNgan: 'Ngoài',
    nhanCallout: 'Kiểm soát nhiễm khuẩn (Gần cổng)',
    moTaKhu: 'Khu nhà độc lập góc Tây-Nam gần cổng · Khoa Kiểm soát nhiễm khuẩn',
    nhomChinh: 'ky-thuat',
    hinhDang: 'khoi-de',
    khongGianThem: [],
    banVeCadUrl: null,
  },
  0: {
    tenTangChuan: 'Tầng Hầm (B)',
    nhanNgan: 'Hầm',
    nhanCallout: 'Quản trị tòa nhà · Bãi xe · Kỹ thuật',
    moTaKhu: 'Tầng Hầm (B) · Bãi để xe máy (-3.200), Ban Quản trị tòa nhà & Cụm Kỹ thuật - Máy phát điện',
    nhomChinh: 'ky-thuat',
    hinhDang: 'khoi-de',
    khongGianThem: [
      { ten: 'Bãi để xe máy & 2 lối xuống hầm', trucCad: 'Trục 5–15 · D–I', moTaViTri: 'Khu bãi xe tầng hầm' },
      { ten: 'Phòng Xử lý nước thải & Máy bơm', trucCad: 'Trục 5–6 & 14–15 · H–I', moTaViTri: 'Khu kỹ thuật tầng hầm' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-0.webp',
  },
  1: {
    tenTangChuan: 'Tầng 1',
    nhanNgan: 'T1',
    nhanCallout: 'Tiếp nhận · Khám 1 · Cấp cứu · CĐHA · TDCN',
    moTaKhu: 'Tầng 1 · Tiếp nhận bệnh, Nhà thuốc, Khu Khám 1, Cấp cứu - HSTC, CĐHA & Thăm dò chức năng',
    nhomChinh: 'tiep-don',
    hinhDang: 'khoi-de',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-1.webp',
  },
  2: {
    tenTangChuan: 'Tầng 2',
    nhanNgan: 'T2',
    nhanCallout: 'Khám 2–3 · Nha khoa · XN · VIP · HC · BGĐ',
    moTaKhu: 'Tầng 2 · Khu Khám 2–3, Nha khoa, Xét nghiệm, Khu Khám VIP, Khối Hành chính & Ban Giám đốc',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'khoi-de',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-2.webp',
  },
  3: {
    tenTangChuan: 'Tầng 3',
    nhanNgan: 'T3',
    nhanCallout: 'Phẫu thuật · Sản · Dược',
    moTaKhu: 'Tầng 3 · Khoa Phẫu thuật - GMHS, Khoa Sản phụ khoa & Khoa Dược',
    nhomChinh: 'lam-sang',
    hinhDang: 'khoi-de',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-3.webp',
  },
  4: {
    tenTangChuan: 'Tầng 4',
    nhanNgan: 'T4',
    nhanCallout: 'Tim mạch · Nội tổng hợp · CV Tâm linh',
    moTaKhu: 'Tầng 4 · Khoa Tim mạch & Can thiệp tim mạch, Khoa Nội tổng hợp & Công viên Tâm linh',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [{ ten: 'Công viên Tâm linh', trucCad: 'Trục 1–4 · A–G (Sân thượng)', moTaViTri: 'Khu sân thượng' }],
    banVeCadUrl: '/ban-ve-tang/tang-4.webp',
  },
  5: {
    tenTangChuan: 'Tầng 5',
    nhanNgan: 'T5',
    nhanCallout: 'Ung bướu · Ngoại tổng hợp',
    moTaKhu: 'Tầng 5 · Cánh Trái Khoa Ung bướu · Cánh Phải Khoa Ngoại tổng hợp',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-5.webp',
  },
  6: {
    tenTangChuan: 'Tầng 6',
    nhanNgan: 'T6',
    nhanCallout: '3CK · Khoa Nhi',
    moTaKhu: 'Tầng 6 · Cánh Trái Khoa 3CK (Mắt - TMH - RHM) · Cánh Phải Khoa Nhi',
    nhomChinh: 'lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-6.webp',
  },
  7: {
    tenTangChuan: 'Tầng 7',
    nhanNgan: 'T7',
    nhanCallout: 'Thẩm mỹ La Ratio · Thận nhân tạo',
    moTaKhu: 'Tầng 7 · Cánh Trái Trung tâm Thẩm mỹ DNC - La Ratio · Cánh Phải Đơn vị Thận nhân tạo',
    nhomChinh: 'can-lam-sang',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-7.webp',
  },
  8: {
    tenTangChuan: 'Tầng 8',
    nhanNgan: 'T8',
    nhanCallout: 'YHCT · Chủ tịch HĐT · HĐQT · Truyền thông',
    moTaKhu: 'Tầng 8 · Khoa Y học cổ truyền - PHCN, Phòng Chủ tịch HĐT, Phòng Họp HĐQT & Phòng Truyền thông',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'thap-chu-v',
    khongGianThem: [],
    banVeCadUrl: '/ban-ve-tang/tang-8.webp',
  },
  9: {
    tenTangChuan: 'Tầng 9',
    nhanNgan: 'T9',
    nhanCallout: 'Hội trường · Căn tin · CV Hải Thượng Lãn Ông',
    moTaKhu: 'Tầng 9 · Hội trường trung tâm, Căn tin - Bếp & Công viên Hải Thượng Lãn Ông',
    nhomChinh: 'hanh-chinh',
    hinhDang: 'thap-chu-v',
    khongGianThem: [
      { ten: 'Hội trường', trucCad: 'Trục 9–11 · C–E', moTaViTri: 'Khu trung tâm' },
      { ten: 'Công viên Hải Thượng Lãn Ông', trucCad: 'Trục 4–9 · C–F (Vườn mái)', moTaViTri: 'Khu vườn mái' },
    ],
    banVeCadUrl: '/ban-ve-tang/tang-9.webp',
  },
  10: {
    tenTangChuan: 'Tầng 10',
    nhanNgan: 'T10',
    nhanCallout: 'Khu Nhà giặt · P. KT Thang máy · Sân thượng',
    moTaKhu: 'Tầng 10 · P. Kỹ thuật thang máy, Khu Nhà giặt công nghiệp (+36.450), P. Quản lý & Sân thượng',
    nhomChinh: 'ky-thuat',
    hinhDang: 'thap-chu-v',
    khongGianThem: [
      { ten: 'Phòng Kỹ thuật thang máy', trucCad: 'Trục 9–11 · E–F', moTaViTri: 'Khu trung tâm' },
      { ten: 'Khu Nhà giặt & Phòng Quản lý', trucCad: 'Trục 12–16 · E–F', moTaViTri: 'Cánh Phải' },
      { ten: 'Sân thượng & Mái Hội trường', trucCad: 'Trục 9–15 · C–E', moTaViTri: 'Khu sân thượng' },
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
    x: 64,
    y: 72,
    w: 16,
    h: 24,
    khuVuc: 'trung-tam',
    nhanViTri: 'P. Thiết bị (-3.150) · 1 phòng thông suốt Ban Quản trị tòa nhà, Camera & BMS',
    trucCad: 'Trục 11–12 · D–E',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 30,
  },

  // === TẦNG 1 (11 đơn vị — khớp bản vẽ CAD tang-1.webp) ===
  KCC: {
    x: 6,
    y: 24,
    w: 16,
    h: 39,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái · Cổng Cấp cứu, P. Sơ cứu & Khu Hồi sức tích cực (ICU)',
    trucCad: 'Trục 1–4 · C–G',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KKB: {
    x: 6,
    y: 66,
    w: 18,
    h: 26,
    khuVuc: 'canh-trai',
    nhanViTri: 'Góc trước Cánh Trái · Khoa Khám bệnh Khu 1 (P.1, 4–8)',
    trucCad: 'Trục 1–5 · A–C',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 28,
  },
  CDHA: {
    x: 25,
    y: 24,
    w: 27,
    h: 24,
    khuVuc: 'khu-sau',
    nhanViTri: 'Khu sau giữa · Khoa Chẩn đoán hình ảnh (Siêu âm, X-Quang, MRI)',
    trucCad: 'Trục 5–9 · E–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  QPT: {
    x: 34,
    y: 54,
    w: 16,
    h: 31,
    khuVuc: 'trung-tam',
    nhanViTri: 'Giữa sảnh trước · Khu Dược & Quầy Phát thuốc ngoại trú',
    trucCad: 'Trục 7–9 · B–D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 26,
  },
  KNS: {
    x: 62,
    y: 25,
    w: 28,
    h: 34,
    khuVuc: 'khu-sau',
    nhanViTri: 'Khu sau & Đông phải · Khoa TDCN & Nội soi (P. Nội soi, Siêu âm 43–46, Điện tim, Điện cơ)',
    trucCad: 'Trục 11–15 · D–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  QHD: {
    x: 56,
    y: 62,
    w: 10,
    h: 14,
    khuVuc: 'mat-tien',
    nhanViTri: 'Giữa Sảnh chính · Quầy Hướng dẫn đón tiếp',
    trucCad: 'Trục 10–11 · B–C',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 22,
  },
  QDK: {
    x: 63,
    y: 50,
    w: 10,
    h: 14,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền · Quầy Đăng ký khám bệnh (1–4)',
    trucCad: 'Trục 11–12 · C–D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  QTN: {
    x: 73,
    y: 50,
    w: 9,
    h: 14,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền · Quầy Tiếp nhập mở rộng',
    trucCad: 'Trục 12–13 · C–D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  QTHU: {
    x: 82,
    y: 50,
    w: 11,
    h: 14,
    khuVuc: 'mat-tien',
    nhanViTri: 'Dãy Quầy Tiếp nhận - Thu tiền · Quầy Thu ngân BHYT',
    trucCad: 'Trục 13–14 · C–D',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 24,
  },
  TTTC: {
    x: 83,
    y: 50,
    w: 13,
    h: 18,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải · Trung tâm Tiêm chủng (Quầy & Phòng sàng lọc)',
    trucCad: 'Trục 13–15 · D–E',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 26,
  },

  // === TẦNG 2 (15 đơn vị + Khu Khám VIP — khớp 100% HETHONGMANGLAN-BVNCT-HC.pdf trang 2 & bản cập nhật 13/09/2024) ===
  KXN: {
    x: 6,
    y: 14,
    w: 26,
    h: 31,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh sau Trái · Khoa Xét nghiệm (Lab tự động, Sinh hóa - Huyết học, Vi sinh & Giải phẫu bệnh)',
    trucCad: 'Trục 1–7 · E–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KK2: {
    x: 34,
    y: 50,
    w: 19,
    h: 35,
    khuVuc: 'mat-tien',
    nhanViTri: 'Khu giữa trước · Khu Khám 2 (Phòng khám 9–37 & Khu Phòng VIP 1–6)',
    trucCad: 'Trục 7–9 · A–D',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KRH: {
    x: 21,
    y: 36,
    w: 31,
    h: 14,
    khuVuc: 'trung-tam',
    nhanViTri: 'Khu giữa trái · Trung tâm Nha Khoa (Labo Răng giả & P. Nha)',
    trucCad: 'Trục 5–9 · D–E',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 28,
  },
  KK3: {
    x: 6,
    y: 48,
    w: 18,
    h: 38,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh trước Trái · Khu Khám 3 (Phòng khám 19–36)',
    trucCad: 'Trục 1–5 · A–D',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  PQTTB: {
    x: 34,
    y: 10,
    w: 13,
    h: 11,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc · Phòng Quản trị thiết bị - VTYT & Kho VTYT',
    trucCad: 'Trục 7–8.5 · F–G',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 26,
  },
  PKHDV: {
    x: 34,
    y: 22,
    w: 13,
    h: 12,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (mặt hành lang E) · Phòng Phát triển dịch vụ',
    trucCad: 'Trục 7–8.5 · E–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PTTR: {
    x: 47,
    y: 10,
    w: 9,
    h: 11,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc · Ban Thanh tra - Kiểm tra',
    trucCad: 'Trục 8.6–9.8 · F–G',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PQLCL: {
    x: 56,
    y: 10,
    w: 9,
    h: 11,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (trên Sảnh thang) · Phòng Quản lý chất lượng',
    trucCad: 'Trục 9.8–11 · F–G',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PKHTH: {
    x: 65,
    y: 10,
    w: 9,
    h: 11,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải Hành chính Bắc (cạnh Thang 2) · Phòng Kế hoạch tổng hợp & Kho hồ sơ',
    trucCad: 'Trục 11–12 · F–G',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PHCQT: {
    x: 74,
    y: 10,
    w: 12,
    h: 11,
    khuVuc: 'khu-sau',
    nhanViTri: 'Hành chánh Bệnh viện (P. Nhân sự & P. Hành chính quản trị) · Phòng Tổ chức - Hành chính',
    trucCad: 'Trục 12–13.3 · F–G',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 28,
  },
  PTCKT: {
    x: 74,
    y: 22,
    w: 13,
    h: 12,
    khuVuc: 'khu-sau',
    nhanViTri: 'Hành chánh Bệnh viện (đông Thang 2) · Phòng Tài chính - Kế toán & Thủ quỹ',
    trucCad: 'Trục 12–13.6 · E–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 28,
  },
  PDD: {
    x: 90,
    y: 22,
    w: 7,
    h: 12,
    khuVuc: 'canh-phai',
    nhanViTri: 'Hành chánh Đông (sát Thang 3) · Phòng Điều dưỡng (P. ĐD Trưởng)',
    trucCad: 'Trục 14–15 · E–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 26,
  },
  PCSKH: {
    x: 56,
    y: 38,
    w: 6,
    h: 14,
    khuVuc: 'trung-tam',
    nhanViTri: 'Nam Sảnh thang (giữa Nha khoa & P. IT) · Phòng Chăm sóc khách hàng',
    trucCad: 'Trục 9.5–10.5 · D–E',
    nhomMau: 'tiep-don',
    chieuCaoKhoi: 26,
  },
  PCNTT: {
    x: 62,
    y: 38,
    w: 6,
    h: 14,
    khuVuc: 'trung-tam',
    nhanViTri: 'Nam Sảnh thang (giữa P. CSKH & Khu VIP) · Phòng CNTT (P. IT, P. Máy tính & Server)',
    trucCad: 'Trục 10.5–11.2 · D–E',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 32,
  },
  PBGD: {
    x: 74,
    y: 38,
    w: 22,
    h: 14,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải mặt Nam hành lang E · Ban Giám đốc (P. Họp, P. Giám đốc & P. Phó Giám đốc)',
    trucCad: 'Trục 12–15 · D–E',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },

  // === TẦNG 3 (3 đơn vị trên tòa nhà + KKS ở khu ngoài trời — khớp 100% Bảng thang máy & tang-3.webp) ===
  KGM: {
    x: 6,
    y: 12,
    w: 36,
    h: 56,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái & Giữa · Khoa Phẫu thuật - Gây mê hồi sức (8 Phòng mổ, P. Chuẩn bị mổ & Hành chính GMHS)',
    trucCad: 'Trục 1–10 · B–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KKS: {
    x: 6,
    y: 70,
    w: 20,
    h: 20,
    khuVuc: 'canh-trai',
    nhanViTri: 'Khu nhà riêng bên ngoài gần cổng (góc Tây-Nam) · Khoa Kiểm soát nhiễm khuẩn',
    trucCad: 'Khu ngoài trời · Gần cổng',
    nhomMau: 'ky-thuat',
    chieuCaoKhoi: 30,
  },
  KDU: {
    x: 24,
    y: 10,
    w: 34,
    h: 13,
    khuVuc: 'khu-sau',
    nhanViTri: 'Dải sau Bắc · Khoa Dược (Kho chẵn, Kho lẻ, Hành chính & Cấp phát thuốc)',
    trucCad: 'Trục 5–10.5 · F–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 30,
  },
  KSN: {
    x: 58,
    y: 22,
    w: 36,
    h: 42,
    khuVuc: 'canh-phai',
    nhanViTri: 'Trung tâm phải & Cánh Phải · Khoa Sản phụ khoa (Hành chính Sản, P. Sanh, Hậu sản, Sơ sinh)',
    trucCad: 'Trục 10–15 · C–F',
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
    nhanViTri: 'Cánh Trái & Khối Bắc DSA · Khoa Tim mạch & Can thiệp tim mạch (Phòng Chụp DSA)',
    trucCad: 'Trục 5–11 · C–G',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },
  KNT: {
    x: 58,
    y: 22,
    w: 36,
    h: 40,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải · Khoa Nội tổng quát',
    trucCad: 'Trục 10–15 · C–F',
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
    nhanViTri: 'Cánh Trái & Cánh chéo 45° Trái · Khoa Ung bướu',
    trucCad: 'Trục 4–10 · C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KNK: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải · Khoa Ngoại tổng hợp',
    trucCad: 'Trục 10–16 · C–F',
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
    nhanViTri: 'Cánh Trái & Cánh chéo 45° Trái · Khoa 3CK (Mắt - Tai mũi họng - Răng hàm mặt)',
    trucCad: 'Trục 4–10 · C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KNH: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải · Khoa Nhi',
    trucCad: 'Trục 10–16 · C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  KPH: {
    x: 11,
    y: 19,
    w: 35,
    h: 46,
    khuVuc: 'canh-trai',
    nhanViTri: 'Cánh Trái Tầng 8 · Khoa Y học cổ truyền & Phục hồi chức năng',
    trucCad: 'Trục 4–9 · C–F',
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
    nhanViTri: 'Cánh Trái & Cánh chéo 45° Trái · Trung tâm Thẩm mỹ DNC - La Ratio',
    trucCad: 'Trục 4–10 · C–F',
    nhomMau: 'lam-sang',
    chieuCaoKhoi: 32,
  },
  DNTNT: {
    x: 54,
    y: 19,
    w: 36,
    h: 46,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải & Cánh chéo 45° Phải · Đơn vị Thận nhân tạo',
    trucCad: 'Trục 10–16 · C–F',
    nhomMau: 'can-lam-sang',
    chieuCaoKhoi: 32,
  },

  // === TẦNG 8 (3 đơn vị + Khu Huấn luyện đào tạo — khớp Bảng thang máy & tang-8.webp) ===
  CTY: {
    x: 45,
    y: 26,
    w: 14,
    h: 22,
    khuVuc: 'trung-tam',
    nhanViTri: 'Khối Trung tâm Tầng 8 · Phòng Chủ tịch Hội đồng trường',
    trucCad: 'Trục 9–11 · D–E',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },
  BTLCC: {
    x: 45,
    y: 48,
    w: 14,
    h: 20,
    khuVuc: 'trung-tam',
    nhanViTri: 'Khối Trung tâm Tầng 8 · Phòng Họp Hội đồng quản trị & Ban Trợ lý',
    trucCad: 'Trục 9–11 · C–D',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 34,
  },
  PTT: {
    x: 62,
    y: 20,
    w: 26,
    h: 34,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải Tầng 8 · Phòng Truyền thông',
    trucCad: 'Trục 12–15 · C–F',
    nhomMau: 'hanh-chinh',
    chieuCaoKhoi: 30,
  },

  // === TẦNG 9 (Căn tin - Bếp/Dinh dưỡng + Hội trường + Công viên Hải Thượng Lãn Ông — tang-9.webp) ===
  TDD: {
    x: 60,
    y: 19,
    w: 28,
    h: 34,
    khuVuc: 'canh-phai',
    nhanViTri: 'Cánh Phải Tầng 9 · Căn tin, Nhà hàng VIP & Khu Bếp (Tổ Dinh dưỡng)',
    trucCad: 'Trục 11–15 · D–F',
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
  return tenKhoa
    .replace(/^Công ty TNHH MTV Bệnh viện Đại học Nam Cần Thơ$/i, 'Chủ tịch HĐT')
    .replace(/^Ban Trợ lý cấp cao$/i, 'Phòng họp HĐQT · Trợ lý')
    .replace(/^Tổ Dinh dưỡng$/i, 'Căn tin · Tổ Dinh dưỡng')
    .replace(/^Khoa Cấp cứu - Hồi sức tích cực, chống độc$/i, 'Khoa Cấp cứu · ICU')
    .replace(/^Khoa Chẩn đoán hình ảnh$/i, 'Khoa CĐHA (MRI·CT)')
    .replace(/^Khoa Thăm dò chức năng và Nội soi$/i, 'TDCN & Nội soi')
    .replace(/^Khoa Khám bệnh$/i, 'Khu Khám 1 (P.1–6B)')
    .replace(/^Quầy Phát thuốc$/i, 'Nhà thuốc · Phát thuốc')
    .replace(/^Khoa Nội tổng quát$/i, 'Khoa Nội tổng hợp')
    .replace(/^Khoa Ngoại tổng hợp và Tạo hình thẩm mỹ$/i, 'Khoa Ngoại tổng hợp')
    .replace(/^Khoa Y học cổ truyền và Phục hồi chức năng$/i, 'YHCT & PHCN')
    .replace(/^Khoa Mắt - Tai mũi họng và Răng hàm mặt$/i, '3CK')
    .replace(/^Khoa Tim mạch và Can thiệp tim mạch$/i, 'Tim mạch & Can thiệp')
    .replace(/^Khoa Phẫu thuật - Gây mê hồi sức$/i, 'Phẫu thuật - GMHS')
    .replace(/^Khoa Kiểm soát nhiễm khuẩn$/i, 'Kiểm soát NK')
    .replace(/^Phòng Quản trị thiết bị - Vật tư y tế$/i, 'Quản trị Thiết bị')
    .replace(/^Phòng Công nghệ thông tin \(IT\)$/i, 'Phòng CNTT (IT)')
    .replace(/^Phòng Tổ chức - Hành chính$/i, 'Tổ chức - HC')
    .replace(/^Phòng Tài chính - Kế toán$/i, 'Tài chính - KT')
    .replace(/^Phòng Kế hoạch tổng hợp$/i, 'Kế hoạch TH')
    .replace(/^Phòng Quản lý chất lượng$/i, 'Quản lý CL')
    .replace(/^Phòng Chăm sóc khách hàng$/i, 'Chăm sóc KH')
    .replace(/^Phòng Phát triển dịch vụ$/i, 'PT Dịch vụ')
    .replace(/^Ban Thanh tra - Kiểm tra$/i, 'Thanh tra - KT')
    .replace(/^Đơn nguyên Thận nhân tạo$/i, 'Đơn vị Thận nhân tạo')
    .replace(/^Ban Quản trị tòa nhà$/i, 'Ban QT Tòa nhà')
    .replace(/^Trung tâm Thẩm mỹ$/i, 'Thẩm mỹ DNC - La Ratio')
    .replace(/^Trung tâm tiêm chủng$/i, 'TT Tiêm chủng')
    .replace(/^Trung tâm Nha Khoa$/i, 'TT Nha Khoa');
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
  'lanh-dao': 'Bố cục Phòng Lãnh đạo (Góc trong & Tiếp khách)',
  'ky-thuat-server': 'Bố cục Trạm Kỹ thuật & Giám sát hệ thống',
  'buong-kham': 'Bố cục Dãy Buồng khám & Bàn bác sĩ',
  'hanh-chinh': 'Bố cục Văn phòng làm việc theo góc tường',
};

export function rutGonTenQuayTrongPhong(tenMay: string): string {
  const ten = tenMay.trim();
  if (!/^quầy(?:\s|-|$)/i.test(ten)) return ten;

  // Dạng "Quầy thu Tầng 1-4", "Quầy Dược Tầng 1-2", "Quầy thu Tầng 2-3" -> "Quầy 4", "Quầy 2", "Quầy 3"
  const khopTangSo = ten.match(/tầng\s*\d+\s*-\s*(\d+)\s*(?:\([^)]*\))?$/i);
  if (khopTangSo?.[1]) {
    return `Quầy ${khopTangSo[1]}`;
  }

  // Bỏ ghi chú ngoặc đơn cuối tên (vd "(ĐK 5)") trước khi trích số thứ tự quầy
  const boNgoac = ten.replace(/\s*\([^)]*\)\s*$/, '').trim();
  // Tránh nhầm số tầng cuối tên (vd "Quầy tiếp nhận Thẩm mỹ Tầng 1") thành "Quầy 1"
  if (/tầng\s*\d+$/i.test(boNgoac)) return ten;

  const khopSoCuoi = boNgoac.match(/(?:\s+|-)(\d+)$/);
  if (khopSoCuoi?.[1]) {
    return `Quầy ${khopSoCuoi[1]}`;
  }

  return ten;
}

function rutGonNhanMay(may: MayTinhListItem): string {
  const ten = rutGonTenQuayTrongPhong(may.tenMay || may.tenViTri || may.maTaiSan);
  if (ten.length <= 20) return ten;
  return `${ten.slice(0, 19)}…`;
}

function moTaGocTuToaDo(x: number, y: number, kieuBan: BanMayTinh3D['kieuBan'], idx: number): string {
  if (kieuBan === 'quay') {
    return `Quầy mặt trước · Vị trí số ${idx + 1}`;
  }
  if (kieuBan === 'lanh-dao') {
    if (x < 45) return 'Góc trong bên trái · Sát cửa sổ chính';
    if (x > 60) return 'Góc trong bên phải · Sát tường cửa sổ';
    return 'Khu bàn điều hành trung tâm';
  }
  if (kieuBan === 'rack') {
    if (y < 38) return 'Góc kỹ thuật sát tường cửa sổ';
    return 'Trạm giám sát dọc tường kỹ thuật';
  }

  const doc = y < 38 ? 'Sát tường cửa sổ (phía trong)' : y > 64 ? 'Khu phía trước (gần mặt tiền)' : 'Dãy giữa phòng';
  const ngang = x < 34 ? 'góc trái (gần cửa ra vào)' : x > 66 ? 'góc phải' : 'giữa phòng';
  return `${doc} · ${ngang}`;
}

export function boTriMayTinhTrongPhong3D(
  danhSachMay: MayTinhListItem[],
  tenPhong: string,
  maKhoaPhong: string,
): { kieuPhong: KieuPhong3D; banVePhong: BanVePhongCad3D; danhSachBan: BanMayTinh3D[] } {
  const kieuPhong = xacDinhKieuPhong3D(tenPhong, maKhoaPhong);
  const banVePhong = layBanVePhongCad3D(maKhoaPhong, tenPhong);
  if (danhSachMay.length === 0) return { kieuPhong, banVePhong, danhSachBan: [] };

  // Sắp xếp ổn định theo mã tài sản tăng dần (hoặc tên máy) để gán khớp thứ tự ổ LAN trên bản vẽ CAD
  const ordered = [...danhSachMay].sort((a, b) => a.maTaiSan.localeCompare(b.maTaiSan, 'vi'));
  const usedSlotIdx = new Set<number>();
  const matchedSlotByMayId = new Map<string, number>();

  // Vòng 1: Khớp chính xác theo từ khóa tên máy (ưu tiên từ khóa dài nhất để không nhầm "Phòng 1" vs "Phòng 11")
  const slots = banVePhong.viTriMay;
  for (const may of ordered) {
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

  // Vòng 2: Gán các máy còn lại vào các vị trí CAD chưa sử dụng theo đúng thứ tự thiết kế
  let overflowCount = 0;
  const danhSachBan: BanMayTinh3D[] = ordered.map((may) => {
    let slotIdx = matchedSlotByMayId.get(may.id);
    if (slotIdx === undefined) {
      for (let i = 0; i < slots.length; i++) {
        if (!usedSlotIdx.has(i)) {
          usedSlotIdx.add(i);
          slotIdx = i;
          break;
        }
      }
    }

    if (slotIdx !== undefined && slots[slotIdx]) {
      const s = slots[slotIdx];
      return {
        may,
        x: s.x,
        y: s.y,
        w: s.w,
        d: s.d,
        huongQuay: s.huongQuay,
        congLanCad: s.congLanCad,
        moTaGoc: s.moTaGocCad,
        nhanNgan: rutGonNhanMay(may),
        kieuBan: s.kieuBan,
      };
    }

    // Fallback gọn trong phạm vi (rw, rd) nếu người dùng thêm máy mới vượt số ổ CAD gốc
    const idx = overflowCount++;
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = Math.min(banVePhong.rw - 1.8, 2.6 + col * 3.4);
    const y = Math.min(banVePhong.rd - 1.6, banVePhong.rd - 2.2 - row * 2.1);
    return {
      may,
      x,
      y,
      w: 1.85,
      d: 1.05,
      huongQuay: 0,
      congLanCad: `${maKhoaPhong}.NEW.${String(idx + 1).padStart(2, '0')}`,
      moTaGoc: moTaGocTuToaDo((x / banVePhong.rw) * 100, (y / banVePhong.rd) * 100, 'ban-may', idx),
      nhanNgan: rutGonNhanMay(may),
      kieuBan: 'ban-may',
    };
  });

  return { kieuPhong, banVePhong, danhSachBan };
}
