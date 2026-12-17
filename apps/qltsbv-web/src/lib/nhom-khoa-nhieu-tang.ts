import type { KhoaPhongNode } from '@qltsbv/types';
import {
  MO_TA_TANG_3D,
  THU_TU_KHU_NGOAI,
  layThuTuTangChuan,
} from '@/components/so-do/bo-cuc-khong-gian-3d';
import type { MacSelectOption } from '@/components/ui/mac-select';
import { boGhiChuNgoac, dinhDangSo } from '@/lib/format';

export const TIEN_TO_NHOM_KHOA = 'nhom:';
export const UUID_KHONG_KHOP = '00000000-0000-0000-0000-000000000000';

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
    tenKhoa: 'Phòng Chăm sóc khách hàng',
    maDonViThanhPhan: ['QHD', 'PCSKH'],
    tuKhoaTim: ['cham soc khach hang', 'cskh', 'pcskh', 'huong dan', 'quay huong dan'],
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

export function dinhDangNhanTangNgan(thuTu: number): string {
  if (thuTu === THU_TU_KHU_NGOAI) return 'Ngoài';
  if (thuTu === 0) return 'Hầm';
  return `T${thuTu}`;
}

export function dinhDangTenTangDayDu(thuTu: number): string {
  if (thuTu === THU_TU_KHU_NGOAI) return 'Khu ngoài trời';
  if (thuTu === 0) return 'Tầng Hầm';
  return MO_TA_TANG_3D[thuTu]?.tenTangChuan ?? `Tầng ${thuTu}`;
}

export function taoTuyChonLocKhoa(
  khoaPhongList: KhoaPhongNode[],
  nhanTatCa = 'Tất cả khoa / đơn vị',
): MacSelectOption[] {
  const options: MacSelectOption[] = [{ value: '', label: nhanTatCa }];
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

    const tangSet = Array.from(new Set(thanhPhan.map((k) => layThuTuTangDonVi(k)))).sort(
      (a, b) => a - b,
    );
    const nhanTang = tangSet.map(dinhDangNhanTangNgan).join(', ');
    const tongMay = thanhPhan.reduce((acc, k) => acc + k.tongMayTinh, 0);

    options.push({
      value: taoGiaTriNhomKhoa(nhom.maNhom),
      label: nhom.tenKhoa,
      meta: `${nhanTang} | ${dinhDangSo(tongMay)}`,
      dividerBefore: !coNhomNhieuTang,
    });
    coNhomNhieuTang = true;
  }

  let daThemVachDonViLe = false;
  for (const k of khoaPhongList) {
    if (maDaGopTrongNhom.has(k.maKhoaPhong)) continue;
    const thuTu = layThuTuTangDonVi(k);
    const nhanTang =
      k.maKhoaPhong === 'PCNTT'
        ? 'T1, T2'
        : k.maKhoaPhong === 'QTM'
          ? 'T1, T7'
          : dinhDangNhanTangNgan(thuTu);
    options.push({
      value: k.id,
      label: boGhiChuNgoac(k.tenKhoaPhong),
      meta: `${nhanTang} | ${dinhDangSo(k.tongMayTinh)}`,
      dividerBefore: !daThemVachDonViLe,
    });
    daThemVachDonViLe = true;
  }

  return options;
}

export function taoTuyChonLocTang(khoaPhongList: KhoaPhongNode[]): MacSelectOption[] {
  const map = new Map<number, number>();
  for (const k of khoaPhongList) {
    const thuTu = layThuTuTangDonVi(k);
    map.set(thuTu, (map.get(thuTu) ?? 0) + k.tongMayTinh);
  }
  const sorted = Array.from(map.entries()).sort(([a], [b]) => a - b);
  return [
    { value: '', label: 'Tất cả tầng' },
    ...sorted.map(([thuTu, tongMay]) => ({
      value: String(thuTu),
      label: dinhDangTenTangDayDu(thuTu),
      meta: dinhDangSo(tongMay),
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

  // Gom nhóm tầng của khoa đang chọn (trước khi cắt theo bộ lọc tầng) để hiển thị chip chuyển nhanh
  const tangMap = new Map<number, KhoaPhongNode[]>();
  for (const dv of donViThuocKhoa) {
    const t = layThuTuTangDonVi(dv);
    const list = tangMap.get(t) ?? [];
    list.push(dv);
    tangMap.set(t, list);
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
    };
  }

  let tapKetQua = chonKhoa ? donViThuocKhoa : khoaPhongList;
  if (tangNum !== null) {
    tapKetQua = tapKetQua.filter((k) => layThuTuTangDonVi(k) === tangNum);
  }

  return {
    khoaPhongIds: tapKetQua.map((k) => k.id),
    nhomDangChon,
    donViThuocKhoa,
    cacTangCuaKhoa,
    tenKhoaHienThi,
    tenTangHienThi,
  };
}
