import {
  CHE_DO_GUI_GMAIL,
  KIEU_TRUONG_DICH_VU_CNTT,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  NGUON_NHAC_HAN_GMAIL,
  PHAM_VI_DICH_VU_CNTT,
  TINH_TRANG_THU_HOI_DV,
  TONE_CANH_BAO_HAN,
  TRANG_THAI_GUI_GMAIL,
  TRANG_THAI_HOP_DONG_CNTT,
  TRANG_THAI_LAM_VIEC_NV,
  type BanGhiGuiGmailDto,
  type CapNhatCauHinhNhacHanDto,
  type CapNhatDanhMucDichVuDto,
  type CapNhatDichVuHeThongDto,
  type CapNhatHopDongDichVuDto,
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
  type HopDongDichVuDto,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type KhoaPhongNode,
  type KiemTraSmtpDto,
  type KieuTruongDichVuCntt,
  type LichSuGiaHanDichVuDto,
  type LuuDichVuNhanVienDto,
  type MocCanhBaoHanDto,
  type MucGuiNhacGmailDto,
  type NguonCauHinhSmtp,
  type NguonNhacHanGmail,
  type NhanVienDichVuDto,
  type PhamViDichVuCntt,
  type TaoDanhMucDichVuDto,
  type TaoDichVuHeThongDto,
  type TaoHopDongDichVuDto,
  type TaoNhanVienDichVuDto,
  type TinhTrangThuHoiDv,
  type ToneCanhBaoHan,
  type TrangThaiGuiGmail,
  type TrangThaiHopDongCntt,
  type TrangThaiLamViecNv,
  type TrangThaiSmtpDto,
} from '@qltsbv/types';
import { dinhDangSo, dinhDangTienVnd as dinhDangTienVndIntl } from '@/lib/format';

/* ============================================================================
 * Kiểu dữ liệu đồng bộ 100% với @qltsbv/types cho Quản lý Dịch vụ CNTT
 * - Không chứa dữ liệu mẫu, tên nhân sự hay tên miền hardcode
 * - Cung cấp các hàm tính toán thuần phía client (thời hạn, cảnh báo, thu hồi, khoa phòng)
 * ============================================================================ */

export {
  CHE_DO_GUI_GMAIL,
  KIEU_TRUONG_DICH_VU_CNTT,
  KHOA_CAU_HINH_DICH_VU_CNTT,
  NGUON_NHAC_HAN_GMAIL,
  PHAM_VI_DICH_VU_CNTT,
  TINH_TRANG_THU_HOI_DV,
  TONE_CANH_BAO_HAN,
  TRANG_THAI_GUI_GMAIL,
  TRANG_THAI_HOP_DONG_CNTT,
  TRANG_THAI_LAM_VIEC_NV,
};

export type {
  BanGhiGuiGmailDto,
  CapNhatCauHinhNhacHanDto,
  CapNhatDanhMucDichVuDto,
  CapNhatDichVuHeThongDto,
  CapNhatHopDongDichVuDto,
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
  HopDongDichVuDto,
  KetQuaGuiNhacGmailDto,
  KetQuaKiemTraSmtpDto,
  KhoaPhongNode,
  KiemTraSmtpDto,
  KieuTruongDichVuCntt,
  LichSuGiaHanDichVuDto,
  LuuDichVuNhanVienDto,
  MocCanhBaoHanDto,
  MucGuiNhacGmailDto,
  NguonCauHinhSmtp,
  NguonNhacHanGmail,
  NhanVienDichVuDto,
  PhamViDichVuCntt,
  TaoDanhMucDichVuDto,
  TaoDichVuHeThongDto,
  TaoHopDongDichVuDto,
  TaoNhanVienDichVuDto,
  TinhTrangThuHoiDv,
  ToneCanhBaoHan,
  TrangThaiGuiGmail,
  TrangThaiHopDongCntt,
  TrangThaiLamViecNv,
  TrangThaiSmtpDto,
};

export type LoaiDichVuCntt = string;
export type PhamViDichVu = PhamViDichVuCntt;
export type KieuTruongDichVu = KieuTruongDichVuCntt;
export type TrangThaiHopDong = TrangThaiHopDongCntt;
export type TrangThaiLamViec = TrangThaiLamViecNv;
export type TinhTrangThuHoi = TinhTrangThuHoiDv;

export type DinhNghiaTruongDichVu = DinhNghiaTruongDichVuDto;
export type DinhNghiaDichVu = DinhNghiaDichVuDto;
export type LichSuGiaHan = LichSuGiaHanDichVuDto;
export type DichVuNhanVien = DichVuNhanVienDto;
export type NhanVienDichVu = NhanVienDichVuDto;
export type DichVuHeThong = DichVuHeThongDto;
export type HopDongDichVu = HopDongDichVuDto;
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
    textColor: 'var(--svc-active-text)',
    bgColor: 'var(--svc-active-bg)',
  },
  blue: {
    dotColor: 'var(--svc-upcoming-dot)',
    textColor: 'var(--svc-upcoming-text)',
    bgColor: 'var(--svc-upcoming-bg)',
  },
  yellow: {
    dotColor: 'var(--svc-expiring-dot)',
    textColor: 'var(--svc-expiring-text)',
    bgColor: 'var(--svc-expiring-bg)',
  },
  orange: {
    dotColor: 'var(--svc-inactive-dot)',
    textColor: 'var(--svc-inactive-text)',
    bgColor: 'var(--svc-inactive-bg)',
  },
  red: {
    dotColor: 'var(--svc-expired-dot)',
    textColor: 'var(--svc-expired-text)',
    bgColor: 'var(--svc-expired-bg)',
  },
};

export const CAU_HINH_NHAC_HAN_MAC_DINH: CauHinhNhacHan = {
  batNhacGmailTuDong: false,
  emailNhanMacDinh: [],
  gioGuiHangNgay: '08:00',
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
    textColor: 'var(--svc-active-text)',
    bgColor: 'var(--svc-active-bg)',
  },
  SAP_HET_HAN: {
    ma: 'SAP_HET_HAN',
    nhan: 'Sắp hết hạn',
    nhanNgan: 'Sắp hết hạn',
    moTa: 'Đang nằm trong ngưỡng cảnh báo gia hạn, cần chủ động xử lý.',
    dotColor: 'var(--svc-expiring-dot)',
    textColor: 'var(--svc-expiring-text)',
    bgColor: 'var(--svc-expiring-bg)',
  },
  DA_HET_HAN: {
    ma: 'DA_HET_HAN',
    nhan: 'Đã hết hạn',
    nhanNgan: 'Hết hạn',
    moTa: 'Đã đến hoặc quá ngày hết hạn sử dụng, cần gia hạn ngay hoặc khóa.',
    dotColor: 'var(--svc-expired-dot)',
    textColor: 'var(--svc-expired-text)',
    bgColor: 'var(--svc-expired-bg)',
  },
  CHUA_CAP: {
    ma: 'CHUA_CAP',
    nhan: 'Chưa được cấp',
    nhanNgan: 'Chưa cấp',
    moTa: 'Nhân viên chưa được cấp tài khoản hoặc bản quyền dịch vụ này.',
    dotColor: 'var(--svc-unassigned-dot)',
    dotBorderColor: 'var(--svc-unassigned-dot-border)',
    textColor: 'var(--svc-unassigned-text)',
    bgColor: 'var(--svc-unassigned-bg)',
  },
  CHUA_KICH_HOAT: {
    ma: 'CHUA_KICH_HOAT',
    nhan: 'Chưa kích hoạt',
    nhanNgan: 'Chưa kích hoạt',
    moTa: 'Đã cấp phát nhưng chưa hoàn tất kích hoạt hoặc đăng nhập lần đầu.',
    dotColor: 'var(--svc-inactive-dot)',
    textColor: 'var(--svc-inactive-text)',
    bgColor: 'var(--svc-inactive-bg)',
  },
  DA_THU_HOI: {
    ma: 'DA_THU_HOI',
    nhan: 'Đã thu hồi',
    nhanNgan: 'Đã thu hồi',
    moTa: 'Đã khóa tài khoản hoặc thu hồi bản quyền/chứng thư số.',
    dotColor: 'var(--svc-revoked-dot)',
    dotBorderColor: 'var(--svc-revoked-dot-border)',
    textColor: 'var(--svc-revoked-text)',
    bgColor: 'var(--svc-revoked-bg)',
  },
};

export const NHAN_TINH_TRANG_THU_HOI: Record<TinhTrangThuHoi, string> = {
  KHONG_AP_DUNG: 'Không áp dụng',
  CHUA_THU_HOI: 'Chưa thu hồi',
  DANG_THU_HOI: 'Đang thu hồi',
  DA_THU_HOI: 'Đã thu hồi',
};

export const NHAN_TRANG_THAI_HOP_DONG: Record<
  TrangThaiHopDong,
  { nhan: string; tone: ToneCanhBaoHan }
> = {
  HIEU_LUC: { nhan: 'Đang hiệu lực', tone: 'green' },
  SAP_HET_HAN: { nhan: 'Sắp hết hạn', tone: 'yellow' },
  HET_HAN: { nhan: 'Hết hạn', tone: 'red' },
  THANH_LY: { nhan: 'Đã thanh lý', tone: 'blue' },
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

export function tinhTrangThaiHopDongHieuLuc(
  hd: Pick<HopDongDichVu, 'trangThai' | 'ngayHetHan'>,
  ngayHienTaiIso: string,
  nguongSapHetHan = NGUONG_SAP_HET_HAN_NGAY,
): TrangThaiHopDong {
  if (hd.trangThai === 'THANH_LY') return 'THANH_LY';
  const soNgay = tinhSoNgayConLai(hd.ngayHetHan, ngayHienTaiIso);
  if (soNgay === null) return hd.trangThai;
  if (soNgay <= 0) return 'HET_HAN';
  if (soNgay <= nguongSapHetHan) return 'SAP_HET_HAN';
  return 'HIEU_LUC';
}

export function dinhDangNgayIso(isoDate: string | null | undefined): string {
  const parts = parseNgayThanhPhan(isoDate);
  if (!parts) return isoDate ? isoDate : '—';
  return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
}

export function dinhDangTienVnd(soTien: number): string {
  return dinhDangTienVndIntl(soTien);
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
    hopDongId: null,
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
  hopDongId: string | null;
  lichSuGiaHan: LichSuGiaHan[];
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
  const ketQua: MucTheoDoiHan[] = [];

  for (const nv of store.nhanVien) {
    if (nv.trangThaiLamViec === 'DA_NGHI_VIEC') continue;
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
        doiTuong: `${nv.hoTen} (${nv.maNhanVien})`,
        donVi: nv.khoaPhong,
        thongTinQuanLy: dv.thongTinQuanLy || '—',
        ngayBatDau: dv.ngayCap,
        ngayHetHan: dv.ngayHetHan,
        soNgayConLai: soNgay,
        mucCanhBao,
        nguoiPhuTrach: dv.nguoiPhuTrach?.trim() || dm?.nguoiPhuTrachMacDinh?.trim() || '',
        emailThongBao: emailList,
        hopDongId: dv.hopDongId ?? null,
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
      hopDongId: ht.hopDongId ?? null,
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
      const norm = boDauViet(ht.donViSuDung);
      const key =
        (ht.khoaPhongId && buckets.has(ht.khoaPhongId) ? ht.khoaPhongId : undefined) ??
        nameToKey.get(norm);
      if (key) {
        buckets.get(key)!.dichVuHeThong.push(ht);
      }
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
 * Tiện ích tìm kiếm hợp đồng không dấu
 * ============================================================================ */

export function khopTimKiemHopDong(
  hd: Pick<HopDongDichVu, 'maHopDong' | 'tenHopDong' | 'nhaCungCap'>,
  tuKhoa: string,
): boolean {
  const q = boDauViet(tuKhoa);
  if (!q) return true;
  return (
    boDauViet(hd.maHopDong).includes(q) ||
    boDauViet(hd.tenHopDong).includes(q) ||
    boDauViet(hd.nhaCungCap).includes(q)
  );
}
