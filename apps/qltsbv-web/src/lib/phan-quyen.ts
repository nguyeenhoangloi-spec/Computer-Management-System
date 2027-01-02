import {
  MA_QUYEN,
  type ChiTietTuChoiQuyen,
  type MaQuyen,
  type NguoiDungHienTai,
  type PhamViDuLieu,
} from '@qltsbv/types';
import type { ApiClientError } from './api-client';
import { dinhDangNgayGio } from './format';
import {
  NHAN_PHAM_VI_DU_LIEU_HIEN_THI,
  NHOM_DIEU_HUONG,
  TEN_TRANG,
  chuanHoaTenNguoiDung,
  chuanHoaTenQuyen,
  chuanHoaTenVaiTro,
  layNhanNhomQuyen,
  layThongTinQuyenHienThi,
} from './thuat-ngu';

export interface DinhNghiaTrangQuyen {
  prefix: string;
  tenManHinh: string;
  quyenYeuCau: MaQuyen[];
}

export const DANH_SACH_TRANG_CO_QUYEN: DinhNghiaTrangQuyen[] = [
  { prefix: '/tong-quan', tenManHinh: TEN_TRANG.TONG_QUAN, quyenYeuCau: [MA_QUYEN.TONG_QUAN_XEM] },
  { prefix: '/giam-sat', tenManHinh: TEN_TRANG.GIAM_SAT, quyenYeuCau: [MA_QUYEN.TONG_QUAN_XEM] },
  { prefix: '/dich-vu-cntt', tenManHinh: TEN_TRANG.DICH_VU, quyenYeuCau: [MA_QUYEN.DICH_VU_CNTT_XEM] },
  {
    prefix: '/may-tinh/nhap-excel',
    tenManHinh: `${TEN_TRANG.MAY_TINH} › ${TEN_TRANG.MAY_TINH_NHAP_EXCEL}`,
    quyenYeuCau: [MA_QUYEN.TAI_SAN_NHAP_DU_LIEU],
  },
  { prefix: '/may-tinh', tenManHinh: TEN_TRANG.MAY_TINH, quyenYeuCau: [MA_QUYEN.MAY_TINH_XEM] },
  { prefix: '/tai-san', tenManHinh: TEN_TRANG.TAI_SAN, quyenYeuCau: [MA_QUYEN.TAI_SAN_XEM] },
  {
    prefix: '/thiet-bi-cntt',
    tenManHinh: TEN_TRANG.THIET_BI_CNTT,
    quyenYeuCau: [MA_QUYEN.THIET_BI_CNTT_XEM],
  },
  { prefix: '/nhom-tai-san', tenManHinh: TEN_TRANG.NHOM_TAI_SAN, quyenYeuCau: [MA_QUYEN.TAI_SAN_XEM] },
  { prefix: '/khoa-phong', tenManHinh: TEN_TRANG.KHOA_PHONG, quyenYeuCau: [MA_QUYEN.KHOA_PHONG_XEM] },
  { prefix: '/vi-tri', tenManHinh: TEN_TRANG.VI_TRI, quyenYeuCau: [MA_QUYEN.KHOA_PHONG_XEM] },
  {
    prefix: '/quan-tri/nguoi-dung',
    tenManHinh: `${NHOM_DIEU_HUONG.QUAN_TRI} › ${TEN_TRANG.NGUOI_DUNG}`,
    quyenYeuCau: [MA_QUYEN.NGUOI_DUNG_QUAN_LY],
  },
  {
    prefix: '/quan-tri/vai-tro',
    tenManHinh: `${NHOM_DIEU_HUONG.QUAN_TRI} › ${TEN_TRANG.VAI_TRO}`,
    quyenYeuCau: [MA_QUYEN.VAI_TRO_QUAN_LY],
  },
  {
    prefix: '/quan-tri/phan-quyen',
    tenManHinh: `${NHOM_DIEU_HUONG.QUAN_TRI} › ${TEN_TRANG.PHAN_QUYEN}`,
    quyenYeuCau: [MA_QUYEN.VAI_TRO_QUAN_LY],
  },
  {
    prefix: '/quan-tri/nhat-ky',
    tenManHinh: `${NHOM_DIEU_HUONG.QUAN_TRI} › ${TEN_TRANG.NHAT_KY}`,
    quyenYeuCau: [MA_QUYEN.NHAT_KY_XEM],
  },
  {
    prefix: '/quan-tri/cau-hinh',
    tenManHinh: `${NHOM_DIEU_HUONG.QUAN_TRI} › ${TEN_TRANG.CAU_HINH}`,
    quyenYeuCau: [MA_QUYEN.CAU_HINH_QUAN_LY],
  },
  { prefix: '/thong-bao', tenManHinh: TEN_TRANG.THONG_BAO, quyenYeuCau: [] },
  { prefix: '/ho-so', tenManHinh: TEN_TRANG.HO_SO, quyenYeuCau: [] },
];

const THU_TU_TRANG_MAC_DINH: Array<{ href: string; quyen: MaQuyen }> = [
  { href: '/tong-quan', quyen: MA_QUYEN.TONG_QUAN_XEM },
  { href: '/may-tinh', quyen: MA_QUYEN.MAY_TINH_XEM },
  { href: '/tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
  { href: '/thiet-bi-cntt', quyen: MA_QUYEN.THIET_BI_CNTT_XEM },
  { href: '/dich-vu-cntt', quyen: MA_QUYEN.DICH_VU_CNTT_XEM },
  { href: '/khoa-phong', quyen: MA_QUYEN.KHOA_PHONG_XEM },
  { href: '/vi-tri', quyen: MA_QUYEN.KHOA_PHONG_XEM },
  { href: '/nhom-tai-san', quyen: MA_QUYEN.TAI_SAN_XEM },
  { href: '/quan-tri/nguoi-dung', quyen: MA_QUYEN.NGUOI_DUNG_QUAN_LY },
  { href: '/quan-tri/phan-quyen', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
  { href: '/quan-tri/vai-tro', quyen: MA_QUYEN.VAI_TRO_QUAN_LY },
  { href: '/quan-tri/nhat-ky', quyen: MA_QUYEN.NHAT_KY_XEM },
  { href: '/quan-tri/cau-hinh', quyen: MA_QUYEN.CAU_HINH_QUAN_LY },
];

export function timTrangMacDinhChoPhep(nguoiDung?: NguoiDungHienTai | null): string {
  if (!nguoiDung) return '/tong-quan';
  const found = THU_TU_TRANG_MAC_DINH.find((item) => nguoiDung.quyen.includes(item.quyen));
  return found?.href ?? '/ho-so';
}

export function timTenManHinhTheoDuongDan(pathname: string): string {
  const sorted = [...DANH_SACH_TRANG_CO_QUYEN].sort((a, b) => b.prefix.length - a.prefix.length);
  const found = sorted.find(
    (item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
  );
  if (found) {
    if (found.prefix === '/may-tinh' && pathname !== '/may-tinh') {
      return `${TEN_TRANG.MAY_TINH} › ${TEN_TRANG.MAY_TINH_CHI_TIET}`;
    }
    return found.tenManHinh;
  }
  return pathname || 'QLHT-IT';
}

export interface ThongTinTuChoiHienThi {
  maLoi: string;
  thongDiep: string;
  loaiTuChoi: ChiTietTuChoiQuyen['loaiTuChoi'];
  duongDanTrang: string;
  tenManHinh: string;
  tenChucNang: string;
  duongDanApi?: string;
  phuongThuc?: string;
  quyenThieu: Array<{
    maQuyen: string;
    tenQuyen: string;
    nhomQuyen: string;
    tenNhomQuyen: string;
  }>;
  phamViHienTai?: PhamViDuLieu;
  khoaPhongPhamVi?: string[];
  coSoPhamVi?: string[];
  doiTuongBiChan?: string;
  taiKhoan?: {
    tenDangNhap: string;
    hoTen: string;
    vaiTro: Array<{ maVaiTro: string; tenVaiTro: string }>;
  };
  duongDanQuanTriVaiTro?: string;
  duongDanQuanTriNguoiDung?: string;
  requestId?: string;
  thoiDiem: string;
}

export function layDuongDanHienTai(): string {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}`;
}

export function taoThongTinTuChoiTuClient(params: {
  quyenYeuCau: Array<MaQuyen | string>;
  tenChucNang?: string;
  duongDanTrang?: string;
  nguoiDung?: NguoiDungHienTai | null;
  thongDiep?: string;
}): ThongTinTuChoiHienThi {
  const duongDanTrang = params.duongDanTrang ?? layDuongDanHienTai();
  const pathname = duongDanTrang.split('?')[0] ?? '/';
  const tenManHinh = timTenManHinhTheoDuongDan(pathname);
  const userPerms = new Set(params.nguoiDung?.quyen ?? []);
  const missingCodes = params.quyenYeuCau.filter((q) => !userPerms.has(q));
  const effectiveCodes = missingCodes.length > 0 ? missingCodes : params.quyenYeuCau;

  const quyenThieu = effectiveCodes.map((ma) => {
    const info = layThongTinQuyenHienThi(ma);
    return {
      maQuyen: info.maQuyen,
      tenQuyen: info.tenQuyen,
      nhomQuyen: info.nhomQuyen,
      tenNhomQuyen: info.tenNhomQuyen,
    };
  });

  const firstPerm = quyenThieu[0];
  const firstRole = params.nguoiDung?.vaiTro[0]?.maVaiTro;

  let duongDanQuanTriVaiTro: string | undefined;
  let duongDanQuanTriNguoiDung: string | undefined;

  if (firstPerm) {
    const qsVt = new URLSearchParams({ quyen: firstPerm.maQuyen });
    if (firstRole) qsVt.set('vaiTro', firstRole);
    duongDanQuanTriVaiTro = `/quan-tri/phan-quyen?${qsVt.toString()}`;

    if (params.nguoiDung?.tenDangNhap) {
      const qsNd = new URLSearchParams({
        timKiem: params.nguoiDung.tenDangNhap,
        moPhanQuyen: firstPerm.maQuyen,
      });
      duongDanQuanTriNguoiDung = `/quan-tri/nguoi-dung?${qsNd.toString()}`;
    }
  }

  return {
    maLoi: 'KHONG_CO_QUYEN',
    thongDiep:
      params.thongDiep ??
      (firstPerm
        ? `Tài khoản hiện tại chưa được cấp quyền "${firstPerm.tenQuyen}".`
        : 'Tài khoản hiện tại không có quyền thực hiện chức năng này.'),
    loaiTuChoi: 'THIEU_QUYEN',
    duongDanTrang,
    tenManHinh,
    tenChucNang: params.tenChucNang ?? firstPerm?.tenQuyen ?? tenManHinh,
    quyenThieu,
    phamViHienTai: params.nguoiDung?.phamViDuLieu,
    khoaPhongPhamVi: params.nguoiDung?.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
    coSoPhamVi: params.nguoiDung?.coSoPhamVi?.map((c) => c.tenCoSo),
    taiKhoan: params.nguoiDung
      ? {
          tenDangNhap: params.nguoiDung.tenDangNhap,
          hoTen: params.nguoiDung.hoTen,
          vaiTro: params.nguoiDung.vaiTro.map((v) => ({
            maVaiTro: v.maVaiTro,
            tenVaiTro: v.tenVaiTro,
          })),
        }
      : undefined,
    duongDanQuanTriVaiTro,
    duongDanQuanTriNguoiDung,
    thoiDiem: new Date().toISOString(),
  };
}

export function taoThongTinTuChoiTuApiError(
  err: ApiClientError,
  nguoiDung?: NguoiDungHienTai | null,
  duongDanTrang?: string,
): ThongTinTuChoiHienThi {
  const ct = (err.chiTiet ?? {}) as Partial<ChiTietTuChoiQuyen>;
  const path = duongDanTrang ?? layDuongDanHienTai();
  const pathname = path.split('?')[0] ?? '/';
  const tenManHinh = timTenManHinhTheoDuongDan(pathname);

  const quyenThieu =
    Array.isArray(ct.quyenThieu) && ct.quyenThieu.length > 0
      ? ct.quyenThieu.map((q) => ({
          ...q,
          tenQuyen: chuanHoaTenQuyen(q.tenQuyen, q.maQuyen),
          tenNhomQuyen: layNhanNhomQuyen(q.nhomQuyen),
        }))
      : Array.isArray(ct.quyenYeuCau)
        ? ct.quyenYeuCau.map((ma) => {
            const info = layThongTinQuyenHienThi(ma);
            return {
              maQuyen: info.maQuyen,
              tenQuyen: info.tenQuyen,
              nhomQuyen: info.nhomQuyen,
              tenNhomQuyen: info.tenNhomQuyen,
            };
          })
        : [];

  return {
    maLoi: err.maLoi || 'KHONG_CO_QUYEN',
    thongDiep: err.message || 'Bạn không có quyền thực hiện thao tác này.',
    loaiTuChoi:
      ct.loaiTuChoi ??
      (err.maLoi === 'NGOAI_PHAM_VI_DU_LIEU' ? 'PHAM_VI_DU_LIEU' : 'THIEU_QUYEN'),
    duongDanTrang: path,
    tenManHinh,
    tenChucNang: ct.tenChucNang ?? quyenThieu[0]?.tenQuyen ?? tenManHinh,
    duongDanApi: ct.duongDanApi,
    phuongThuc: ct.phuongThuc,
    quyenThieu,
    phamViHienTai: ct.phamViHienTai ?? nguoiDung?.phamViDuLieu,
    khoaPhongPhamVi:
      ct.khoaPhongPhamVi ?? nguoiDung?.khoaPhongPhamVi.map((k) => k.tenKhoaPhong),
    coSoPhamVi: ct.coSoPhamVi ?? nguoiDung?.coSoPhamVi?.map((c) => c.tenCoSo),
    doiTuongBiChan: ct.doiTuongBiChan,
    taiKhoan:
      ct.taiKhoan ??
      (nguoiDung
        ? {
            tenDangNhap: nguoiDung.tenDangNhap,
            hoTen: nguoiDung.hoTen,
            vaiTro: nguoiDung.vaiTro.map((v) => ({
              maVaiTro: v.maVaiTro,
              tenVaiTro: v.tenVaiTro,
            })),
          }
        : undefined),
    duongDanQuanTriVaiTro: ct.duongDanQuanTriVaiTro,
    duongDanQuanTriNguoiDung: ct.duongDanQuanTriNguoiDung,
    requestId: err.requestId,
    thoiDiem: ct.thoiDiem ?? new Date().toISOString(),
  };
}

export function moTaPhamVi(
  phamVi?: PhamViDuLieu,
  khoaPhong?: string[],
  coSo?: string[],
): string {
  if (!phamVi) return 'Chưa xác định';
  const nhan = NHAN_PHAM_VI_DU_LIEU_HIEN_THI[phamVi] ?? phamVi;
  if (phamVi === 'TOAN_BENH_VIEN') return nhan;
  if (phamVi === 'THEO_CO_SO') {
    return coSo && coSo.length > 0 ? `${nhan}: ${coSo.join(', ')}` : `${nhan} — Chưa gán cơ sở`;
  }
  return khoaPhong && khoaPhong.length > 0
    ? `${nhan}: ${khoaPhong.join(', ')}`
    : `${nhan} — Chưa gán khoa phòng`;
}

export interface ThanhPhanThongBaoNgan {
  diemChan: string;
  loaiQuyen: string;
  chucNang: string;
  cauDayDu: string;
}

export function taoThanhPhanThongBaoNgan(info: ThongTinTuChoiHienThi): ThanhPhanThongBaoNgan {
  const laPhamVi = info.loaiTuChoi === 'PHAM_VI_DU_LIEU';
  const diemChan =
    laPhamVi && info.doiTuongBiChan
      ? `${info.tenManHinh} · ${info.doiTuongBiChan}`
      : info.tenManHinh;

  const loaiQuyen = laPhamVi
    ? 'Phạm vi dữ liệu'
    : info.quyenThieu.length > 0
      ? info.quyenThieu.map((q) => q.tenNhomQuyen).join(', ')
      : 'Phân quyền hệ thống';

  const chucNang = laPhamVi
    ? 'Truy cập dữ liệu ngoài phạm vi được gán'
    : info.quyenThieu.length > 0
      ? info.quyenThieu.map((q) => q.tenQuyen).join(', ')
      : info.tenChucNang;

  const cauDayDu = laPhamVi
    ? `Tài khoản không thuộc phạm vi dữ liệu được phép truy cập tại ${diemChan}.`
    : `Tài khoản chưa được cấp quyền thực hiện "${chucNang}" tại mục ${diemChan}.`;
  return { diemChan, loaiQuyen, chucNang, cauDayDu };
}

export function taoNoiDungGuiAdmin(info: ThongTinTuChoiHienThi, origin?: string): string {
  const base = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const tomTat = taoThanhPhanThongBaoNgan(info);
  const dong: string[] = [
    '[QLHT-IT — YÊU CẦU MỞ PHÂN QUYỀN]',
    tomTat.cauDayDu,
    `• Thời điểm: ${dinhDangNgayGio(info.thoiDiem)}`,
  ];

  if (info.taiKhoan) {
    const vaiTroStr =
      info.taiKhoan.vaiTro
        .map((v) => `${chuanHoaTenVaiTro(v.tenVaiTro, v.maVaiTro)} (${v.maVaiTro})`)
        .join(', ') || 'Chưa gán';
    dong.push(
      `• Tài khoản: ${chuanHoaTenNguoiDung(info.taiKhoan.hoTen)} (${info.taiKhoan.tenDangNhap})`,
    );
    dong.push(`• Vai trò hiện tại: ${vaiTroStr}`);
  }

  dong.push(
    `• Phạm vi dữ liệu: ${moTaPhamVi(info.phamViHienTai, info.khoaPhongPhamVi, info.coSoPhamVi)}`,
  );
  dong.push(`• Màn hình / Đường dẫn bị chặn: ${info.tenManHinh} — ${base}${info.duongDanTrang}`);
  dong.push(`• Chức năng yêu cầu: ${info.tenChucNang}`);

  if (info.duongDanApi) {
    dong.push(`• Yêu cầu bị từ chối: ${info.phuongThuc ?? 'GET'} ${info.duongDanApi}`);
  }

  if (info.quyenThieu.length > 0) {
    const listStr = info.quyenThieu
      .map((q) => `${q.tenQuyen} (${q.maQuyen} — Nhóm: ${q.tenNhomQuyen})`)
      .join('; ');
    dong.push(`• Quyền cần cấp: ${listStr}`);
  } else if (info.doiTuongBiChan) {
    dong.push(`• Đối tượng ngoài phạm vi: ${info.doiTuongBiChan}`);
  }

  if (info.duongDanQuanTriNguoiDung) {
    dong.push(`• Liên kết cấp quyền riêng cho tài khoản: ${base}${info.duongDanQuanTriNguoiDung}`);
  }
  if (info.duongDanQuanTriVaiTro) {
    dong.push(`• Liên kết cấp quyền cho vai trò: ${base}${info.duongDanQuanTriVaiTro}`);
  }
  if (info.requestId) {
    dong.push(`• Mã tra cứu: ${info.requestId}`);
  }

  return dong.join('\n');
}

type LangNgheTuChoi = (info: ThongTinTuChoiHienThi) => void;
const tapLangNgheTuChoi = new Set<LangNgheTuChoi>();

export function phatSuKienTuChoiQuyen(info: ThongTinTuChoiHienThi): void {
  for (const fn of tapLangNgheTuChoi) {
    fn(info);
  }
}

export function dangKySuKienTuChoiQuyen(listener: LangNgheTuChoi): () => void {
  tapLangNgheTuChoi.add(listener);
  return () => {
    tapLangNgheTuChoi.delete(listener);
  };
}
