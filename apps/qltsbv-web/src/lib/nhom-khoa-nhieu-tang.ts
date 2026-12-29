import type { KhoaPhongNode } from '@qltsbv/types';
import {
  MO_TA_TANG_3D,
  THU_TU_KHU_NGOAI,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import type { MacSelectOption } from '@/components/ui/mac-select';
import { boGhiChuNgoac } from '@/lib/format';

export const TIEN_TO_NHOM_KHOA = 'nhom:';
export const UUID_KHONG_KHOP = '00000000-0000-0000-0000-000000000000';

/**
 * Các đơn vị dùng chung một `khoaPhongId` nhưng có máy tính bố trí thực tế ở tầng khác
 * ngoài tầng chính của đơn vị:
 * - PCNTT: văn phòng Tầng 2 + hệ thống Kiosk & Mini PC ở Tầng 1.
 * - QTM: khu chuyên môn Tầng 7 + Quầy tiếp nhận Thẩm mỹ ở Tầng 1.
 * - PTCKT: văn phòng & quầy thu Tầng 2 + Quầy thu Trực đêm ở Tầng 1.
 */
export const TANG_PHU_DON_VI_LIEN_TANG: Readonly<Record<string, readonly number[]>> = {
  PCNTT: [1],
  QTM: [1],
  PTCKT: [1],
};

export interface NhomKhoaNhieuTang {
  maNhom: string;
  tenKhoa: string;
  maDonViThanhPhan: readonly string[];
  tuKhoaTim: readonly string[];
}

/**
 * Các khoa/phòng có đơn vị trực thuộc bố trí ở nhiều tầng khác nhau.
 * Dùng chung cho bộ lọc trang Máy tính, Sơ đồ tầng, Mô hình 3D và Thống kê.
 */
export const NHOM_KHOA_NHIEU_TANG: readonly NhomKhoaNhieuTang[] = [
  {
    maNhom: 'KKB',
    tenKhoa: 'Khoa Khám bệnh',
    maDonViThanhPhan: ['KKB', 'KK2', 'KK3'],
    tuKhoaTim: ['khoa kham benh', 'kham benh', 'khu kham', 'kham 1', 'kham 2', 'kham 3', 'khu vip', 'vip'],
  },
  {
    maNhom: 'KDU',
    tenKhoa: 'Khoa Dược',
    maDonViThanhPhan: ['QPT', 'KDU'],
    tuKhoaTim: ['khoa duoc', 'duoc', 'phat thuoc', 'nha thuoc', 'kho thuoc'],
  },
  {
    maNhom: 'PTCKT',
    tenKhoa: 'Phòng Tài chính - Kế toán',
    maDonViThanhPhan: ['QTHU', 'PTCKT'],
    tuKhoaTim: ['tai chinh ke toan', 'tai chinh', 'ke toan', 'tckt', 'ptckt', 'quay thu', 'thu ngan', 'truc dem'],
  },
  {
    maNhom: 'PCSKH',
    tenKhoa: 'Phòng Chăm sóc khách hàng và Phát triển dịch vụ',
    maDonViThanhPhan: ['QHD', 'PCSKH'],
    tuKhoaTim: [
      'cham soc khach hang',
      'phat trien dich vu',
      'cskh va ptdv',
      'cskh',
      'ptdv',
      'pcskh',
      'pkhdv',
      'huong dan',
      'quay huong dan',
    ],
  },
  {
    maNhom: 'PKHTH',
    tenKhoa: 'Phòng Kế hoạch tổng hợp',
    maDonViThanhPhan: ['QDK', 'QTN', 'PKHTH'],
    tuKhoaTim: ['ke hoach tong hop', 'ke hoach', 'khth', 'pkhth', 'dang ky', 'quay dang ky', 'tiep nhan', 'tiep nhap'],
  },
];

export function taoGiaTriNhomKhoa(maNhom: string): string {
  return `${TIEN_TO_NHOM_KHOA}${maNhom}`;
}

export function laGiaTriNhomKhoa(giaTri: string): boolean {
  return giaTri.startsWith(TIEN_TO_NHOM_KHOA);
}

export function layNhomKhoaTuGiaTri(giaTri: string): NhomKhoaNhieuTang | null {
  if (!laGiaTriNhomKhoa(giaTri)) return null;
  const ma = giaTri.slice(TIEN_TO_NHOM_KHOA.length);
  return NHOM_KHOA_NHIEU_TANG.find((n) => n.maNhom === ma) ?? null;
}

export function layNhomKhoaTheoMaDonVi(maKhoaPhong: string): NhomKhoaNhieuTang | null {
  return NHOM_KHOA_NHIEU_TANG.find((n) => n.maDonViThanhPhan.includes(maKhoaPhong)) ?? null;
}

export function boDauTimKiem(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function suyLuanThuTuTangTuTen(tenTang?: string | null): number | null {
  if (!tenTang) return null;
  const norm = boDauTimKiem(tenTang);
  if (norm.includes('ngoai')) return THU_TU_KHU_NGOAI;
  if (norm.includes('ham')) return 0;
  const m = norm.match(/\d+/);
  return m ? Number(m[0]) : null;
}

export function layThuTuTangDonVi(
  kp: Pick<KhoaPhongNode, 'maKhoaPhong' | 'tenTang'>,
): number {
  const macDinh = suyLuanThuTuTangTuTen(kp.tenTang);
  return layThuTuTangChuan(kp.maKhoaPhong, macDinh);
}

/** Danh sách đầy đủ các tầng (tầng chính + tầng phụ nếu là đơn vị liên tầng) có đặt máy của một đơn vị */
export function layCacThuTuTangCuaDonVi(
  kp: Pick<KhoaPhongNode, 'maKhoaPhong' | 'tenTang'>,
): number[] {
  const tangChinh = layThuTuTangDonVi(kp);
  const tangPhu = TANG_PHU_DON_VI_LIEN_TANG[kp.maKhoaPhong];
  if (!tangPhu || tangPhu.length === 0) return [tangChinh];
  const tap = new Set<number>([tangChinh, ...tangPhu]);
  return Array.from(tap).sort((a, b) => a - b);
}

/**
 * Xác định tầng đặt máy thực tế của một máy tính (dùng chung cho hiển thị nhãn `| T1`
 * và lọc chính xác theo tầng đối với các đơn vị liên tầng trong cùng một `khoaPhongId`).
 */
export function layThuTuTangThucTeMay(
  item: { tenMay: string; tenPhong?: string | null; hostname: string },
  kp: Pick<KhoaPhongNode, 'maKhoaPhong' | 'tenTang'> | undefined,
): number | null {
  if (!kp) return null;
  const info = `${item.tenMay} ${item.tenPhong ?? ''} ${item.hostname}`.toLowerCase();
  if (kp.maKhoaPhong === 'PTCKT' && (info.includes('trực đêm') || info.includes('dem'))) {
    return 1;
  }
  if (
    kp.maKhoaPhong === 'PCNTT' &&
    (info.includes('bốc số') ||
      info.includes('thông tin') ||
      info.includes('kiosk') ||
      info.includes('mini'))
  ) {
    return 1;
  }
  if (kp.maKhoaPhong === 'QTM' && (info.includes('tầng 1') || info.includes('tiếp nhận'))) {
    return 1;
  }
  return layThuTuTangDonVi(kp);
}

export function dinhDangNhanTangNgan(thuTu: number): string {
  if (thuTu === THU_TU_KHU_NGOAI) return 'Ngoài trời';
  if (thuTu === 0) return 'Tầng hầm';
  return `T${thuTu}`;
}

export function dinhDangTenTangDayDu(thuTu: number): string {
  if (thuTu === THU_TU_KHU_NGOAI) return 'Khu ngoài trời';
  if (thuTu === 0) return 'Tầng hầm';
  return MO_TA_TANG_3D[thuTu]?.tenTangChuan ?? `Tầng ${thuTu}`;
}

export function taoTuyChonLocKhoa(
  khoaPhongList: KhoaPhongNode[],
  nhanTatCa = 'Tất cả',
  nhanNut = 'Khoa phòng',
): MacSelectOption[] {
  const options: MacSelectOption[] = [
    { value: '', label: nhanTatCa, triggerLabel: nhanNut },
  ];
  if (khoaPhongList.length === 0) return options;

  const byMa = new Map(khoaPhongList.map((k) => [k.maKhoaPhong, k]));

  let coNhomNhieuTang = false;
  const maDaGopTrongNhom = new Set<string>();
  for (const nhom of NHOM_KHOA_NHIEU_TANG) {
    const thanhPhan = nhom.maDonViThanhPhan
      .map((ma) => byMa.get(ma))
      .filter((k): k is KhoaPhongNode => Boolean(k));
    if (thanhPhan.length < 2) continue;

    for (const ma of nhom.maDonViThanhPhan) {
      maDaGopTrongNhom.add(ma);
    }

    options.push({
      value: taoGiaTriNhomKhoa(nhom.maNhom),
      label: nhom.tenKhoa,
      dividerBefore: !coNhomNhieuTang,
    });
    coNhomNhieuTang = true;
  }

  let daThemVachDonViLe = false;
  for (const k of khoaPhongList) {
    if (maDaGopTrongNhom.has(k.maKhoaPhong)) continue;
    options.push({
      value: k.id,
      label: boGhiChuNgoac(k.tenKhoaPhong),
      dividerBefore: !daThemVachDonViLe,
    });
    daThemVachDonViLe = true;
  }

  return options;
}

export function taoTuyChonLocTang(khoaPhongList: KhoaPhongNode[]): MacSelectOption[] {
  const tangSet = new Set<number>();
  for (const k of khoaPhongList) {
    tangSet.add(layThuTuTangDonVi(k));
  }
  const sorted = Array.from(tangSet).sort((a, b) => a - b);
  return [
    { value: '', label: 'Tất cả', triggerLabel: 'Tầng' },
    ...sorted.map((thuTu) => ({
      value: String(thuTu),
      label: dinhDangTenTangDayDu(thuTu),
    })),
  ];
}

export interface PhanBoTangTheoKhoa {
  thuTu: number;
  tenTang: string;
  nhanNgan: string;
  tongMay: number;
  donVi: KhoaPhongNode[];
}

export interface KetQuaLocKhoaVaTang {
  /** null = không lọc khoa/tầng (lấy toàn bộ); mảng rỗng = không có đơn vị giao nhau */
  khoaPhongIds: string[] | null;
  nhomDangChon: NhomKhoaNhieuTang | null;
  donViThuocKhoa: KhoaPhongNode[];
  cacTangCuaKhoa: PhanBoTangTheoKhoa[];
  tenKhoaHienThi: string | null;
  tenTangHienThi: string | null;
  /** Thứ tự tầng đang lọc (null nếu chọn "Tất cả tầng") */
  tangThuTu: number | null;
  /** true khi kết quả chứa đơn vị liên tầng cùng `khoaPhongId`, cần lọc tiếp theo tầng thực tế của từng máy */
  canLocTangTheoMay: boolean;
}

export function giaiMaLocKhoaVaTang(
  khoaPhongList: KhoaPhongNode[],
  chonKhoa: string,
  chonTang: string,
): KetQuaLocKhoaVaTang {
  const nhomDangChon = layNhomKhoaTuGiaTri(chonKhoa);
  const tangNum =
    chonTang !== '' && !Number.isNaN(Number(chonTang)) ? Number(chonTang) : null;
  const tenTangHienThi = tangNum !== null ? dinhDangTenTangDayDu(tangNum) : null;

  let donViThuocKhoa: KhoaPhongNode[] = [];
  let tenKhoaHienThi: string | null = null;

  if (nhomDangChon) {
    const maSet = new Set(nhomDangChon.maDonViThanhPhan);
    donViThuocKhoa = khoaPhongList.filter((k) => maSet.has(k.maKhoaPhong));
    tenKhoaHienThi = nhomDangChon.tenKhoa;
  } else if (chonKhoa) {
    const found = khoaPhongList.find((k) => k.id === chonKhoa);
    if (found) {
      donViThuocKhoa = [found];
      tenKhoaHienThi = boGhiChuNgoac(found.tenKhoaPhong);
    }
  }

  // Gom nhóm tất cả các tầng (kể cả tầng phụ của đơn vị liên tầng) để dựng dải chọn nhanh tầng
  const tangMap = new Map<number, KhoaPhongNode[]>();
  for (const dv of donViThuocKhoa) {
    for (const t of layCacThuTuTangCuaDonVi(dv)) {
      const list = tangMap.get(t) ?? [];
      if (!list.includes(dv)) list.push(dv);
      tangMap.set(t, list);
    }
  }
  const cacTangCuaKhoa: PhanBoTangTheoKhoa[] = Array.from(tangMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([thuTu, donVi]) => ({
      thuTu,
      tenTang: dinhDangTenTangDayDu(thuTu),
      nhanNgan: dinhDangNhanTangNgan(thuTu),
      tongMay: donVi.reduce((acc, k) => acc + k.tongMayTinh, 0),
      donVi,
    }));

  if (!chonKhoa && tangNum === null) {
    return {
      khoaPhongIds: null,
      nhomDangChon,
      donViThuocKhoa,
      cacTangCuaKhoa,
      tenKhoaHienThi,
      tenTangHienThi,
      tangThuTu: null,
      canLocTangTheoMay: false,
    };
  }

  // Khi danh sách khoa phòng chưa tải xong: nếu đang chọn trực tiếp 1 UUID thì vẫn lọc được ngay
  if (khoaPhongList.length === 0) {
    return {
      khoaPhongIds: chonKhoa && !nhomDangChon ? [chonKhoa] : null,
      nhomDangChon,
      donViThuocKhoa,
      cacTangCuaKhoa,
      tenKhoaHienThi,
      tenTangHienThi,
      tangThuTu: tangNum,
      canLocTangTheoMay: false,
    };
  }

  let tapKetQua = chonKhoa ? donViThuocKhoa : khoaPhongList;
  if (tangNum !== null) {
    tapKetQua = tapKetQua.filter((k) => layCacThuTuTangCuaDonVi(k).includes(tangNum));
  }

  const canLocTangTheoMay =
    tangNum !== null &&
    tapKetQua.some((k) => Boolean(TANG_PHU_DON_VI_LIEN_TANG[k.maKhoaPhong]?.length));

  return {
    khoaPhongIds: tapKetQua.map((k) => k.id),
    nhomDangChon,
    donViThuocKhoa,
    cacTangCuaKhoa,
    tenKhoaHienThi,
    tenTangHienThi,
    tangThuTu: tangNum,
    canLocTangTheoMay,
  };
}
