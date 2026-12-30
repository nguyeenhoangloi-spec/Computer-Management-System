import {
  CHE_DO_GUI_GMAIL,
  KIEU_TRUONG_DICH_VU_CNTT,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  MA_MAU_EMAIL_NHAC_HAN,
  NGUON_NHAC_HAN_GMAIL,
  PHAM_VI_DICH_VU_CNTT,
  TINH_TRANG_THU_HOI_DV,
  TONE_CANH_BAO_HAN,
  TRANG_THAI_GUI_GMAIL,
  TRANG_THAI_LAM_VIEC_NV,
  type BanGhiGuiGmailDto,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatDanhMucDichVuDto,
  type CapNhatDichVuHeThongDto,
  type CapNhatNhanVienDichVuDto,
  type CapNhatSmtpDto,
  type CapNhatThuHoiDichVuDto,
  type CauHinhNhacHanDto,
  type CheDoGuiGmail,
  type DanhDauNghiViecDto,
  type DichVuCnttTongHopDto,
  type DichVuHeThongDto,
  type DichVuNhanVienDto,
  type DinhNghiaDichVuDto,
  type DinhNghiaTruongDichVuDto,
  type DoiTrangThaiDanhMucDto,
  type GiaHanDichVuDto,
  type GioiTinhNhanVien,
  type GuiNhacGmailDto,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type KetQuaXemTruocMauEmailDto,
  type KhoaPhongNode,
  type KiemTraSmtpDto,
  type KieuTruongDichVuCntt,
  type LichSuGiaHanDichVuDto,
  type LuuDichVuNhanVienDto,
  type MaMauEmailNhacHan,
  type MauEmailNhacHanDto,
  type MocCanhBaoHanDto,
  type MucGuiNhacGmailDto,
  type NguonCauHinhSmtp,
  type NguonNhacHanGmail,
  type NhanVienDichVuDto,
  type PhamViDichVuCntt,
  type TaoDanhMucDichVuDto,
  type TaoDichVuHeThongDto,
  type TaoNhanVienDichVuDto,
  type TinhTrangThuHoiDv,
  type ToneCanhBaoHan,
  type TrangThaiGuiGmail,
  type TrangThaiLamViecNv,
  type TrangThaiSmtpDto,
  type XemTruocMauEmailDto,
} from '@qltsbv/types';
import { dinhDangSo } from '@/lib/format';

/* ============================================================================
 * Kiểu dữ liệu đồng bộ 100% với @qltsbv/types cho Quản lý Dịch vụ CNTT
 * - Không chứa dữ liệu mẫu, tên nhân sự hay tên miền hardcode
 * - Cung cấp các hàm tính toán thuần phía client (thời hạn, cảnh báo, thu hồi, khoa phòng)
 * ============================================================================ */

export {
  CHE_DO_GUI_GMAIL,
  KIEU_TRUONG_DICH_VU_CNTT,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  MA_MAU_EMAIL_NHAC_HAN,
  NGUON_NHAC_HAN_GMAIL,
  PHAM_VI_DICH_VU_CNTT,
  TINH_TRANG_THU_HOI_DV,
  TONE_CANH_BAO_HAN,
  TRANG_THAI_GUI_GMAIL,
  TRANG_THAI_LAM_VIEC_NV,
};

export type {
  BanGhiGuiGmailDto,
  CapNhatCauHinhNhacHanDto,
  CapNhatDanhMucDichVuDto,
  CapNhatDichVuHeThongDto,
  CapNhatNhanVienDichVuDto,
  CapNhatSmtpDto,
  CapNhatThuHoiDichVuDto,
  CauHinhNhacHanDto,
  CheDoGuiGmail,
  DanhDauNghiViecDto,
  DichVuCnttTongHopDto,
  DichVuHeThongDto,
  DichVuNhanVienDto,
  DinhNghiaDichVuDto,
  DinhNghiaTruongDichVuDto,
  DoiTrangThaiDanhMucDto,
  GiaHanDichVuDto,
  GioiTinhNhanVien,
  GuiNhacGmailDto,
  KetQuaGuiNhacGmailDto,
  KetQuaKiemTraSmtpDto,
  KetQuaXemTruocMauEmailDto,
  KhoaPhongNode,
  KiemTraSmtpDto,
  KieuTruongDichVuCntt,
  LichSuGiaHanDichVuDto,
  LuuDichVuNhanVienDto,
  MaMauEmailNhacHan,
  MauEmailNhacHanDto,
  MocCanhBaoHanDto,
  MucGuiNhacGmailDto,
  NguonCauHinhSmtp,
  NguonNhacHanGmail,
  NhanVienDichVuDto,
  PhamViDichVuCntt,
  TaoDanhMucDichVuDto,
  TaoDichVuHeThongDto,
  TaoNhanVienDichVuDto,
  TinhTrangThuHoiDv,
  ToneCanhBaoHan,
  TrangThaiGuiGmail,
  TrangThaiLamViecNv,
  TrangThaiSmtpDto,
  XemTruocMauEmailDto,
};

export type LoaiDichVuCntt = string;
export type PhamViDichVu = PhamViDichVuCntt;
export type KieuTruongDichVu = KieuTruongDichVuCntt;
export type TrangThaiLamViec = TrangThaiLamViecNv;
export type TinhTrangThuHoi = TinhTrangThuHoiDv;

export type DinhNghiaTruongDichVu = DinhNghiaTruongDichVuDto;
export type DinhNghiaDichVu = DinhNghiaDichVuDto;
export type LichSuGiaHan = LichSuGiaHanDichVuDto;
export type DichVuNhanVien = DichVuNhanVienDto;
export type NhanVienDichVu = NhanVienDichVuDto;
export type DichVuHeThong = DichVuHeThongDto;
export type MocCanhBaoHan = MocCanhBaoHanDto;
export type CauHinhNhacHan = CauHinhNhacHanDto;
export type TrangThaiSmtp = TrangThaiSmtpDto;
export type BanGhiGuiGmail = BanGhiGuiGmailDto;
export type DichVuCnttStoreData = DichVuCnttTongHopDto;

export type TrangThaiDichVu =
  | 'DANG_HOAT_DONG'
  | 'SAP_HET_HAN'
  | 'DA_HET_HAN'
  | 'CHUA_CAP'
  | 'CHUA_KICH_HOAT'
  | 'DA_THU_HOI';

export interface KetQuaMucCanhBaoHan {
  mocId: string;
  nhan: string;
  tone: ToneCanhBaoHan;
  guiGmail: boolean;
  moTaThongBao: string;
  dotColor: string;
  textColor: string;
  bgColor: string;
}

/* ============================================================================
 * Hằng số & siêu dữ liệu màu sắc (dùng biến token trong packages/ui/src/tokens.css)
 * ============================================================================ */

export const NGUONG_SAP_HET_HAN_NGAY = 30;

export const MAU_TONE_CANH_BAO: Record<
  ToneCanhBaoHan,
  { dotColor: string; textColor: string; bgColor: string }
> = {
  green: {
    dotColor: 'var(--svc-active-dot)',
    textColor: 'var(--success)',
    bgColor: 'var(--svc-active-bg)',
  },
  blue: {
    dotColor: 'var(--svc-upcoming-dot)',
    textColor: 'var(--info)',
    bgColor: 'var(--svc-upcoming-bg)',
  },
  yellow: {
    dotColor: 'var(--svc-expiring-dot)',
    textColor: 'var(--warning)',
    bgColor: 'var(--svc-expiring-bg)',
  },
  orange: {
    dotColor: 'var(--svc-inactive-dot)',
    textColor: 'var(--warning)',
    bgColor: 'var(--svc-inactive-bg)',
  },
  red: {
    dotColor: 'var(--svc-expired-dot)',
    textColor: 'var(--error)',
    bgColor: 'var(--svc-expired-bg)',
  },
};

export const CAU_HINH_NHAC_HAN_MAC_DINH: CauHinhNhacHan = {
  batNhacGmailTuDong: false,
  emailNhanMacDinh: [],
  gioGuiHangNgay: '08:00',
  guiToiGmailNhanVien: true,
  mocCanhBao: [
    {
      id: 'moc-0',
      soNgayToiDa: 0,
      nhan: 'Hết hạn',
      tone: 'red',
      guiGmail: true,
    },
    {
      id: 'moc-3',
      soNgayToiDa: 3,
      nhan: 'Khẩn cấp',
      tone: 'red',
      guiGmail: true,
    },
    {
      id: 'moc-7',
      soNgayToiDa: 7,
      nhan: 'Sắp hết hạn',
      tone: 'orange',
      guiGmail: true,
    },
    {
      id: 'moc-15',
      soNgayToiDa: 15,
      nhan: 'Cần gia hạn',
      tone: 'yellow',
      guiGmail: true,
    },
    {
      id: 'moc-30',
      soNgayToiDa: 30,
      nhan: 'Sắp đến hạn',
      tone: 'blue',
      guiGmail: true,
    },
  ],
};

export interface ThongTinTrangThaiDichVuMeta {
  ma: TrangThaiDichVu;
  nhan: string;
  nhanNgan: string;
  moTa: string;
  dotColor: string;
  dotBorderColor?: string;
  textColor: string;
  bgColor: string;
}

export const THONG_TIN_TRANG_THAI_DICH_VU: Record<TrangThaiDichVu, ThongTinTrangThaiDichVuMeta> = {
  DANG_HOAT_DONG: {
    ma: 'DANG_HOAT_DONG',
    nhan: 'Đang hoạt động',
    nhanNgan: 'Hoạt động',
    moTa: 'Đã cấp, đã kích hoạt và còn thời hạn sử dụng ổn định.',
    dotColor: 'var(--svc-active-dot)',
    textColor: 'var(--success)',
    bgColor: 'var(--svc-active-bg)',
  },
  SAP_HET_HAN: {
    ma: 'SAP_HET_HAN',
    nhan: 'Sắp hết hạn',
    nhanNgan: 'Sắp hết hạn',
    moTa: 'Đang nằm trong ngưỡng cảnh báo gia hạn, cần chủ động xử lý.',
    dotColor: 'var(--svc-expiring-dot)',
    textColor: 'var(--warning)',
    bgColor: 'var(--svc-expiring-bg)',
  },
  DA_HET_HAN: {
    ma: 'DA_HET_HAN',
    nhan: 'Đã hết hạn',
    nhanNgan: 'Hết hạn',
    moTa: 'Đã đến hoặc quá ngày hết hạn sử dụng, cần gia hạn ngay hoặc khóa.',
    dotColor: 'var(--svc-expired-dot)',
    textColor: 'var(--error)',
    bgColor: 'var(--svc-expired-bg)',
  },
  CHUA_CAP: {
    ma: 'CHUA_CAP',
    nhan: 'Chưa được cấp',
    nhanNgan: 'Chưa cấp',
    moTa: 'Nhân viên chưa được cấp tài khoản hoặc bản quyền dịch vụ này.',
    dotColor: 'var(--svc-unassigned-dot)',
    dotBorderColor: 'var(--svc-unassigned-dot-border)',
    textColor: 'var(--text-primary)',
    bgColor: 'var(--svc-unassigned-bg)',
  },
  CHUA_KICH_HOAT: {
    ma: 'CHUA_KICH_HOAT',
    nhan: 'Chưa kích hoạt',
    nhanNgan: 'Chưa kích hoạt',
    moTa: 'Đã cấp phát nhưng chưa hoàn tất kích hoạt hoặc đăng nhập lần đầu.',
    dotColor: 'var(--svc-inactive-dot)',
    textColor: 'var(--warning)',
    bgColor: 'var(--svc-inactive-bg)',
  },
  DA_THU_HOI: {
    ma: 'DA_THU_HOI',
    nhan: 'Đã thu hồi',
    nhanNgan: 'Đã thu hồi',
    moTa: 'Đã khóa tài khoản hoặc thu hồi bản quyền/chứng thư số.',
    dotColor: 'var(--svc-revoked-dot)',
    dotBorderColor: 'var(--svc-revoked-dot-border)',
    textColor: 'var(--text-primary)',
    bgColor: 'var(--svc-revoked-bg)',
  },
};

export const NHAN_TINH_TRANG_THU_HOI: Record<TinhTrangThuHoi, string> = {
  KHONG_AP_DUNG: 'Không áp dụng',
  CHUA_THU_HOI: 'Chưa thu hồi',
  DANG_THU_HOI: 'Đang thu hồi',
  DA_THU_HOI: 'Đã thu hồi',
};

export const NHAN_TRANG_THAI_GUI_GMAIL: Record<
  TrangThaiGuiGmail,
  { nhan: string; tone: ToneCanhBaoHan }
> = {
  THANH_CONG: { nhan: 'Đã gửi', tone: 'green' },
  THAT_BAI: { nhan: 'Thất bại', tone: 'red' },
};

export const NHAN_CHE_DO_GUI_GMAIL: Record<CheDoGuiGmail, string> = {
  TU_DONG: 'Tự động',
  THU_CONG: 'Thủ công',
  KIEM_TRA: 'Gửi thử',
};

/* ============================================================================
 * Tiện ích ngày tháng & tính toán lịch dương chính xác
 * ============================================================================ */

const MS_MOI_NGAY = 24 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function layNgayHomNayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseNgayThanhPhan(
  isoDate: string | null | undefined,
): { year: number; month: number; day: number } | null {
  if (!isoDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function soNgayTrongThang(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function parseNgayUtc(isoDate: string): number | null {
  const parts = parseNgayThanhPhan(isoDate);
  if (!parts) return null;
  const ts = Date.UTC(parts.year, parts.month - 1, parts.day);
  return Number.isFinite(ts) ? ts : null;
}

export function congNamIso(baseIso: string, soNam: number): string {
  const parts = parseNgayThanhPhan(baseIso);
  if (!parts) return baseIso;
  const nextYear = parts.year + soNam;
  const maxDay = soNgayTrongThang(nextYear, parts.month);
  const nextDay = Math.min(parts.day, maxDay);
  return `${String(nextYear).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`;
}

function tinhChenhLechLich(
  tuIso: string,
  denIso: string,
): { nam: number; thang: number; ngay: number } | null {
  const tu = parseNgayThanhPhan(tuIso);
  const den = parseNgayThanhPhan(denIso);
  if (!tu || !den) return null;

  let nam = den.year - tu.year;
  let thang = den.month - tu.month;
  let ngay = den.day - tu.day;

  if (ngay < 0) {
    thang -= 1;
    const prevMonth = den.month === 1 ? 12 : den.month - 1;
    const prevYear = den.month === 1 ? den.year - 1 : den.year;
    ngay += soNgayTrongThang(prevYear, prevMonth);
  }
  if (thang < 0) {
    nam -= 1;
    thang += 12;
  }
  if (nam < 0) return null;
  return { nam, thang, ngay };
}

export function tinhSoNgayConLai(
  ngayHetHan: string | null | undefined,
  ngayThamChieuIso: string,
): number | null {
  if (!ngayHetHan) return null;
  const target = parseNgayUtc(ngayHetHan);
  const base = parseNgayUtc(ngayThamChieuIso);
  if (target === null || base === null) return null;
  return Math.round((target - base) / MS_MOI_NGAY);
}

export function layNguongCanhBaoLonNhat(cauHinh: CauHinhNhacHan): number {
  if (cauHinh.mocCanhBao.length === 0) return NGUONG_SAP_HET_HAN_NGAY;
  return Math.max(...cauHinh.mocCanhBao.map((m) => m.soNgayToiDa));
}

export function tinhMucCanhBaoHan(
  soNgayConLai: number,
  cauHinh: CauHinhNhacHan = CAU_HINH_NHAC_HAN_MAC_DINH,
): KetQuaMucCanhBaoHan {
  const sapXep = [...cauHinh.mocCanhBao].sort((a, b) => a.soNgayToiDa - b.soNgayToiDa);
  for (const moc of sapXep) {
    if (soNgayConLai <= moc.soNgayToiDa) {
      const mau = MAU_TONE_CANH_BAO[moc.tone];
      const guiGmail = moc.guiGmail && cauHinh.batNhacGmailTuDong;
      return {
        mocId: moc.id,
        nhan: moc.nhan,
        tone: moc.tone,
        guiGmail,
        moTaThongBao: moc.guiGmail ? 'Gửi nhắc qua Gmail' : 'Theo dõi thời hạn',
        ...mau,
      };
    }
  }

  return {
    mocId: 'con-han',
    nhan: 'Còn hạn',
    tone: 'green',
    guiGmail: false,
    moTaThongBao: 'Còn thời hạn ổn định',
    ...MAU_TONE_CANH_BAO.green,
  };
}

export function tinhTrangThaiDichVu(
  dv: DichVuNhanVien | undefined,
  ngayThamChieuIso: string,
  nguongSapHetHan = NGUONG_SAP_HET_HAN_NGAY,
): TrangThaiDichVu {
  if (!dv) return 'CHUA_CAP';
  if (dv.tinhTrangThuHoi === 'DA_THU_HOI') return 'DA_THU_HOI';
  if (!dv.daCap) return 'CHUA_CAP';
  if (!dv.daKichHoat) return 'CHUA_KICH_HOAT';

  const soNgay = tinhSoNgayConLai(dv.ngayHetHan, ngayThamChieuIso);
  if (soNgay !== null) {
    if (soNgay <= 0) return 'DA_HET_HAN';
    if (soNgay <= nguongSapHetHan) return 'SAP_HET_HAN';
  }
  return 'DANG_HOAT_DONG';
}

export function dinhDangNgayIso(isoDate: string | null | undefined): string {
  const parts = parseNgayThanhPhan(isoDate);
  if (!parts) return isoDate ? isoDate : '—';
  return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
}

export function dinhDangThoiGianConLai(
  ngayHetHan: string | null | undefined,
  ngayThamChieuIso: string,
  options?: { daCap?: boolean; daThuHoi?: boolean; nguongCanhBao?: number },
): { nhan: string; mucDo: 'ok' | 'info' | 'warning' | 'danger' | 'neutral' } {
  if (options?.daThuHoi || options?.daCap === false) {
    return { nhan: '—', mucDo: 'neutral' };
  }
  if (!ngayHetHan) {
    return { nhan: 'Không thời hạn', mucDo: 'neutral' };
  }

  const soNgay = tinhSoNgayConLai(ngayHetHan, ngayThamChieuIso);
  if (soNgay === null) return { nhan: '—', mucDo: 'neutral' };

  const nguong = options?.nguongCanhBao ?? NGUONG_SAP_HET_HAN_NGAY;

  if (soNgay < 0) {
    return { nhan: `Quá hạn ${dinhDangSo(Math.abs(soNgay))}\u00A0ngày`, mucDo: 'danger' };
  }
  if (soNgay === 0) {
    return { nhan: 'Hết hạn hôm nay', mucDo: 'danger' };
  }
  if (soNgay <= 3) {
    return { nhan: `Còn ${dinhDangSo(soNgay)}\u00A0ngày`, mucDo: 'danger' };
  }
  if (soNgay <= 15) {
    return { nhan: `Còn ${dinhDangSo(soNgay)}\u00A0ngày`, mucDo: 'warning' };
  }
  if (soNgay <= nguong) {
    return { nhan: `Còn ${dinhDangSo(soNgay)}\u00A0ngày`, mucDo: 'info' };
  }

  const lich = tinhChenhLechLich(ngayThamChieuIso, ngayHetHan);
  if (lich && lich.nam >= 1) {
    return {
      nhan:
        lich.thang > 0
          ? `Còn ${dinhDangSo(lich.nam)}\u00A0năm ${dinhDangSo(lich.thang)}\u00A0tháng`
          : `Còn ${dinhDangSo(lich.nam)}\u00A0năm`,
      mucDo: 'ok',
    };
  }
  if (lich && lich.thang >= 1) {
    return {
      nhan:
        lich.ngay > 0
          ? `Còn ${dinhDangSo(lich.thang)}\u00A0tháng ${dinhDangSo(lich.ngay)}\u00A0ngày`
          : `Còn ${dinhDangSo(lich.thang)}\u00A0tháng`,
      mucDo: 'ok',
    };
  }
  return { nhan: `Còn ${dinhDangSo(soNgay)}\u00A0ngày`, mucDo: 'ok' };
}

export function taoDichVuNhanVienTrong(
  danhMucDichVuId: string,
  nhanVienId = '',
): DichVuNhanVien {
  return {
    id: '',
    nhanVienId,
    danhMucDichVuId,
    loai: danhMucDichVuId,
    daCap: false,
    daKichHoat: false,
    thongTinQuanLy: '',
    chiTietPhu: null,
    ngayCap: null,
    ngayHetHan: null,
    tinhTrangThuHoi: 'KHONG_AP_DUNG',
    ngayThuHoi: null,
    ghiChuThuHoi: null,
    nguoiPhuTrach: null,
    emailThongBao: [],
    giaTriTruong: {},
    ghiChu: null,
    lichSuGiaHan: [],
    ngayTao: '',
    ngayCapNhat: '',
  };
}

export function taoMaNhanVienTiepTheo(
  danhSach: ReadonlyArray<Pick<NhanVienDichVu, 'maNhanVien'>>,
): string {
  let maxNum = 0;
  for (const item of danhSach) {
    const match = /^NV-(\d+)$/i.exec(item.maNhanVien.trim());
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `NV-${String(maxNum + 1).padStart(4, '0')}`;
}

export function taoMaDichVuTiepTheo(
  danhMuc: ReadonlyArray<Pick<DinhNghiaDichVu, 'maDichVu'>>,
): string {
  let maxNum = 0;
  for (const dm of danhMuc) {
    const n = Number(dm.maDichVu);
    if (Number.isFinite(n) && n > maxNum) maxNum = n;
  }
  return String(maxNum + 1).padStart(2, '0');
}

export function taoIdDichVuTuTen(tenDichVu: string, daTonTai: ReadonlySet<string>): string {
  const base = tenDichVu
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 28);
  const goc = base || 'DICH_VU';
  if (!daTonTai.has(goc)) return goc;
  let i = 2;
  while (daTonTai.has(`${goc}_${i}`)) i += 1;
  return `${goc}_${i}`;
}

export function tomTatTruongTuyChinh(
  dinhNghia: DinhNghiaDichVu | undefined,
  giaTriTruong: Record<string, string> | undefined,
): string {
  if (!dinhNghia || !giaTriTruong) return '';
  const parts: string[] = [];
  for (const tr of dinhNghia.truongThongTin) {
    if (tr.hienThiTomTat === false) continue;
    const val = giaTriTruong[tr.maTruong]?.trim();
    if (val) parts.push(val);
  }
  return parts.join(' · ');
}

export function parseDanhSachEmail(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[;,\n]+/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

export function kiemTraEmailHopLe(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function timEmailKhongHopLe(emails: ReadonlyArray<string>): string[] {
  return emails.filter((e) => !kiemTraEmailHopLe(e));
}

/* ============================================================================
 * Tiến độ thu hồi nhân viên nghỉ việc (hỗ trợ UUID danhMucDichVuId từ CSDL)
 * ============================================================================ */

export interface TienDoThuHoiNhanVien {
  tongCanThuHoi: number;
  daThuHoi: number;
  dangThuHoi: number;
  chuaThuHoi: number;
  phanTram: number;
  danhSachChuaThuHoi: string[];
  coTheXacNhanHoanTat: boolean;
}

export function tinhTienDoThuHoi(nv: NhanVienDichVu): TienDoThuHoiNhanVien {
  const canThuHoi = Object.entries(nv.dichVu)
    .map(([dvKey, dv]) => ({
      danhMucId: dv.danhMucDichVuId || dvKey || dv.loai,
      dv,
    }))
    .filter(({ dv }) => dv.daCap);

  const daThuHoi = canThuHoi.filter(({ dv }) => dv.tinhTrangThuHoi === 'DA_THU_HOI').length;
  const dangThuHoi = canThuHoi.filter(({ dv }) => dv.tinhTrangThuHoi === 'DANG_THU_HOI').length;
  const danhSachChuaThuHoi = canThuHoi
    .filter(({ dv }) => dv.tinhTrangThuHoi !== 'DA_THU_HOI')
    .map(({ danhMucId }) => danhMucId);
  const tongCanThuHoi = canThuHoi.length;
  const phanTram = tongCanThuHoi === 0 ? 100 : Math.round((daThuHoi / tongCanThuHoi) * 100);

  return {
    tongCanThuHoi,
    daThuHoi,
    dangThuHoi,
    chuaThuHoi: danhSachChuaThuHoi.length,
    phanTram,
    danhSachChuaThuHoi,
    coTheXacNhanHoanTat: nv.trangThaiLamViec === 'DA_NGHI_VIEC' && danhSachChuaThuHoi.length === 0,
  };
}

/* ============================================================================
 * Tổng hợp theo dõi thời hạn (cả Nhân viên & Dịch vụ Đơn vị/Hệ thống)
 * ============================================================================ */

export interface MucTheoDoiHan {
  key: string;
  nguon: NguonNhacHanGmail;
  nhanVienId?: string;
  dichVuNhanVienId?: string;
  dichVuHeThongId?: string;
  dichVuId: string;
  maDichVu: string;
  tenDichVu: string;
  doiTuong: string;
  donVi: string;
  thongTinQuanLy: string;
  ngayBatDau: string | null;
  ngayHetHan: string;
  soNgayConLai: number;
  mucCanhBao: KetQuaMucCanhBaoHan;
  nguoiPhuTrach: string;
  emailThongBao: string[];
  lichSuGiaHan: LichSuGiaHan[];
}

export function layGmailDuocCapCuaNhanVien(
  nv: Pick<NhanVienDichVu, 'dichVu'>,
  dmById?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'maKhoa'> & Partial<Pick<DinhNghiaDichVu, 'tenDichVu'>>>,
  dmByMaKhoa?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'maKhoa'> & Partial<Pick<DinhNghiaDichVu, 'tenDichVu'>>>,
): string | null {
  for (const [dvKey, dv] of Object.entries(nv.dichVu)) {
    if (!dv.daCap || dv.tinhTrangThuHoi === 'DA_THU_HOI') continue;
    const danhMucId = dv.danhMucDichVuId || dvKey;
    const dm = dmById?.get(danhMucId) ?? dmByMaKhoa?.get(dv.loai);
    const maKhoa = (dm?.maKhoa ?? dv.loai ?? '').trim().toUpperCase();
    const tenNorm = boDauViet(dm?.tenDichVu ?? '');
    const laGmail = maKhoa === 'GMAIL' || /\bgmail\b/.test(tenNorm) || /\bemail\b/.test(tenNorm);
    if (!laGmail) continue;
    const candidate = dv.thongTinQuanLy.trim();
    if (kiemTraEmailHopLe(candidate)) return candidate;
  }
  return null;
}

export function layDanhSachTheoDoiHan(
  store: Pick<
    DichVuCnttStoreData,
    'danhMucDichVu' | 'nhanVien' | 'dichVuHeThong' | 'cauHinhNhacHan'
  >,
  ngayThamChieuIso: string,
): MucTheoDoiHan[] {
  const dmById = new Map(store.danhMucDichVu.map((d) => [d.id, d]));
  const dmByMaKhoa = new Map(store.danhMucDichVu.map((d) => [d.maKhoa, d]));
  const uuTienGmailNhanVien = store.cauHinhNhacHan.guiToiGmailNhanVien !== false;
  const ketQua: MucTheoDoiHan[] = [];

  for (const nv of store.nhanVien) {
    if (nv.trangThaiLamViec === 'DA_NGHI_VIEC') continue;
    const gmailNhanVien = uuTienGmailNhanVien
      ? layGmailDuocCapCuaNhanVien(nv, dmById, dmByMaKhoa)
      : null;
    for (const [dvKey, dv] of Object.entries(nv.dichVu)) {
      if (!dv.daCap || dv.tinhTrangThuHoi === 'DA_THU_HOI' || !dv.ngayHetHan) continue;
      const danhMucId = dv.danhMucDichVuId || dvKey;
      const dm = dmById.get(danhMucId) ?? dmByMaKhoa.get(dv.loai);
      const soNgay = tinhSoNgayConLai(dv.ngayHetHan, ngayThamChieuIso);
      if (soNgay === null) continue;
      const mucCanhBao = tinhMucCanhBaoHan(soNgay, store.cauHinhNhacHan);
      const emailList =
        dv.emailThongBao && dv.emailThongBao.length > 0
          ? dv.emailThongBao
          : gmailNhanVien
            ? [gmailNhanVien]
            : dm?.emailThongBaoMacDinh && dm.emailThongBaoMacDinh.length > 0
              ? dm.emailThongBaoMacDinh
              : store.cauHinhNhacHan.emailNhanMacDinh;

      ketQua.push({
        key: `nv:${nv.id}:${dm?.id ?? danhMucId}`,
        nguon: 'NHAN_VIEN',
        nhanVienId: nv.id,
        dichVuNhanVienId: dv.id || undefined,
        dichVuId: dm?.id ?? danhMucId,
        maDichVu: dm?.maDichVu ?? '—',
        tenDichVu: dm?.tenDichVu ?? danhMucId,
        doiTuong: nv.hoTen,
        donVi: nv.khoaPhong,
        thongTinQuanLy: dv.thongTinQuanLy || '—',
        ngayBatDau: dv.ngayCap,
        ngayHetHan: dv.ngayHetHan,
        soNgayConLai: soNgay,
        mucCanhBao,
        nguoiPhuTrach: dv.nguoiPhuTrach?.trim() || dm?.nguoiPhuTrachMacDinh?.trim() || '',
        emailThongBao: emailList,
        lichSuGiaHan: dv.lichSuGiaHan ?? [],
      });
    }
  }

  for (const ht of store.dichVuHeThong) {
    if (!ht.ngayHetHan) continue;
    const danhMucId = ht.danhMucDichVuId || ht.dichVuId;
    const dm = dmById.get(danhMucId) ?? dmByMaKhoa.get(ht.dichVuId);
    const soNgay = tinhSoNgayConLai(ht.ngayHetHan, ngayThamChieuIso);
    if (soNgay === null) continue;
    const mucCanhBao = tinhMucCanhBaoHan(soNgay, store.cauHinhNhacHan);
    const emailList =
      ht.emailThongBao.length > 0
        ? ht.emailThongBao
        : dm?.emailThongBaoMacDinh && dm.emailThongBaoMacDinh.length > 0
          ? dm.emailThongBaoMacDinh
          : store.cauHinhNhacHan.emailNhanMacDinh;

    ketQua.push({
      key: `ht:${ht.id}`,
      nguon: 'HE_THONG',
      dichVuHeThongId: ht.id,
      dichVuId: dm?.id ?? danhMucId,
      maDichVu: dm?.maDichVu ?? '—',
      tenDichVu: dm?.tenDichVu ?? danhMucId,
      doiTuong: ht.tenDoiTuong,
      donVi: ht.donViSuDung,
      thongTinQuanLy: ht.thongTinQuanLy || '—',
      ngayBatDau: ht.ngayBatDau,
      ngayHetHan: ht.ngayHetHan,
      soNgayConLai: soNgay,
      mucCanhBao,
      nguoiPhuTrach: ht.nguoiPhuTrach?.trim() || dm?.nguoiPhuTrachMacDinh?.trim() || '',
      emailThongBao: emailList,
      lichSuGiaHan: ht.lichSuGiaHan ?? [],
    });
  }

  return ketQua.sort((a, b) => a.soNgayConLai - b.soNgayConLai);
}

export function taoMucGuiNhacGmail(item: MucTheoDoiHan): MucGuiNhacGmailDto | null {
  if (item.nguon === 'NHAN_VIEN') {
    if (!item.dichVuNhanVienId) return null;
    return {
      nguon: 'NHAN_VIEN',
      dichVuNhanVienId: item.dichVuNhanVienId,
    };
  }
  if (!item.dichVuHeThongId) return null;
  return {
    nguon: 'HE_THONG',
    dichVuHeThongId: item.dichVuHeThongId,
  };
}

/* ============================================================================
 * Thống kê & nhóm theo Khoa / Phòng (hợp nhất danh mục /khoa-phong thật)
 * ============================================================================ */

function boDauViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/** Predicate dùng chung giữa tiêu đề khoa và danh sách chi tiết khi mở rộng để số đếm luôn khớp 100% */
export function laDichVuDangCapTaiKhoa(dv: DichVuNhanVien): boolean {
  return dv.daCap && dv.tinhTrangThuHoi !== 'DA_THU_HOI';
}

export function layDichVuHienThiKhoaPhong(
  nv: NhanVienDichVu,
  locDichVuId = 'TAT_CA',
): Array<{ danhMucId: string; dichVu: DichVuNhanVien }> {
  const ketQua: Array<{ danhMucId: string; dichVu: DichVuNhanVien }> = [];
  for (const [dvKey, dv] of Object.entries(nv.dichVu)) {
    if (!laDichVuDangCapTaiKhoa(dv)) continue;
    const danhMucId = dv.danhMucDichVuId || dvKey;
    if (locDichVuId !== 'TAT_CA' && danhMucId !== locDichVuId) continue;
    ketQua.push({ danhMucId, dichVu: dv });
  }
  return ketQua;
}

export interface ThongKeKhoaPhongItem {
  khoaPhongId: string | null;
  maKhoaPhong: string | null;
  khoaPhong: string;
  nhanVien: NhanVienDichVu[];
  dichVuHeThong: DichVuHeThong[];
  soNhanVien: number;
  soNhanVienDangLam: number;
  tongDichVuDaCap: number;
  soQuaHan: number;
  soSapHetHan: number;
  soCanhBaoHan: number;
  soChuaThuHoi: number;
  demTheoDichVu: Record<string, number>;
}

export interface TuyChonThongKeKhoaPhong {
  khoaPhongList?: ReadonlyArray<Pick<KhoaPhongNode, 'id' | 'maKhoaPhong' | 'tenKhoaPhong'>>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
}

export function thongKeTheoKhoaPhong(
  nhanVienList: ReadonlyArray<NhanVienDichVu>,
  ngayThamChieuIso: string,
  cauHinhNhacHan: CauHinhNhacHan,
  options?: TuyChonThongKeKhoaPhong,
): ThongKeKhoaPhongItem[] {
  const nguongMax = layNguongCanhBaoLonNhat(cauHinhNhacHan);
  const buckets = new Map<
    string,
    {
      khoaPhongId: string | null;
      maKhoaPhong: string | null;
      khoaPhong: string;
      nhanVien: NhanVienDichVu[];
      dichVuHeThong: DichVuHeThong[];
    }
  >();
  const nameToKey = new Map<string, string>();

  if (options?.khoaPhongList) {
    for (const kp of options.khoaPhongList) {
      const ten = kp.tenKhoaPhong.trim();
      if (!ten) continue;
      buckets.set(kp.id, {
        khoaPhongId: kp.id,
        maKhoaPhong: kp.maKhoaPhong,
        khoaPhong: ten,
        nhanVien: [],
        dichVuHeThong: [],
      });
      nameToKey.set(boDauViet(ten), kp.id);
    }
  }

  for (const nv of nhanVienList) {
    const tenKhoa = nv.khoaPhong.trim() || 'Chưa phân khoa phòng';
    const norm = boDauViet(tenKhoa);
    let key: string | undefined;

    if (nv.khoaPhongId && buckets.has(nv.khoaPhongId)) {
      key = nv.khoaPhongId;
    } else if (nameToKey.has(norm)) {
      key = nameToKey.get(norm);
    } else {
      key = nv.khoaPhongId ? nv.khoaPhongId : `ten:${norm}`;
      buckets.set(key, {
        khoaPhongId: nv.khoaPhongId ?? null,
        maKhoaPhong: null,
        khoaPhong: tenKhoa,
        nhanVien: [],
        dichVuHeThong: [],
      });
      nameToKey.set(norm, key);
    }

    buckets.get(key!)!.nhanVien.push(nv);
  }

  if (options?.dichVuHeThongList) {
    for (const ht of options.dichVuHeThongList) {
      const tenDonVi = ht.donViSuDung.trim() || 'Toàn bệnh viện';
      const norm = boDauViet(tenDonVi);
      let key =
        (ht.khoaPhongId && buckets.has(ht.khoaPhongId) ? ht.khoaPhongId : undefined) ??
        nameToKey.get(norm);
      if (!key) {
        key = ht.khoaPhongId ? ht.khoaPhongId : `ten:${norm}`;
        buckets.set(key, {
          khoaPhongId: ht.khoaPhongId ?? null,
          maKhoaPhong: null,
          khoaPhong: tenDonVi,
          nhanVien: [],
          dichVuHeThong: [],
        });
        nameToKey.set(norm, key);
      }
      buckets.get(key)!.dichVuHeThong.push(ht);
    }
  }

  const ketQua: ThongKeKhoaPhongItem[] = [];
  for (const bucket of buckets.values()) {
    const dsNv = [...bucket.nhanVien].sort((a, b) => a.hoTen.localeCompare(b.hoTen, 'vi'));
    const demTheoDichVu: Record<string, number> = {};
    let tongDichVuDaCap = 0;
    let soQuaHan = 0;
    let soSapHetHan = 0;
    let soChuaThuHoi = 0;
    let soNhanVienDangLam = 0;

    for (const nv of dsNv) {
      if (nv.trangThaiLamViec === 'DANG_LAM_VIEC') {
        soNhanVienDangLam += 1;
      } else {
        soChuaThuHoi += tinhTienDoThuHoi(nv).chuaThuHoi;
      }

      const dsDichVuHienThi = layDichVuHienThiKhoaPhong(nv);
      for (const { danhMucId, dichVu: dv } of dsDichVuHienThi) {
        tongDichVuDaCap += 1;
        demTheoDichVu[danhMucId] = (demTheoDichVu[danhMucId] ?? 0) + 1;

        if (nv.trangThaiLamViec === 'DANG_LAM_VIEC' && dv.daKichHoat && dv.ngayHetHan) {
          const sn = tinhSoNgayConLai(dv.ngayHetHan, ngayThamChieuIso);
          if (sn !== null) {
            if (sn <= 0) {
              soQuaHan += 1;
            } else if (sn <= nguongMax) {
              soSapHetHan += 1;
            }
          }
        }
      }
    }

    ketQua.push({
      khoaPhongId: bucket.khoaPhongId,
      maKhoaPhong: bucket.maKhoaPhong,
      khoaPhong: bucket.khoaPhong,
      nhanVien: dsNv,
      dichVuHeThong: bucket.dichVuHeThong,
      soNhanVien: dsNv.length,
      soNhanVienDangLam,
      tongDichVuDaCap,
      soQuaHan,
      soSapHetHan,
      soCanhBaoHan: soQuaHan + soSapHetHan,
      soChuaThuHoi,
      demTheoDichVu,
    });
  }

  return ketQua.sort((a, b) => a.khoaPhong.localeCompare(b.khoaPhong, 'vi'));
}

/* ============================================================================
 * Tự điền thông tin tài khoản theo họ tên & kiểm tra trùng khi cấp dịch vụ
 * ============================================================================ */

export const TEN_MIEN_EMAIL_BENH_VIEN = 'bv.nctu.edu.vn';

/**
 * Tạo tên tài khoản chuẩn viết gọn từ họ tên tiếng Việt:
 * Lấy chữ cái đầu của họ + tên đệm ghép với toàn bộ tên chính (không dấu, chữ thường).
 * VD: "Huỳnh Hoa An Ninh" → "hhaninh", "Nguyễn Hoàng Lợi" → "nhloi".
 */
export function taoTenTaiKhoanTuHoTen(hoTen: string): string {
  const words = boDauViet(hoTen)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0]!;
  const tenChinh = words[words.length - 1]!;
  const chuDau = words
    .slice(0, -1)
    .map((w) => w.charAt(0))
    .join('');
  return `${chuDau}${tenChinh}`;
}

/**
 * Xác định danh mục dịch vụ có yêu cầu định danh/tài khoản duy nhất hay không.
 * - Bật kiểm tra trùng với tài khoản đăng nhập, email, chứng thư số, tài khoản AI, tên miền.
 * - Không chặn trùng với bản quyền chung theo tên phiên bản (Windows, diệt virus).
 */
export function canKiemTraTrungThongTinDichVu(
  dinhNghia: Pick<DinhNghiaDichVu, 'maKhoa' | 'nhanThongTinChinh'>,
): boolean {
  const ma = dinhNghia.maKhoa.trim().toUpperCase();
  if (ma === 'WINDOWS' || ma === 'DIET_VIRUS') return false;
  if (
    ma === 'HIS_VIETTEL' ||
    ma === 'GMAIL' ||
    ma === 'MICROSOFT_OFFICE' ||
    ma === 'CHU_KY_SO' ||
    ma === 'TAI_KHOAN_AI' ||
    ma === 'DOMAIN_TEN_MIEN'
  ) {
    return true;
  }
  const nhan = boDauViet(dinhNghia.nhanThongTinChinh);
  return (
    nhan.includes('tai khoan') ||
    nhan.includes('email') ||
    nhan.includes('chung thu') ||
    nhan.includes('serial') ||
    nhan.includes('ten dang nhap') ||
    nhan.includes('ten mien') ||
    nhan.includes('domain')
  );
}

export interface KetQuaTrungThongTinDichVu {
  loai: 'NHAN_VIEN' | 'HE_THONG';
  moTa: string;
}

/**
 * Kiểm tra giá trị `thongTinQuanLy` có bị trùng trong cùng loại dịch vụ không
 * (so sánh không phân biệt hoa thường, bỏ qua chính nhân viên đang sửa và bản ghi đã thu hồi).
 */
export function timTrungThongTinDichVu(params: {
  giaTri: string;
  danhMucId: string;
  nhanVienHienTaiId: string;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
}): KetQuaTrungThongTinDichVu | null {
  const norm = params.giaTri.trim().toLowerCase();
  if (!norm) return null;

  if (params.danhSachNhanVien) {
    for (const nv of params.danhSachNhanVien) {
      if (nv.id === params.nhanVienHienTaiId) continue;
      const dv = nv.dichVu[params.danhMucId];
      if (!dv || !dv.daCap || dv.tinhTrangThuHoi === 'DA_THU_HOI') continue;
      if (dv.thongTinQuanLy.trim().toLowerCase() === norm) {
        return {
          loai: 'NHAN_VIEN',
          moTa: nv.hoTen,
        };
      }
    }
  }

  if (params.dichVuHeThongList) {
    for (const ht of params.dichVuHeThongList) {
      const dmId = ht.danhMucDichVuId || ht.dichVuId;
      if (dmId !== params.danhMucId) continue;
      if (ht.thongTinQuanLy.trim().toLowerCase() === norm) {
        return {
          loai: 'HE_THONG',
          moTa: ht.donViSuDung || ht.tenDoiTuong,
        };
      }
    }
  }

  return null;
}

/**
 * Gợi ý tên tài khoản/email chưa bị trùng bằng hậu tố số tăng dần (VD: hhaninh → hhaninh2).
 */
export function goiYThongTinKhongTrung(
  giaTriGoc: string,
  kiemTraTrung: (thuGiaTri: string) => boolean,
): string | null {
  const trimmed = giaTriGoc.trim();
  if (!trimmed) return null;

  const atIdx = trimmed.indexOf('@');
  const laEmail = atIdx > 0 && atIdx < trimmed.length - 1;
  const localPart = laEmail ? trimmed.slice(0, atIdx) : trimmed;
  const domainPart = laEmail ? trimmed.slice(atIdx) : '';
  const baseLocal = localPart.replace(/\d+$/, '') || localPart;

  for (let i = 2; i <= 99; i += 1) {
    const candidate = `${baseLocal}${i}${domainPart}`;
    if (!kiemTraTrung(candidate)) {
      return candidate;
    }
  }
  return null;
}

export interface GiaTriMacDinhCapDichVu {
  thongTinQuanLy: string;
  giaTriTruong: Record<string, string>;
  nguoiPhuTrach: string;
  emailThongBao: string[];
}

/**
 * Tự tổng hợp toàn bộ giá trị có thể điền sẵn khi cấp mới dịch vụ cho nhân viên:
 * - Tên tài khoản (HIS: hhaninh; Gmail/Office/AI: email theo họ tên hoặc email đã có).
 * - Các trường tùy chỉnh suy ra hợp lý (nhóm quyền HIS từ chức danh, gói Office 365 A3).
 * - Người phụ trách (mặc định danh mục → họ tên nhân viên).
 * - Email nhận nhắc hạn: mặc định lấy Gmail đã được cấp của nhân viên; nếu chưa có thì để trống để người dùng tự nhập.
 */
export function taoGiaTriMacDinhCapDichVu(params: {
  nhanVien: NhanVienDichVu;
  dinhNghia: DinhNghiaDichVu;
  danhMucMap?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'maKhoa'> & Partial<Pick<DinhNghiaDichVu, 'tenDichVu'>>>;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
}): GiaTriMacDinhCapDichVu {
  const { nhanVien, dinhNghia, danhMucMap } = params;
  const username = taoTenTaiKhoanTuHoTen(nhanVien.hoTen);

  // Tìm email thật đã có của nhân viên (ưu tiên Gmail đã cấp → email cá nhân trên hồ sơ)
  const emailGmailDaCap = layGmailDuocCapCuaNhanVien(nhanVien, danhMucMap) ?? '';
  const emailHoSo =
    nhanVien.emailCaNhan && kiemTraEmailHopLe(nhanVien.emailCaNhan)
      ? nhanVien.emailCaNhan.trim()
      : '';
  const emailDaCo = emailGmailDaCap || emailHoSo;
  const emailMacDinhTheoTen = username ? `${username}@${TEN_MIEN_EMAIL_BENH_VIEN}` : '';

  const maKhoa = dinhNghia.maKhoa.trim().toUpperCase();
  const nhanNorm = boDauViet(dinhNghia.nhanThongTinChinh);

  let thongTinQuanLy = '';
  if (maKhoa === 'HIS_VIETTEL') {
    thongTinQuanLy = username;
  } else if (maKhoa === 'GMAIL') {
    thongTinQuanLy = emailHoSo || emailMacDinhTheoTen;
  } else if (maKhoa === 'MICROSOFT_OFFICE' || maKhoa === 'TAI_KHOAN_AI') {
    thongTinQuanLy = emailDaCo || emailMacDinhTheoTen;
  } else if (
    maKhoa !== 'CHU_KY_SO' &&
    maKhoa !== 'WINDOWS' &&
    maKhoa !== 'DIET_VIRUS' &&
    maKhoa !== 'DOMAIN_TEN_MIEN'
  ) {
    if (nhanNorm.includes('email')) {
      thongTinQuanLy = emailDaCo || emailMacDinhTheoTen;
    } else if (
      (nhanNorm.includes('tai khoan') || nhanNorm.includes('ten dang nhap')) &&
      !nhanNorm.includes('ban quyen') &&
      !nhanNorm.includes('chung thu') &&
      !nhanNorm.includes('serial')
    ) {
      thongTinQuanLy = username;
    }
  }

  const giaTriTruong: Record<string, string> = {};
  for (const tr of dinhNghia.truongThongTin) {
    if (maKhoa === 'HIS_VIETTEL' && tr.maTruong === 'nhomQuyen' && nhanVien.chucDanh?.trim()) {
      giaTriTruong[tr.maTruong] = nhanVien.chucDanh.trim();
    } else if (
      maKhoa === 'MICROSOFT_OFFICE' &&
      tr.maTruong === 'goiBanQuyen' &&
      tr.loai === 'text'
    ) {
      giaTriTruong[tr.maTruong] = 'Office 365 A3';
    }
  }

  const nguoiPhuTrach =
    dinhNghia.nguoiPhuTrachMacDinh?.trim() ||
    nhanVien.hoTen.trim();

  const emailThongBao = emailGmailDaCap ? [emailGmailDaCap] : [];

  return {
    thongTinQuanLy,
    giaTriTruong,
    nguoiPhuTrach,
    emailThongBao,
  };
}
