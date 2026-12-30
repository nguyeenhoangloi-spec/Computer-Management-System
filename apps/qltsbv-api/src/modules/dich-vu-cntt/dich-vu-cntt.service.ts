import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CheDoGuiNhacGmail,
  NguonNhacHanGmail,
  PhamViDichVuCntt,
  Prisma,
  TinhTrangThuHoiDichVu,
  TrangThaiGuiNhacGmail,
  TrangThaiLamViec,
  type DanhMucDichVuCntt,
  type DichVuNhanVien,
  type LichSuGiaHanDichVu,
  type NhanVienBenhVien,
  type NhatKyNhacHanGmail,
} from '@prisma/client';
import {
  KHOA_CAU_HINH_DICH_VU_CNTT,
  MA_MAU_EMAIL_NHAC_HAN,
  PHAM_VI_DU_LIEU,
  laNguoiDungRoot,
  type BanGhiGuiGmailDto,
  type CauHinhNhacHanDto,
  type DichVuCnttTongHopDto,
  type DichVuHeThongDto,
  type DichVuNhanVienDto,
  type DinhNghiaDichVuDto,
  type DinhNghiaTruongDichVuDto,
  type GioiTinhNhanVien,
  type KetQuaGuiNhacGmailDto,
  type KetQuaKiemTraSmtpDto,
  type KetQuaXemTruocMauEmailDto,
  type LichSuGiaHanDichVuDto,
  type MaMauEmailNhacHan,
  type MauEmailNhacHanDto,
  type MocCanhBaoHanDto,
  type NguonCauHinhSmtp,
  type NhanVienDichVuDto,
  type TrangThaiSmtpDto,
} from '@qltsbv/types';
import type {
  CapNhatCauHinhNhacHanInput,
  CapNhatDanhMucDichVuInput,
  CapNhatDichVuHeThongInput,
  CapNhatNhanVienDichVuInput,
  CapNhatSmtpInput,
  CapNhatThuHoiDichVuInput,
  DanhDauNghiViecInput,
  GiaHanDichVuInput,
  GuiNhacGmailInput,
  KiemTraSmtpInput,
  LuuDichVuNhanVienInput,
  TaoDanhMucDichVuInput,
  TaoDichVuHeThongInput,
  TaoNhanVienDichVuInput,
  XemTruocMauEmailInput,
} from '@qltsbv/validation';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { kiemTraQuyenTruyCapKhoaPhong } from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EncryptionService } from '../../common/security/encryption.service';
import {
  hopNhatDanhSachMauEmail,
  hopNhatMotMauEmail,
  taoEmailMauXemTruoc,
  taoNoiDungEmailNhacHan,
  taoNoiDungEmailTongHopNgay,
  type MucEmailTongHopNgay,
} from './dich-vu-cntt-email-template';
import { SmtpGmailService, type SmtpConfig } from './smtp-gmail.service';

export interface RequestAuditContext {
  ip: string | null;
  requestId: string | null;
}

interface ResolvedSmtpConfig {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  fromName: string;
  appPassword: string;
  loiGiaiMa: boolean;
  nguonCauHinh: NguonCauHinhSmtp;
  capNhatLuc: string | null;
}

const NHOM_CAU_HINH_DVCNTT = 'DICH_VU_CNTT';
const TAT_CA_KHOA_DVCNTT = Object.values(KHOA_CAU_HINH_DICH_VU_CNTT);
const MS_MOI_NGAY = 24 * 60 * 60 * 1000;

const MOC_CANH_BAO_MAC_DINH: MocCanhBaoHanDto[] = [
  { id: 'moc-0', soNgayToiDa: 0, nhan: 'Hết hạn', tone: 'red', guiGmail: true, mauEmailId: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP },
  { id: 'moc-3', soNgayToiDa: 3, nhan: 'Khẩn cấp', tone: 'red', guiGmail: true, mauEmailId: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP },
  { id: 'moc-7', soNgayToiDa: 7, nhan: 'Sắp hết hạn', tone: 'orange', guiGmail: true, mauEmailId: MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP },
  { id: 'moc-15', soNgayToiDa: 15, nhan: 'Cần gia hạn', tone: 'yellow', guiGmail: true, mauEmailId: null },
  { id: 'moc-30', soNgayToiDa: 30, nhan: 'Sắp đến hạn', tone: 'blue', guiGmail: true, mauEmailId: null },
];

const TAP_MA_MAU_HOP_LE = new Set<string>(Object.values(MA_MAU_EMAIL_NHAC_HAN));

function chuanHoaMaMauEmail(raw: unknown): MaMauEmailNhacHan | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return TAP_MA_MAU_HOP_LE.has(trimmed) ? (trimmed as MaMauEmailNhacHan) : null;
}

function chonMauEmailChoMoc(
  moc: MocCanhBaoHanDto | null | undefined,
  cauHinh: CauHinhNhacHanDto,
): MauEmailNhacHanDto {
  const dsMau = hopNhatDanhSachMauEmail(cauHinh.danhSachMau);
  const byId = new Map(dsMau.map((m) => [m.id, m]));
  const uuTien = chuanHoaMaMauEmail(moc?.mauEmailId);
  if (uuTien && uuTien !== MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY) {
    const found = byId.get(uuTien);
    if (found) return found;
  }
  const macDinh = chuanHoaMaMauEmail(cauHinh.mauMacDinhId);
  if (macDinh && macDinh !== MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY) {
    const found = byId.get(macDinh);
    if (found) return found;
  }
  return byId.get(MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH) ?? dsMau[0]!;
}

const INCLUDE_NHAN_VIEN_FULL = {
  khoaPhong: { select: { id: true, coSoId: true, tenKhoaPhong: true } },
  dichVu: {
    include: {
      lichSuGiaHan: {
        orderBy: [{ ngayGiaHan: 'desc' as const }, { ngayTao: 'desc' as const }],
      },
    },
  },
} satisfies Prisma.NhanVienBenhVienInclude;

type NhanVienFullRow = Prisma.NhanVienBenhVienGetPayload<{
  include: typeof INCLUDE_NHAN_VIEN_FULL;
}>;

const INCLUDE_HE_THONG_FULL = {
  khoaPhong: { select: { id: true, coSoId: true, tenKhoaPhong: true } },
  lichSuGiaHan: {
    orderBy: [{ ngayGiaHan: 'desc' as const }, { ngayTao: 'desc' as const }],
  },
} satisfies Prisma.DichVuHeThongCnttInclude;

type DichVuHeThongFullRow = Prisma.DichVuHeThongCnttGetPayload<{
  include: typeof INCLUDE_HE_THONG_FULL;
}>;

export function layNgayHomNayVietnamIso(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '01';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function layGioHienTaiVietnamHhmm(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '00';
  return `${get('hour')}:${get('minute')}`;
}

function dateToIso(d: Date | null | undefined): string | null {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

function isoToUtcDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function soNgayTrongThang(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function congNamIso(baseIso: string, soNam: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(baseIso.trim());
  if (!match) return baseIso;
  const nextYear = Number(match[1]) + soNam;
  const month = Number(match[2]);
  const day = Number(match[3]);
  const safeDay = Math.min(day, soNgayTrongThang(nextYear, month));
  return `${String(nextYear).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

function tinhSoNgayConLai(ngayHetHanIso: string, ngayThamChieuIso: string): number {
  const target = isoToUtcDate(ngayHetHanIso);
  const base = isoToUtcDate(ngayThamChieuIso);
  if (!target || !base) return 0;
  return Math.round((target.getTime() - base.getTime()) / MS_MOI_NGAY);
}

function boDauVietNam(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function taoMaKhoaTuTen(tenDichVu: string): string {
  const cleaned = boDauVietNam(tenDichVu)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return cleaned.length >= 2 ? cleaned : 'DICH_VU';
}

function parseTruongThongTin(raw: Prisma.JsonValue): DinhNghiaTruongDichVuDto[] {
  if (!Array.isArray(raw)) return [];
  const out: DinhNghiaTruongDichVuDto[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj['id'] === 'string' ? obj['id'] : '';
    const maTruong = typeof obj['maTruong'] === 'string' ? obj['maTruong'] : '';
    const nhan = typeof obj['nhan'] === 'string' ? obj['nhan'] : '';
    const loaiRaw = typeof obj['loai'] === 'string' ? obj['loai'] : 'text';
    if (!id || !maTruong || !nhan) continue;
    const loai = (
      ['text', 'email', 'url', 'number', 'date', 'select'].includes(loaiRaw) ? loaiRaw : 'text'
    ) as DinhNghiaTruongDichVuDto['loai'];
    out.push({
      id,
      maTruong,
      nhan,
      loai,
      ...(typeof obj['placeholder'] === 'string' && obj['placeholder']
        ? { placeholder: obj['placeholder'] }
        : {}),
      ...(typeof obj['batBuoc'] === 'boolean' ? { batBuoc: obj['batBuoc'] } : {}),
      ...(Array.isArray(obj['tuyChon'])
        ? { tuyChon: obj['tuyChon'].filter((x): x is string => typeof x === 'string') }
        : {}),
      ...(typeof obj['hienThiTomTat'] === 'boolean' ? { hienThiTomTat: obj['hienThiTomTat'] } : {}),
    });
  }
  return out;
}

function parseGiaTriTruong(raw: Prisma.JsonValue): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string') {
      out[k] = v;
    } else if (v !== null && v !== undefined) {
      out[k] = String(v);
    }
  }
  return out;
}

function chuanHoaChuoiTuyChon(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

const EMAIL_HOP_LE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function laDanhMucGmail(dm?: { maKhoa?: string | null; tenDichVu?: string | null } | null): boolean {
  if (!dm) return false;
  if ((dm.maKhoa ?? '').trim().toUpperCase() === 'GMAIL') return true;
  const ten = boDauVietNam(dm.tenDichVu ?? '').toLowerCase();
  return /\bgmail\b/.test(ten) || /\bemail\b/.test(ten);
}

function layGmailDuocCapTuDichVuList(
  dsDichVu: ReadonlyArray<{
    daCap: boolean;
    thongTinQuanLy: string;
    tinhTrangThuHoi?: TinhTrangThuHoiDichVu | string;
    danhMucDichVu?: { maKhoa?: string | null; tenDichVu?: string | null } | null;
  }>,
): string | null {
  for (const item of dsDichVu) {
    if (!item.daCap) continue;
    if (item.tinhTrangThuHoi === TinhTrangThuHoiDichVu.DA_THU_HOI) continue;
    if (!laDanhMucGmail(item.danhMucDichVu)) continue;
    const candidate = item.thongTinQuanLy.trim();
    if (EMAIL_HOP_LE_REGEX.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

function chuanHoaDanhSachEmail(list: readonly string[] | undefined): string[] {
  if (!list || list.length === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const email = raw.trim();
    if (!email) continue;
    const key = email.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(email);
    }
  }
  return out;
}

function timMocCanhBaoPhuHop(
  soNgayConLai: number,
  mocCanhBao: readonly MocCanhBaoHanDto[],
): MocCanhBaoHanDto | null {
  const sorted = [...mocCanhBao].sort((a, b) => a.soNgayToiDa - b.soNgayToiDa);
  for (const moc of sorted) {
    if (soNgayConLai <= moc.soNgayToiDa) {
      return moc;
    }
  }
  return null;
}

function mapLichSuGiaHan(row: LichSuGiaHanDichVu): LichSuGiaHanDichVuDto {
  return {
    id: row.id,
    ngayGiaHan: dateToIso(row.ngayGiaHan) ?? '',
    hanCu: dateToIso(row.hanCu),
    hanMoi: dateToIso(row.hanMoi) ?? '',
    nguoiThucHien: row.nguoiThucHien,
    nguoiThucHienId: row.nguoiThucHienId,
    ghiChu: row.ghiChu,
    ngayTao: row.ngayTao.toISOString(),
  };
}

function mapDanhMuc(row: DanhMucDichVuCntt): DinhNghiaDichVuDto {
  return {
    id: row.id,
    maKhoa: row.maKhoa,
    maDichVu: row.maDichVu,
    tenDichVu: row.tenDichVu,
    moTaQuanLy: row.moTaQuanLy,
    nhanThongTinChinh: row.nhanThongTinChinh,
    placeholderThongTinChinh: row.placeholderThongTinChinh,
    phamVi: row.phamVi,
    macDinhCoThoiHan: row.macDinhCoThoiHan,
    macDinhHienThiNhanVien: row.macDinhHienThiNhanVien,
    dangSuDung: row.dangSuDung,
    thuTu: row.thuTu,
    truongThongTin: parseTruongThongTin(row.truongThongTin),
    nguoiPhuTrachMacDinh: row.nguoiPhuTrachMacDinh,
    emailThongBaoMacDinh: row.emailThongBaoMacDinh,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function mapDichVuNhanVien(
  row: DichVuNhanVien & { lichSuGiaHan: LichSuGiaHanDichVu[] },
): DichVuNhanVienDto {
  return {
    id: row.id,
    nhanVienId: row.nhanVienId,
    danhMucDichVuId: row.danhMucDichVuId,
    loai: row.danhMucDichVuId,
    daCap: row.daCap,
    daKichHoat: row.daKichHoat,
    thongTinQuanLy: row.thongTinQuanLy,
    chiTietPhu: row.chiTietPhu,
    ngayCap: dateToIso(row.ngayCap),
    ngayHetHan: dateToIso(row.ngayHetHan),
    tinhTrangThuHoi: row.tinhTrangThuHoi,
    ngayThuHoi: dateToIso(row.ngayThuHoi),
    ghiChuThuHoi: row.ghiChuThuHoi,
    nguoiPhuTrach: row.nguoiPhuTrach,
    emailThongBao: row.emailThongBao,
    giaTriTruong: parseGiaTriTruong(row.giaTriTruong),
    ghiChu: row.ghiChu,
    lichSuGiaHan: row.lichSuGiaHan.map(mapLichSuGiaHan),
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function mapNhanVien(row: NhanVienFullRow): NhanVienDichVuDto {
  const dichVuMap: Record<string, DichVuNhanVienDto> = {};
  for (const dv of row.dichVu) {
    dichVuMap[dv.danhMucDichVuId] = mapDichVuNhanVien(dv);
  }
  const gioiTinhRaw = row.gioiTinh;
  const gioiTinh: GioiTinhNhanVien | null =
    gioiTinhRaw === 'Nam' || gioiTinhRaw === 'Nữ' || gioiTinhRaw === 'Khác' ? gioiTinhRaw : null;

  return {
    id: row.id,
    maNhanVien: row.maNhanVien,
    hoTen: row.hoTen,
    soCccd: row.soCccd,
    ngaySinh: dateToIso(row.ngaySinh),
    gioiTinh,
    khoaPhongId: row.khoaPhongId,
    khoaPhong: row.khoaPhong?.tenKhoaPhong ?? row.tenKhoaPhong,
    chucDanh: row.chucDanh,
    soDienThoai: row.soDienThoai,
    emailCaNhan: row.emailCaNhan,
    trangThaiLamViec: row.trangThaiLamViec,
    ngayNghiViec: dateToIso(row.ngayNghiViec),
    lyDoNghiViec: row.lyDoNghiViec,
    daHoanTatThuHoi: row.daHoanTatThuHoi,
    ngayHoanTatThuHoi: dateToIso(row.ngayHoanTatThuHoi),
    nguoiXacNhanThuHoi: row.nguoiXacNhanThuHoi,
    dichVu: dichVuMap,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function mapDichVuHeThong(row: DichVuHeThongFullRow): DichVuHeThongDto {
  return {
    id: row.id,
    dichVuId: row.danhMucDichVuId,
    danhMucDichVuId: row.danhMucDichVuId,
    khoaPhongId: row.khoaPhongId,
    donViSuDung: row.khoaPhong?.tenKhoaPhong ?? row.donViSuDung,
    tenDoiTuong: row.tenDoiTuong,
    thongTinQuanLy: row.thongTinQuanLy,
    chiTietPhu: row.chiTietPhu,
    daKichHoat: row.daKichHoat,
    ngayBatDau: dateToIso(row.ngayBatDau),
    ngayHetHan: dateToIso(row.ngayHetHan),
    nguoiPhuTrach: row.nguoiPhuTrach,
    emailThongBao: row.emailThongBao,
    giaTriTruong: parseGiaTriTruong(row.giaTriTruong),
    lichSuGiaHan: row.lichSuGiaHan.map(mapLichSuGiaHan),
    ghiChu: row.ghiChu,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function mapNhatKyGmail(row: NhatKyNhacHanGmail): BanGhiGuiGmailDto {
  return {
    id: row.id,
    thoiGianGuiIso: row.thoiGianGui.toISOString(),
    nguon: row.nguon,
    dichVuNhanVienId: row.dichVuNhanVienId,
    dichVuHeThongId: row.dichVuHeThongId,
    dichVuId: row.danhMucDichVuId,
    tenDichVu: row.tenDichVu,
    doiTuong: row.doiTuong,
    mocId: row.mocId,
    mocNhan: row.mocNhan,
    soNgayConLai: row.soNgayConLai,
    ngayQuet: row.ngayQuet,
    cheDoGui: row.cheDoGui,
    emailNhan: row.emailNhan,
    tieuDe: row.tieuDe,
    trangThaiGui: row.trangThaiGui,
    smtpMessageId: row.smtpMessageId,
    thongBaoLoi: row.thongBaoLoi,
  };
}

@Injectable()
export class DichVuCnttService {
  private readonly logger = new Logger(DichVuCnttService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly encryption: EncryptionService,
    private readonly auditLog: AuditLogService,
    private readonly smtpGmail: SmtpGmailService,
  ) {}

  // ==========================================================================
  // PHAM VI DU LIEU & HELPERS NOI BO
  // ==========================================================================

  private taoDieuKienNhanVienTheoPhamVi(
    user: NguoiDungXacThuc,
  ): Prisma.NhanVienBenhVienWhereInput {
    if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
      return {};
    }
    if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
      return {
        khoaPhong: {
          coSoId: { in: user.coSoIds },
        },
      };
    }
    return {
      khoaPhongId: { in: user.khoaPhongIds },
    };
  }

  private taoDieuKienHeThongTheoPhamVi(
    user: NguoiDungXacThuc,
  ): Prisma.DichVuHeThongCnttWhereInput {
    if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
      return {};
    }
    if (user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO) {
      return {
        OR: [{ khoaPhongId: null }, { khoaPhong: { coSoId: { in: user.coSoIds } } }],
      };
    }
    return {
      OR: [{ khoaPhongId: null }, { khoaPhongId: { in: user.khoaPhongIds } }],
    };
  }

  private kiemTraQuyenTruyCapNhanVien(
    user: NguoiDungXacThuc,
    nv: Pick<NhanVienBenhVien, 'khoaPhongId' | 'tenKhoaPhong'> & {
      khoaPhong?: { id: string; coSoId: string | null; tenKhoaPhong: string } | null;
    },
  ): void {
    if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
      return;
    }
    if (!nv.khoaPhongId) {
      throw new ForbiddenException({
        maLoi: 'NGOAI_PHAM_VI_DU_LIEU',
        thongDiep:
          'Hồ sơ nhân viên này chưa gắn khoa phòng trong phạm vi được cấp phép cho tài khoản của bạn.',
      });
    }
    kiemTraQuyenTruyCapKhoaPhong(
      user,
      nv.khoaPhongId,
      nv.khoaPhong?.coSoId ?? null,
      nv.khoaPhong?.tenKhoaPhong ?? nv.tenKhoaPhong,
    );
  }

  private kiemTraTruongBatBuoc(
    truongThongTin: readonly DinhNghiaTruongDichVuDto[],
    giaTriTruong: Record<string, string>,
  ): void {
    for (const tr of truongThongTin) {
      if (!tr.batBuoc) continue;
      const val = (giaTriTruong[tr.maTruong] ?? '').trim();
      if (!val) {
        throw new BadRequestException({
          maLoi: 'DU_LIEU_KHONG_HOP_LE',
          thongDiep: `Vui lòng nhập trường bắt buộc "${tr.nhan}".`,
          chiTiet: { maTruong: tr.maTruong, nhan: tr.nhan },
        });
      }
    }
  }

  private async layNhanVienHoacBaoLoi(
    id: string,
    user: NguoiDungXacThuc,
  ): Promise<NhanVienFullRow> {
    const nv = await this.prisma.nhanVienBenhVien.findFirst({
      where: { id, ngayLuuTru: null },
      include: INCLUDE_NHAN_VIEN_FULL,
    });
    if (!nv) {
      throw new NotFoundException('Không tìm thấy hồ sơ nhân viên.');
    }
    this.kiemTraQuyenTruyCapNhanVien(user, nv);
    return nv;
  }

  private kiemTraQuyenGhiHeThongToanVien(user: NguoiDungXacThuc): void {
    if (laNguoiDungRoot(user.vaiTro) || user.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN) {
      return;
    }
    throw new ForbiddenException({
      maLoi: 'NGOAI_PHAM_VI_DU_LIEU',
      thongDiep:
        'Chỉ tài khoản có phạm vi Toàn bệnh viện mới được tạo, chỉnh sửa hoặc xóa dịch vụ hệ thống cấp Toàn bệnh viện.',
    });
  }

  private async layHeThongHoacBaoLoi(
    id: string,
    user: NguoiDungXacThuc,
  ): Promise<DichVuHeThongFullRow> {
    const ht = await this.prisma.dichVuHeThongCntt.findFirst({
      where: { id, ngayLuuTru: null },
      include: INCLUDE_HE_THONG_FULL,
    });
    if (!ht) {
      throw new NotFoundException('Không tìm thấy dịch vụ đơn vị / hệ thống.');
    }
    if (ht.khoaPhongId) {
      kiemTraQuyenTruyCapKhoaPhong(
        user,
        ht.khoaPhongId,
        ht.khoaPhong?.coSoId ?? null,
        ht.khoaPhong?.tenKhoaPhong ?? ht.donViSuDung,
      );
    } else {
      this.kiemTraQuyenGhiHeThongToanVien(user);
    }
    return ht;
  }

  // ==========================================================================
  // 0. TONG HOP BOOTSTRAP
  // ==========================================================================

  async layTongHop(user: NguoiDungXacThuc): Promise<DichVuCnttTongHopDto> {
    const ngayMayChuIso = layNgayHomNayVietnamIso();
    const [danhMucDichVu, nhanVien, dichVuHeThong, cauHinhVaSmtp, lichSuGuiGmail] =
      await Promise.all([
        this.danhSachDanhMuc(),
        this.danhSachNhanVien(user),
        this.danhSachDichVuHeThong(user),
        this.layCauHinhNhacHanVaSmtp(),
        this.danhSachLichSuGmail(100, user),
      ]);

    return {
      ngayMayChuIso,
      danhMucDichVu,
      nhanVien,
      dichVuHeThong,
      cauHinhNhacHan: cauHinhVaSmtp.cauHinhNhacHan,
      trangThaiSmtp: cauHinhVaSmtp.trangThaiSmtp,
      lichSuGuiGmail,
    };
  }

  // ==========================================================================
  // 1. DANH MUC DICH VU DONG
  // ==========================================================================

  async danhSachDanhMuc(): Promise<DinhNghiaDichVuDto[]> {
    const rows = await this.prisma.danhMucDichVuCntt.findMany({
      where: { ngayLuuTru: null },
      orderBy: [{ thuTu: 'asc' }, { maDichVu: 'asc' }],
    });
    return rows.map(mapDanhMuc);
  }

  async taoDanhMuc(
    input: TaoDanhMucDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DinhNghiaDichVuDto> {
    const existingAll = await this.prisma.danhMucDichVuCntt.findMany({
      select: { maKhoa: true, maDichVu: true, thuTu: true },
    });

    const maKhoaSet = new Set(existingAll.map((r) => r.maKhoa.toUpperCase()));
    const maDichVuSet = new Set(existingAll.map((r) => r.maDichVu.toUpperCase()));

    let maKhoa = input.maKhoa ? input.maKhoa.trim().toUpperCase() : taoMaKhoaTuTen(input.tenDichVu);
    if (input.maKhoa && maKhoaSet.has(maKhoa)) {
      throw new ConflictException(`Mã khóa dịch vụ "${maKhoa}" đã tồn tại.`);
    }
    if (!input.maKhoa) {
      let idx = 2;
      const base = maKhoa;
      while (maKhoaSet.has(maKhoa)) {
        maKhoa = `${base}_${idx}`;
        idx += 1;
      }
    }

    let maDichVu = input.maDichVu?.trim() ?? '';
    if (maDichVu) {
      if (maDichVuSet.has(maDichVu.toUpperCase())) {
        throw new ConflictException(`Mã dịch vụ "${maDichVu}" đã tồn tại.`);
      }
    } else {
      let maxNum = 0;
      for (const r of existingAll) {
        const n = Number.parseInt(r.maDichVu, 10);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
      let nextNum = maxNum + 1;
      maDichVu = String(nextNum).padStart(2, '0');
      while (maDichVuSet.has(maDichVu.toUpperCase())) {
        nextNum += 1;
        maDichVu = String(nextNum).padStart(2, '0');
      }
    }

    const maxThuTu = existingAll.reduce((m, r) => (r.thuTu > m ? r.thuTu : m), 0);
    const thuTu = input.thuTu ?? maxThuTu + 1;
    const phamVi = input.phamVi as PhamViDichVuCntt;
    const macDinhHienThiNhanVien =
      phamVi === PhamViDichVuCntt.CA_NHAN ? Boolean(input.macDinhHienThiNhanVien) : false;

    const created = await this.prisma.danhMucDichVuCntt.create({
      data: {
        maKhoa,
        maDichVu,
        tenDichVu: input.tenDichVu.trim(),
        moTaQuanLy: input.moTaQuanLy.trim(),
        nhanThongTinChinh: input.nhanThongTinChinh.trim() || 'Thông tin quản lý',
        placeholderThongTinChinh: input.placeholderThongTinChinh.trim(),
        phamVi,
        macDinhCoThoiHan: input.macDinhCoThoiHan,
        macDinhHienThiNhanVien,
        dangSuDung: true,
        thuTu,
        truongThongTin: input.truongThongTin as unknown as Prisma.InputJsonValue,
        nguoiPhuTrachMacDinh: chuanHoaChuoiTuyChon(input.nguoiPhuTrachMacDinh),
        emailThongBaoMacDinh: chuanHoaDanhSachEmail(input.emailThongBaoMacDinh),
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'TAO_DANH_MUC_DICH_VU',
      doiTuong: 'DANH_MUC_DICH_VU_CNTT',
      doiTuongId: created.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: { maKhoa: created.maKhoa, maDichVu: created.maDichVu, tenDichVu: created.tenDichVu },
    });

    return mapDanhMuc(created);
  }

  async capNhatDanhMuc(
    id: string,
    input: CapNhatDanhMucDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DinhNghiaDichVuDto> {
    const existing = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id, ngayLuuTru: null },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ CNTT.');
    }

    if (input.maKhoa !== undefined) {
      const maKhoaMoi = input.maKhoa.trim().toUpperCase();
      if (maKhoaMoi !== existing.maKhoa) {
        const dup = await this.prisma.danhMucDichVuCntt.findUnique({
          where: { maKhoa: maKhoaMoi },
          select: { id: true },
        });
        if (dup) throw new ConflictException(`Mã khóa dịch vụ "${maKhoaMoi}" đã tồn tại.`);
      }
    }

    if (input.maDichVu !== undefined) {
      const maMoi = input.maDichVu.trim();
      if (maMoi !== existing.maDichVu) {
        const dup = await this.prisma.danhMucDichVuCntt.findUnique({
          where: { maDichVu: maMoi },
          select: { id: true },
        });
        if (dup) throw new ConflictException(`Mã dịch vụ "${maMoi}" đã tồn tại.`);
      }
    }

    // Bao toan maTruong cho cac truong da ton tai (trung id) de khong mat du lieu giaTriTruong cu
    let truongThongTinCapNhat: Prisma.InputJsonValue | undefined;
    if (input.truongThongTin !== undefined) {
      const existingFields = parseTruongThongTin(existing.truongThongTin);
      const existingById = new Map(existingFields.map((f) => [f.id, f]));
      const merged = input.truongThongTin.map((tr) => {
        const old = existingById.get(tr.id);
        return {
          ...tr,
          maTruong: old ? old.maTruong : tr.maTruong,
        };
      });
      const seenKeys = new Set<string>();
      for (const tr of merged) {
        const key = tr.maTruong.toLowerCase();
        if (seenKeys.has(key)) {
          throw new BadRequestException(
            `Mã trường "${tr.maTruong}" bị trùng lặp sau khi cập nhật danh mục dịch vụ.`,
          );
        }
        seenKeys.add(key);
      }
      truongThongTinCapNhat = merged as unknown as Prisma.InputJsonValue;
    }

    const nextPhamVi = (input.phamVi ?? existing.phamVi) as PhamViDichVuCntt;
    const nextHienThiNv =
      nextPhamVi === PhamViDichVuCntt.CA_NHAN
        ? (input.macDinhHienThiNhanVien ?? existing.macDinhHienThiNhanVien)
        : false;

    const updated = await this.prisma.danhMucDichVuCntt.update({
      where: { id },
      data: {
        ...(input.maKhoa !== undefined ? { maKhoa: input.maKhoa.trim().toUpperCase() } : {}),
        ...(input.maDichVu !== undefined ? { maDichVu: input.maDichVu.trim() } : {}),
        ...(input.tenDichVu !== undefined ? { tenDichVu: input.tenDichVu.trim() } : {}),
        ...(input.moTaQuanLy !== undefined ? { moTaQuanLy: input.moTaQuanLy.trim() } : {}),
        ...(input.nhanThongTinChinh !== undefined
          ? { nhanThongTinChinh: input.nhanThongTinChinh.trim() || 'Thông tin quản lý' }
          : {}),
        ...(input.placeholderThongTinChinh !== undefined
          ? { placeholderThongTinChinh: input.placeholderThongTinChinh.trim() }
          : {}),
        phamVi: nextPhamVi,
        ...(input.macDinhCoThoiHan !== undefined
          ? { macDinhCoThoiHan: input.macDinhCoThoiHan }
          : {}),
        macDinhHienThiNhanVien: nextHienThiNv,
        ...(input.dangSuDung !== undefined ? { dangSuDung: input.dangSuDung } : {}),
        ...(input.thuTu !== undefined ? { thuTu: input.thuTu } : {}),
        ...(truongThongTinCapNhat !== undefined ? { truongThongTin: truongThongTinCapNhat } : {}),
        ...(input.nguoiPhuTrachMacDinh !== undefined
          ? { nguoiPhuTrachMacDinh: chuanHoaChuoiTuyChon(input.nguoiPhuTrachMacDinh) }
          : {}),
        ...(input.emailThongBaoMacDinh !== undefined
          ? { emailThongBaoMacDinh: chuanHoaDanhSachEmail(input.emailThongBaoMacDinh) }
          : {}),
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_DANH_MUC_DICH_VU',
      doiTuong: 'DANH_MUC_DICH_VU_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { tenDichVu: existing.tenDichVu, phamVi: existing.phamVi },
      duLieuSau: { tenDichVu: updated.tenDichVu, phamVi: updated.phamVi },
    });

    return mapDanhMuc(updated);
  }

  async doiTrangThaiDanhMuc(
    id: string,
    dangSuDung: boolean,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DinhNghiaDichVuDto> {
    const existing = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id, ngayLuuTru: null },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ CNTT.');
    }

    const updated = await this.prisma.danhMucDichVuCntt.update({
      where: { id },
      data: { dangSuDung },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'DOI_TRANG_THAI_DANH_MUC_DICH_VU',
      doiTuong: 'DANH_MUC_DICH_VU_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { tenDichVu: existing.tenDichVu, dangSuDung: existing.dangSuDung },
      duLieuSau: { tenDichVu: updated.tenDichVu, dangSuDung: updated.dangSuDung },
    });

    return mapDanhMuc(updated);
  }

  async xoaDanhMuc(
    id: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ id: string }> {
    const existing = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id, ngayLuuTru: null },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ CNTT.');
    }

    const [activeNvCount, activeHtCount] = await Promise.all([
      this.prisma.dichVuNhanVien.count({
        where: {
          danhMucDichVuId: id,
          daCap: true,
          nhanVien: { ngayLuuTru: null },
        },
      }),
      this.prisma.dichVuHeThongCntt.count({
        where: {
          danhMucDichVuId: id,
          ngayLuuTru: null,
        },
      }),
    ]);

    if (activeNvCount > 0 || activeHtCount > 0) {
      const parts: string[] = [];
      if (activeNvCount > 0) parts.push(`${activeNvCount} hồ sơ nhân viên`);
      if (activeHtCount > 0) parts.push(`${activeHtCount} dịch vụ đơn vị/hệ thống`);
      throw new ConflictException(
        `Không thể xóa dịch vụ "${existing.tenDichVu}" vì đang được sử dụng bởi ${parts.join(' và ')}. Vui lòng chuyển sang trạng thái ngừng sử dụng.`,
      );
    }

    const [remainingActiveNvRefs, totalHtRefs] = await Promise.all([
      this.prisma.dichVuNhanVien.count({ where: { danhMucDichVuId: id, daCap: true } }),
      this.prisma.dichVuHeThongCntt.count({ where: { danhMucDichVuId: id } }),
    ]);

    if (remainingActiveNvRefs === 0 && totalHtRefs === 0) {
      await this.prisma.$transaction([
        this.prisma.dichVuNhanVien.deleteMany({ where: { danhMucDichVuId: id, daCap: false } }),
        this.prisma.danhMucDichVuCntt.delete({ where: { id } }),
      ]);
    } else {
      await this.prisma.danhMucDichVuCntt.update({
        where: { id },
        data: { ngayLuuTru: new Date(), dangSuDung: false },
      });
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XOA_DANH_MUC_DICH_VU',
      doiTuong: 'DANH_MUC_DICH_VU_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { maKhoa: existing.maKhoa, tenDichVu: existing.tenDichVu },
    });

    return { id };
  }

  // ==========================================================================
  // 2. NHAN VIEN BENH VIEN & DICH VU NHAN VIEN
  // ==========================================================================

  async danhSachNhanVien(user: NguoiDungXacThuc): Promise<NhanVienDichVuDto[]> {
    const scopeWhere = this.taoDieuKienNhanVienTheoPhamVi(user);
    const rows = await this.prisma.nhanVienBenhVien.findMany({
      where: { ngayLuuTru: null, ...scopeWhere },
      include: INCLUDE_NHAN_VIEN_FULL,
      orderBy: [{ ngayTao: 'desc' }, { hoTen: 'asc' }],
    });
    return rows.map(mapNhanVien);
  }

  async traCuuCccd(cccd: string, user: NguoiDungXacThuc): Promise<NhanVienDichVuDto | null> {
    if (cccd.length > 64) {
      throw new BadRequestException('Số CCCD tra cứu không hợp lệ.');
    }
    const digits = cccd.replace(/\D+/g, '');
    if (digits.length !== 12) {
      throw new BadRequestException('Số CCCD tra cứu phải gồm đúng 12 chữ số.');
    }
    const scopeWhere = this.taoDieuKienNhanVienTheoPhamVi(user);
    const found = await this.prisma.nhanVienBenhVien.findFirst({
      where: { soCccd: digits, ngayLuuTru: null, ...scopeWhere },
      include: INCLUDE_NHAN_VIEN_FULL,
    });
    return found ? mapNhanVien(found) : null;
  }

  async taoNhanVien(
    input: TaoNhanVienDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    let khoaPhongId = input.khoaPhongId ?? null;
    let tenKhoaPhong = input.tenKhoaPhong.trim();

    if (khoaPhongId) {
      const kp = await this.prisma.khoaPhong.findFirst({
        where: { id: khoaPhongId, ngayLuuTru: null },
        select: { id: true, coSoId: true, tenKhoaPhong: true },
      });
      if (!kp) {
        throw new NotFoundException('Không tìm thấy khoa phòng đã chọn.');
      }
      kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);
      khoaPhongId = kp.id;
      tenKhoaPhong = kp.tenKhoaPhong;
    } else if (
      !laNguoiDungRoot(actor.vaiTro) &&
      actor.phamViDuLieu !== PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
    ) {
      throw new ForbiddenException(
        'Vui lòng chọn khoa phòng thuộc phạm vi được phân công khi tạo hồ sơ nhân viên.',
      );
    }

    const soCccd = input.soCccd.trim();
    const dupCccd = await this.prisma.nhanVienBenhVien.findUnique({
      where: { soCccd },
      select: { id: true, hoTen: true, ngayLuuTru: true },
    });
    if (dupCccd) {
      throw new ConflictException(
        dupCccd.ngayLuuTru
          ? `Số CCCD ${soCccd} đã tồn tại trong hồ sơ lưu trữ (${dupCccd.hoTen}).`
          : `Số CCCD ${soCccd} đã được sử dụng cho nhân viên "${dupCccd.hoTen}".`,
      );
    }

    let maNhanVien = input.maNhanVien?.trim().toUpperCase() ?? '';
    if (maNhanVien) {
      const dupMa = await this.prisma.nhanVienBenhVien.findUnique({
        where: { maNhanVien },
        select: { id: true, hoTen: true },
      });
      if (dupMa) {
        throw new ConflictException(
          `Mã nhân viên "${maNhanVien}" đã tồn tại (${dupMa.hoTen}).`,
        );
      }
    } else {
      const existingCodes = await this.prisma.nhanVienBenhVien.findMany({
        select: { maNhanVien: true },
      });
      const used = new Set(existingCodes.map((r) => r.maNhanVien.toUpperCase()));
      let maxNum = 0;
      for (const r of existingCodes) {
        const m = /(\d+)$/.exec(r.maNhanVien);
        if (m?.[1]) {
          const n = Number.parseInt(m[1], 10);
          if (Number.isFinite(n) && n > maxNum) maxNum = n;
        }
      }
      let next = maxNum + 1;
      maNhanVien = `NV-${String(next).padStart(4, '0')}`;
      while (used.has(maNhanVien)) {
        next += 1;
        maNhanVien = `NV-${String(next).padStart(4, '0')}`;
      }
    }

    const created = await this.prisma.nhanVienBenhVien.create({
      data: {
        maNhanVien,
        hoTen: input.hoTen.trim(),
        soCccd,
        ngaySinh: isoToUtcDate(input.ngaySinh),
        gioiTinh: input.gioiTinh ?? null,
        khoaPhongId,
        tenKhoaPhong,
        chucDanh: input.chucDanh.trim(),
        soDienThoai: chuanHoaChuoiTuyChon(input.soDienThoai),
        emailCaNhan: chuanHoaChuoiTuyChon(input.emailCaNhan),
      },
      include: INCLUDE_NHAN_VIEN_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'TAO_NHAN_VIEN_DICH_VU',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: created.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        maNhanVien: created.maNhanVien,
        hoTen: created.hoTen,
        tenKhoaPhong: created.tenKhoaPhong,
      },
    });

    return mapNhanVien(created);
  }

  async capNhatNhanVien(
    id: string,
    input: CapNhatNhanVienDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const existing = await this.layNhanVienHoacBaoLoi(id, actor);

    if (input.maNhanVien !== undefined) {
      const maMoi = input.maNhanVien.trim().toUpperCase();
      if (maMoi !== existing.maNhanVien) {
        const dup = await this.prisma.nhanVienBenhVien.findUnique({
          where: { maNhanVien: maMoi },
          select: { id: true, hoTen: true },
        });
        if (dup) {
          throw new ConflictException(`Mã nhân viên "${maMoi}" đã tồn tại (${dup.hoTen}).`);
        }
      }
    }

    if (input.soCccd !== undefined) {
      const cccdMoi = input.soCccd.trim();
      if (cccdMoi !== existing.soCccd) {
        const dup = await this.prisma.nhanVienBenhVien.findUnique({
          where: { soCccd: cccdMoi },
          select: { id: true, hoTen: true },
        });
        if (dup) {
          throw new ConflictException(
            `Số CCCD ${cccdMoi} đã được sử dụng cho nhân viên "${dup.hoTen}".`,
          );
        }
      }
    }

    let khoaPhongId = input.khoaPhongId !== undefined ? input.khoaPhongId : existing.khoaPhongId;
    let tenKhoaPhong =
      input.tenKhoaPhong !== undefined ? input.tenKhoaPhong.trim() : existing.tenKhoaPhong;

    if (input.khoaPhongId !== undefined && input.khoaPhongId !== null) {
      const kp = await this.prisma.khoaPhong.findFirst({
        where: { id: input.khoaPhongId, ngayLuuTru: null },
        select: { id: true, coSoId: true, tenKhoaPhong: true },
      });
      if (!kp) throw new NotFoundException('Không tìm thấy khoa phòng đã chọn.');
      kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);
      khoaPhongId = kp.id;
      tenKhoaPhong = kp.tenKhoaPhong;
    } else if (
      input.khoaPhongId === null &&
      !laNguoiDungRoot(actor.vaiTro) &&
      actor.phamViDuLieu !== PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
    ) {
      throw new ForbiddenException('Không thể bỏ gắn khoa phòng ngoài phạm vi quản lý.');
    }

    const updated = await this.prisma.nhanVienBenhVien.update({
      where: { id },
      data: {
        ...(input.maNhanVien !== undefined
          ? { maNhanVien: input.maNhanVien.trim().toUpperCase() }
          : {}),
        ...(input.hoTen !== undefined ? { hoTen: input.hoTen.trim() } : {}),
        ...(input.soCccd !== undefined ? { soCccd: input.soCccd.trim() } : {}),
        ...(input.ngaySinh !== undefined ? { ngaySinh: isoToUtcDate(input.ngaySinh) } : {}),
        ...(input.gioiTinh !== undefined ? { gioiTinh: input.gioiTinh ?? null } : {}),
        khoaPhongId,
        tenKhoaPhong,
        ...(input.chucDanh !== undefined ? { chucDanh: input.chucDanh.trim() } : {}),
        ...(input.soDienThoai !== undefined
          ? { soDienThoai: chuanHoaChuoiTuyChon(input.soDienThoai) }
          : {}),
        ...(input.emailCaNhan !== undefined
          ? { emailCaNhan: chuanHoaChuoiTuyChon(input.emailCaNhan) }
          : {}),
      },
      include: INCLUDE_NHAN_VIEN_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_NHAN_VIEN_DICH_VU',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { hoTen: existing.hoTen, tenKhoaPhong: existing.tenKhoaPhong },
      duLieuSau: { hoTen: updated.hoTen, tenKhoaPhong: updated.tenKhoaPhong },
    });

    return mapNhanVien(updated);
  }

  async xoaNhanVien(
    id: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ id: string }> {
    const existing = await this.layNhanVienHoacBaoLoi(id, actor);

    await this.prisma.nhanVienBenhVien.delete({
      where: { id },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XOA_NHAN_VIEN_DICH_VU',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: {
        maNhanVien: existing.maNhanVien,
        hoTen: existing.hoTen,
        tenKhoaPhong: existing.tenKhoaPhong,
        soDichVuLienQuan: existing.dichVu.length,
      },
    });

    return { id };
  }

  async luuDichVuNhanVien(
    nhanVienId: string,
    danhMucId: string,
    input: LuuDichVuNhanVienInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const nv = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const danhMuc = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id: danhMucId, ngayLuuTru: null },
    });
    if (!danhMuc) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ CNTT.');
    }

    const giaTriTruong = input.daCap ? (input.giaTriTruong ?? {}) : {};
    if (input.daCap && !input.chiDanhDauCo) {
      const truongList = parseTruongThongTin(danhMuc.truongThongTin);
      this.kiemTraTruongBatBuoc(truongList, giaTriTruong);
    }

    const existingDv = nv.dichVu.find((d) => d.danhMucDichVuId === danhMucId);
    const todayIso = layNgayHomNayVietnamIso();
    const todayDate = isoToUtcDate(todayIso)!;

    const tinhTrangThuHoi: TinhTrangThuHoiDichVu = !input.daCap
      ? TinhTrangThuHoiDichVu.KHONG_AP_DUNG
      : !input.tinhTrangThuHoi || input.tinhTrangThuHoi === TinhTrangThuHoiDichVu.KHONG_AP_DUNG
        ? TinhTrangThuHoiDichVu.CHUA_THU_HOI
        : (input.tinhTrangThuHoi as TinhTrangThuHoiDichVu);

    const ngayCapDate = input.daCap ? (isoToUtcDate(input.ngayCap) ?? todayDate) : null;
    const ngayHetHanIso = input.daCap ? (input.ngayHetHan ?? null) : null;
    const ngayHetHanDate = isoToUtcDate(ngayHetHanIso);
    const ngayThuHoiDate =
      input.daCap && tinhTrangThuHoi === TinhTrangThuHoiDichVu.DA_THU_HOI
        ? (isoToUtcDate(input.ngayThuHoi) ?? existingDv?.ngayThuHoi ?? todayDate)
        : null;

    const oldHanIso = dateToIso(existingDv?.ngayHetHan);
    const daTangHan = Boolean(
      input.daCap && existingDv && oldHanIso && ngayHetHanIso && ngayHetHanIso > oldHanIso,
    );

    const dataPayload = {
      daCap: input.daCap,
      daKichHoat: input.daCap ? input.daKichHoat : false,
      thongTinQuanLy: input.daCap ? input.thongTinQuanLy.trim() : '',
      chiTietPhu: input.daCap ? chuanHoaChuoiTuyChon(input.chiTietPhu) : null,
      ngayCap: ngayCapDate,
      ngayHetHan: ngayHetHanDate,
      tinhTrangThuHoi,
      ngayThuHoi: ngayThuHoiDate,
      ghiChuThuHoi:
        input.daCap && tinhTrangThuHoi !== TinhTrangThuHoiDichVu.CHUA_THU_HOI
          ? chuanHoaChuoiTuyChon(input.ghiChuThuHoi ?? existingDv?.ghiChuThuHoi)
          : null,
      nguoiPhuTrach: input.daCap ? chuanHoaChuoiTuyChon(input.nguoiPhuTrach) : null,
      emailThongBao: input.daCap ? chuanHoaDanhSachEmail(input.emailThongBao) : [],
      giaTriTruong: giaTriTruong as unknown as Prisma.InputJsonValue,
      ghiChu: chuanHoaChuoiTuyChon(input.ghiChu),
    };

    await this.prisma.$transaction(async (tx) => {
      const saved = await tx.dichVuNhanVien.upsert({
        where: {
          nhanVienId_danhMucDichVuId: { nhanVienId, danhMucDichVuId: danhMucId },
        },
        create: {
          nhanVienId,
          danhMucDichVuId: danhMucId,
          ...dataPayload,
        },
        update: dataPayload,
      });

      if (daTangHan && ngayHetHanDate) {
        await tx.lichSuGiaHanDichVu.create({
          data: {
            dichVuNhanVienId: saved.id,
            ngayGiaHan: todayDate,
            hanCu: existingDv?.ngayHetHan ?? null,
            hanMoi: ngayHetHanDate,
            nguoiThucHien: actor.hoTen,
            nguoiThucHienId: actor.id,
            ghiChu: chuanHoaChuoiTuyChon(input.lyDoGiaHan) ?? 'Cập nhật gia hạn dịch vụ.',
          },
        });
      }

      if (
        nv.daHoanTatThuHoi &&
        input.daCap &&
        tinhTrangThuHoi !== TinhTrangThuHoiDichVu.DA_THU_HOI
      ) {
        await tx.nhanVienBenhVien.update({
          where: { id: nhanVienId },
          data: {
            daHoanTatThuHoi: false,
            ngayHoanTatThuHoi: null,
            nguoiXacNhanThuHoi: null,
          },
        });
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_DICH_VU_NHAN_VIEN',
      doiTuong: 'DICH_VU_NHAN_VIEN',
      doiTuongId: `${nhanVienId}:${danhMucId}`,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        maNhanVien: nv.maNhanVien,
        tenDichVu: danhMuc.tenDichVu,
        daCap: input.daCap,
        daKichHoat: dataPayload.daKichHoat,
        ngayHetHan: ngayHetHanIso,
        tinhTrangThuHoi,
      },
    });

    return mapNhanVien(await this.layNhanVienHoacBaoLoi(nhanVienId, actor));
  }

  async kichHoatDichVuNhanVien(
    nhanVienId: string,
    danhMucId: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const nv = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const dv = nv.dichVu.find((d) => d.danhMucDichVuId === danhMucId);
    if (!dv || !dv.daCap) {
      throw new NotFoundException('Nhân viên chưa được cấp dịch vụ này.');
    }

    const todayDate = isoToUtcDate(layNgayHomNayVietnamIso())!;
    await this.prisma.dichVuNhanVien.update({
      where: { id: dv.id },
      data: {
        daKichHoat: true,
        ngayCap: dv.ngayCap ?? todayDate,
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'KICH_HOAT_DICH_VU_NHAN_VIEN',
      doiTuong: 'DICH_VU_NHAN_VIEN',
      doiTuongId: dv.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: { maNhanVien: nv.maNhanVien, danhMucDichVuId: danhMucId, daKichHoat: true },
    });

    return mapNhanVien(await this.layNhanVienHoacBaoLoi(nhanVienId, actor));
  }

  async giaHanDichVuNhanVien(
    nhanVienId: string,
    danhMucId: string,
    input: GiaHanDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const nv = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const dv = nv.dichVu.find((d) => d.danhMucDichVuId === danhMucId);
    if (!dv || !dv.daCap) {
      throw new NotFoundException('Nhân viên chưa được cấp dịch vụ này để gia hạn.');
    }

    const todayIso = layNgayHomNayVietnamIso();
    const todayDate = isoToUtcDate(todayIso)!;
    const hanCuIso = dateToIso(dv.ngayHetHan);
    const soNam = input.soNam ?? 1;
    const hanMoiIso = input.hanMoi
      ? input.hanMoi
      : congNamIso(hanCuIso && hanCuIso > todayIso ? hanCuIso : todayIso, soNam);

    const ngayCapIso = dateToIso(dv.ngayCap);
    if (ngayCapIso && hanMoiIso < ngayCapIso) {
      throw new BadRequestException('Ngày hết hạn mới phải sau hoặc bằng ngày cấp dịch vụ.');
    }
    const hanMoiDate = isoToUtcDate(hanMoiIso)!;

    await this.prisma.$transaction([
      this.prisma.dichVuNhanVien.update({
        where: { id: dv.id },
        data: {
          daKichHoat: true,
          ngayHetHan: hanMoiDate,
        },
      }),
      this.prisma.lichSuGiaHanDichVu.create({
        data: {
          dichVuNhanVienId: dv.id,
          ngayGiaHan: todayDate,
          hanCu: dv.ngayHetHan,
          hanMoi: hanMoiDate,
          nguoiThucHien: actor.hoTen,
          nguoiThucHienId: actor.id,
          ghiChu: chuanHoaChuoiTuyChon(input.ghiChu) ?? `Gia hạn +${soNam} năm.`,
        },
      }),
    ]);

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'GIA_HAN_DICH_VU_NHAN_VIEN',
      doiTuong: 'DICH_VU_NHAN_VIEN',
      doiTuongId: dv.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { hanCu: hanCuIso },
      duLieuSau: { maNhanVien: nv.maNhanVien, hanMoi: hanMoiIso },
    });

    return mapNhanVien(await this.layNhanVienHoacBaoLoi(nhanVienId, actor));
  }

  async capNhatThuHoiDichVu(
    nhanVienId: string,
    danhMucId: string,
    input: CapNhatThuHoiDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const nv = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const dv = nv.dichVu.find((d) => d.danhMucDichVuId === danhMucId);
    if (!dv || !dv.daCap) {
      throw new NotFoundException('Nhân viên chưa được cấp dịch vụ này.');
    }

    const tinhTrangMoi = input.tinhTrangThuHoi as TinhTrangThuHoiDichVu;
    const todayDate = isoToUtcDate(layNgayHomNayVietnamIso())!;
    const ngayThuHoi =
      tinhTrangMoi === TinhTrangThuHoiDichVu.DA_THU_HOI
        ? (isoToUtcDate(input.ngayThuHoi) ?? todayDate)
        : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.dichVuNhanVien.update({
        where: { id: dv.id },
        data: {
          tinhTrangThuHoi: tinhTrangMoi,
          ngayThuHoi,
          ...(input.ghiChuThuHoi !== undefined
            ? { ghiChuThuHoi: chuanHoaChuoiTuyChon(input.ghiChuThuHoi) }
            : {}),
        },
      });

      if (tinhTrangMoi !== TinhTrangThuHoiDichVu.DA_THU_HOI && nv.daHoanTatThuHoi) {
        await tx.nhanVienBenhVien.update({
          where: { id: nhanVienId },
          data: {
            daHoanTatThuHoi: false,
            ngayHoanTatThuHoi: null,
            nguoiXacNhanThuHoi: null,
          },
        });
      }
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_THU_HOI_DICH_VU',
      doiTuong: 'DICH_VU_NHAN_VIEN',
      doiTuongId: dv.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { tinhTrangThuHoi: dv.tinhTrangThuHoi },
      duLieuSau: { maNhanVien: nv.maNhanVien, tinhTrangThuHoi: tinhTrangMoi },
    });

    return mapNhanVien(await this.layNhanVienHoacBaoLoi(nhanVienId, actor));
  }

  async danhDauNghiViec(
    nhanVienId: string,
    input: DanhDauNghiViecInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const existing = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const lyDo = chuanHoaChuoiTuyChon(input.lyDoNghiViec);

    const updated = await this.prisma.nhanVienBenhVien.update({
      where: { id: nhanVienId },
      data: {
        trangThaiLamViec: TrangThaiLamViec.DA_NGHI_VIEC,
        ngayNghiViec: isoToUtcDate(input.ngayNghiViec),
        lyDoNghiViec: lyDo,
        daHoanTatThuHoi: false,
        ngayHoanTatThuHoi: null,
        nguoiXacNhanThuHoi: null,
      },
      include: INCLUDE_NHAN_VIEN_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'DANH_DAU_NGHI_VIEC',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: nhanVienId,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { trangThaiLamViec: existing.trangThaiLamViec },
      duLieuSau: {
        maNhanVien: existing.maNhanVien,
        trangThaiLamViec: TrangThaiLamViec.DA_NGHI_VIEC,
        ngayNghiViec: input.ngayNghiViec,
        lyDoNghiViec: lyDo,
      },
    });

    return mapNhanVien(updated);
  }

  async thuHoiTatCaDichVu(
    nhanVienId: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const existing = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    const todayDate = isoToUtcDate(layNgayHomNayVietnamIso())!;

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedCount = await tx.dichVuNhanVien.updateMany({
        where: {
          nhanVienId,
          daCap: true,
          tinhTrangThuHoi: { not: TinhTrangThuHoiDichVu.DA_THU_HOI },
        },
        data: {
          tinhTrangThuHoi: TinhTrangThuHoiDichVu.DA_THU_HOI,
          ngayThuHoi: todayDate,
          ghiChuThuHoi: 'Thu hồi đồng loạt khi nhân viên nghỉ việc.',
        },
      });
      return updatedCount.count;
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'THU_HOI_TAT_CA_DICH_VU',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: nhanVienId,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: { maNhanVien: existing.maNhanVien, soDichVuDaThuHoi: result },
    });

    return mapNhanVien(await this.layNhanVienHoacBaoLoi(nhanVienId, actor));
  }

  async hoanTatThuHoi(
    nhanVienId: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const existing = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    if (existing.trangThaiLamViec !== TrangThaiLamViec.DA_NGHI_VIEC) {
      throw new BadRequestException(
        'Chỉ có thể xác nhận hoàn tất thu hồi đối với nhân viên đã đánh dấu nghỉ việc.',
      );
    }

    const chuaThuHoiCount = await this.prisma.dichVuNhanVien.count({
      where: {
        nhanVienId,
        daCap: true,
        tinhTrangThuHoi: { not: TinhTrangThuHoiDichVu.DA_THU_HOI },
      },
    });
    if (chuaThuHoiCount > 0) {
      throw new BadRequestException(
        `Vẫn còn ${chuaThuHoiCount} dịch vụ đã cấp chưa được thu hồi. Vui lòng thu hồi hết trước khi xác nhận hoàn tất.`,
      );
    }

    const todayDate = isoToUtcDate(layNgayHomNayVietnamIso())!;
    const updated = await this.prisma.nhanVienBenhVien.update({
      where: { id: nhanVienId },
      data: {
        daHoanTatThuHoi: true,
        ngayHoanTatThuHoi: todayDate,
        nguoiXacNhanThuHoi: actor.hoTen,
      },
      include: INCLUDE_NHAN_VIEN_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'HOAN_TAT_THU_HOI_DICH_VU',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: nhanVienId,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        maNhanVien: existing.maNhanVien,
        daHoanTatThuHoi: true,
        nguoiXacNhanThuHoi: actor.hoTen,
      },
    });

    return mapNhanVien(updated);
  }

  async khoiPhucLamViec(
    nhanVienId: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<NhanVienDichVuDto> {
    const existing = await this.layNhanVienHoacBaoLoi(nhanVienId, actor);
    if (existing.trangThaiLamViec !== TrangThaiLamViec.DA_NGHI_VIEC) {
      throw new BadRequestException('Nhân viên hiện đang ở trạng thái đang làm việc.');
    }

    const updated = await this.prisma.nhanVienBenhVien.update({
      where: { id: nhanVienId },
      data: {
        trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
        ngayNghiViec: null,
        lyDoNghiViec: null,
        daHoanTatThuHoi: false,
        ngayHoanTatThuHoi: null,
        nguoiXacNhanThuHoi: null,
      },
      include: INCLUDE_NHAN_VIEN_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'KHOI_PHUC_LAM_VIEC',
      doiTuong: 'NHAN_VIEN_BENH_VIEN',
      doiTuongId: nhanVienId,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: {
        trangThaiLamViec: existing.trangThaiLamViec,
        daHoanTatThuHoi: existing.daHoanTatThuHoi,
      },
      duLieuSau: {
        maNhanVien: existing.maNhanVien,
        trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
      },
    });

    return mapNhanVien(updated);
  }

  // ==========================================================================
  // 4. DICH VU DON VI / HE THONG
  // ==========================================================================

  async danhSachDichVuHeThong(user: NguoiDungXacThuc): Promise<DichVuHeThongDto[]> {
    const scopeWhere = this.taoDieuKienHeThongTheoPhamVi(user);
    const rows = await this.prisma.dichVuHeThongCntt.findMany({
      where: { ngayLuuTru: null, ...scopeWhere },
      include: INCLUDE_HE_THONG_FULL,
      orderBy: [{ ngayHetHan: 'asc' }, { ngayTao: 'desc' }],
    });
    return rows.map(mapDichVuHeThong);
  }

  async taoDichVuHeThong(
    input: TaoDichVuHeThongInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DichVuHeThongDto> {
    const danhMuc = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id: input.danhMucDichVuId, ngayLuuTru: null },
    });
    if (!danhMuc) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ đã chọn.');
    }

    const giaTriTruong = input.giaTriTruong ?? {};
    this.kiemTraTruongBatBuoc(parseTruongThongTin(danhMuc.truongThongTin), giaTriTruong);

    let khoaPhongId = input.khoaPhongId ?? null;
    let donViSuDung = input.donViSuDung.trim() || 'Toàn bệnh viện';
    if (khoaPhongId) {
      const kp = await this.prisma.khoaPhong.findFirst({
        where: { id: khoaPhongId, ngayLuuTru: null },
        select: { id: true, coSoId: true, tenKhoaPhong: true },
      });
      if (!kp) throw new NotFoundException('Không tìm thấy khoa phòng đã chọn.');
      kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);
      khoaPhongId = kp.id;
      donViSuDung = kp.tenKhoaPhong;
    } else {
      this.kiemTraQuyenGhiHeThongToanVien(actor);
    }

    const created = await this.prisma.dichVuHeThongCntt.create({
      data: {
        danhMucDichVuId: danhMuc.id,
        khoaPhongId,
        donViSuDung,
        tenDoiTuong: input.tenDoiTuong.trim(),
        thongTinQuanLy: input.thongTinQuanLy.trim(),
        chiTietPhu: chuanHoaChuoiTuyChon(input.chiTietPhu),
        daKichHoat: input.daKichHoat,
        ngayBatDau: isoToUtcDate(input.ngayBatDau),
        ngayHetHan: isoToUtcDate(input.ngayHetHan),
        nguoiPhuTrach: input.nguoiPhuTrach.trim(),
        emailThongBao: chuanHoaDanhSachEmail(input.emailThongBao),
        giaTriTruong: giaTriTruong as unknown as Prisma.InputJsonValue,
        ghiChu: chuanHoaChuoiTuyChon(input.ghiChu),
      },
      include: INCLUDE_HE_THONG_FULL,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'TAO_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      doiTuongId: created.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        tenDoiTuong: created.tenDoiTuong,
        donViSuDung: created.donViSuDung,
        tenDichVu: danhMuc.tenDichVu,
      },
    });

    return mapDichVuHeThong(created);
  }

  async capNhatDichVuHeThong(
    id: string,
    input: CapNhatDichVuHeThongInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DichVuHeThongDto> {
    const existing = await this.layHeThongHoacBaoLoi(id, actor);
    const targetDanhMucId = input.danhMucDichVuId ?? existing.danhMucDichVuId;
    const danhMuc = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { id: targetDanhMucId, ngayLuuTru: null },
    });
    if (!danhMuc) {
      throw new NotFoundException('Không tìm thấy danh mục dịch vụ đã chọn.');
    }

    const nextGiaTriTruong =
      input.giaTriTruong !== undefined
        ? input.giaTriTruong
        : parseGiaTriTruong(existing.giaTriTruong);
    this.kiemTraTruongBatBuoc(parseTruongThongTin(danhMuc.truongThongTin), nextGiaTriTruong);

    const nextNgayBatDauIso =
      input.ngayBatDau !== undefined ? input.ngayBatDau : dateToIso(existing.ngayBatDau);
    const nextNgayHetHanIso =
      input.ngayHetHan !== undefined ? input.ngayHetHan : dateToIso(existing.ngayHetHan);
    if (nextNgayBatDauIso && nextNgayHetHanIso && nextNgayHetHanIso < nextNgayBatDauIso) {
      throw new BadRequestException('Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.');
    }

    let khoaPhongId = input.khoaPhongId !== undefined ? input.khoaPhongId : existing.khoaPhongId;
    let donViSuDung =
      input.donViSuDung !== undefined
        ? input.donViSuDung.trim() || 'Toàn bệnh viện'
        : existing.donViSuDung;

    if (input.khoaPhongId !== undefined) {
      if (input.khoaPhongId) {
        const kp = await this.prisma.khoaPhong.findFirst({
          where: { id: input.khoaPhongId, ngayLuuTru: null },
          select: { id: true, coSoId: true, tenKhoaPhong: true },
        });
        if (!kp) throw new NotFoundException('Không tìm thấy khoa phòng đã chọn.');
        kiemTraQuyenTruyCapKhoaPhong(actor, kp.id, kp.coSoId, kp.tenKhoaPhong);
        khoaPhongId = kp.id;
        donViSuDung = kp.tenKhoaPhong;
      } else {
        this.kiemTraQuyenGhiHeThongToanVien(actor);
        khoaPhongId = null;
        donViSuDung = input.donViSuDung?.trim() || 'Toàn bệnh viện';
      }
    }

    const oldHanIso = dateToIso(existing.ngayHetHan);
    const daTangHan = Boolean(oldHanIso && nextNgayHetHanIso && nextNgayHetHanIso > oldHanIso);
    const todayDate = isoToUtcDate(layNgayHomNayVietnamIso())!;
    const nextHanDate = isoToUtcDate(nextNgayHetHanIso);

    const updated = await this.prisma.$transaction(async (tx) => {
      if (daTangHan && nextHanDate) {
        await tx.lichSuGiaHanDichVu.create({
          data: {
            dichVuHeThongId: id,
            ngayGiaHan: todayDate,
            hanCu: existing.ngayHetHan,
            hanMoi: nextHanDate,
            nguoiThucHien: actor.hoTen,
            nguoiThucHienId: actor.id,
            ghiChu: chuanHoaChuoiTuyChon(input.lyDoGiaHan) ?? 'Cập nhật gia hạn mới.',
          },
        });
      }

      return tx.dichVuHeThongCntt.update({
        where: { id },
        data: {
          danhMucDichVuId: targetDanhMucId,
          khoaPhongId,
          donViSuDung,
          ...(input.tenDoiTuong !== undefined ? { tenDoiTuong: input.tenDoiTuong.trim() } : {}),
          ...(input.thongTinQuanLy !== undefined
            ? { thongTinQuanLy: input.thongTinQuanLy.trim() }
            : {}),
          ...(input.chiTietPhu !== undefined
            ? { chiTietPhu: chuanHoaChuoiTuyChon(input.chiTietPhu) }
            : {}),
          ...(input.daKichHoat !== undefined ? { daKichHoat: input.daKichHoat } : {}),
          ...(input.ngayBatDau !== undefined
            ? { ngayBatDau: isoToUtcDate(input.ngayBatDau) }
            : {}),
          ...(input.ngayHetHan !== undefined ? { ngayHetHan: nextHanDate } : {}),
          ...(input.nguoiPhuTrach !== undefined
            ? { nguoiPhuTrach: input.nguoiPhuTrach.trim() }
            : {}),
          ...(input.emailThongBao !== undefined
            ? { emailThongBao: chuanHoaDanhSachEmail(input.emailThongBao) }
            : {}),
          ...(input.giaTriTruong !== undefined
            ? { giaTriTruong: nextGiaTriTruong as unknown as Prisma.InputJsonValue }
            : {}),
          ...(input.ghiChu !== undefined ? { ghiChu: chuanHoaChuoiTuyChon(input.ghiChu) } : {}),
        },
        include: INCLUDE_HE_THONG_FULL,
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { tenDoiTuong: existing.tenDoiTuong, ngayHetHan: oldHanIso },
      duLieuSau: { tenDoiTuong: updated.tenDoiTuong, ngayHetHan: nextNgayHetHanIso },
    });

    return mapDichVuHeThong(updated);
  }

  async xoaDichVuHeThong(
    id: string,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ id: string }> {
    const existing = await this.layHeThongHoacBaoLoi(id, actor);

    await this.prisma.dichVuHeThongCntt.delete({
      where: { id },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XOA_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: {
        tenDoiTuong: existing.tenDoiTuong,
        donViSuDung: existing.donViSuDung,
        thongTinQuanLy: existing.thongTinQuanLy,
      },
    });

    return { id };
  }

  async giaHanDichVuHeThong(
    id: string,
    input: GiaHanDichVuInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<DichVuHeThongDto> {
    const existing = await this.layHeThongHoacBaoLoi(id, actor);
    const todayIso = layNgayHomNayVietnamIso();
    const todayDate = isoToUtcDate(todayIso)!;
    const hanCuIso = dateToIso(existing.ngayHetHan);
    const soNam = input.soNam ?? 1;
    const hanMoiIso = input.hanMoi
      ? input.hanMoi
      : congNamIso(hanCuIso && hanCuIso > todayIso ? hanCuIso : todayIso, soNam);

    const ngayBatDauIso = dateToIso(existing.ngayBatDau);
    if (ngayBatDauIso && hanMoiIso < ngayBatDauIso) {
      throw new BadRequestException('Ngày hết hạn mới phải sau hoặc bằng ngày bắt đầu.');
    }
    const hanMoiDate = isoToUtcDate(hanMoiIso)!;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.lichSuGiaHanDichVu.create({
        data: {
          dichVuHeThongId: id,
          ngayGiaHan: todayDate,
          hanCu: existing.ngayHetHan,
          hanMoi: hanMoiDate,
          nguoiThucHien: actor.hoTen,
          nguoiThucHienId: actor.id,
          ghiChu: chuanHoaChuoiTuyChon(input.ghiChu) ?? `Gia hạn +${soNam} năm.`,
        },
      });
      return tx.dichVuHeThongCntt.update({
        where: { id },
        data: {
          daKichHoat: true,
          ngayHetHan: hanMoiDate,
        },
        include: INCLUDE_HE_THONG_FULL,
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'GIA_HAN_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      doiTuongId: id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: { hanCu: hanCuIso },
      duLieuSau: { tenDoiTuong: existing.tenDoiTuong, hanMoi: hanMoiIso },
    });

    return mapDichVuHeThong(updated);
  }

  // ==========================================================================
  // 5. CAU HINH NHAC HAN, SMTP GMAIL THAT & LICH SU GUI
  // ==========================================================================

  private async docTatCaCauHinh(): Promise<{
    cauHinhNhacHan: CauHinhNhacHanDto;
    smtp: ResolvedSmtpConfig;
  }> {
    const rows = await this.prisma.cauHinhHeThong.findMany({
      where: { khoaCauHinh: { in: TAT_CA_KHOA_DVCNTT } },
    });
    const dbMap = new Map<string, { giaTri: string; ngayCapNhat: Date }>();
    let latestSmtpUpdate: Date | null = null;
    const smtpKeys = new Set<string>([
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST,
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT,
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE,
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER,
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME,
      KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC,
    ]);

    for (const row of rows) {
      dbMap.set(row.khoaCauHinh, { giaTri: row.giaTri, ngayCapNhat: row.ngayCapNhat });
      if (smtpKeys.has(row.khoaCauHinh)) {
        if (!latestSmtpUpdate || row.ngayCapNhat > latestSmtpUpdate) {
          latestSmtpUpdate = row.ngayCapNhat;
        }
      }
    }

    const batNhacGmailTuDong =
      dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED)?.giaTri === 'true';
    const gioGuiRaw =
      dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM)?.giaTri?.trim() ?? '08:00';
    const gioGuiHangNgay = /^([01]\d|2[0-3]):[0-5]\d$/.test(gioGuiRaw) ? gioGuiRaw : '08:00';

    let emailNhanMacDinh: string[] = [];
    const emailsJson = dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS)?.giaTri;
    if (emailsJson) {
      try {
        const parsed = JSON.parse(emailsJson) as unknown;
        if (Array.isArray(parsed)) {
          emailNhanMacDinh = chuanHoaDanhSachEmail(
            parsed.filter((x): x is string => typeof x === 'string'),
          );
        }
      } catch {
        emailNhanMacDinh = [];
      }
    }

    let mocCanhBao: MocCanhBaoHanDto[] = MOC_CANH_BAO_MAC_DINH;
    const milestonesJson = dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON)?.giaTri;
    if (milestonesJson) {
      try {
        const parsed = JSON.parse(milestonesJson) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed
            .filter((item): item is MocCanhBaoHanDto => {
              if (!item || typeof item !== 'object') return false;
              const o = item as Record<string, unknown>;
              return (
                typeof o['id'] === 'string' &&
                typeof o['soNgayToiDa'] === 'number' &&
                Number.isFinite(o['soNgayToiDa']) &&
                typeof o['nhan'] === 'string' &&
                typeof o['tone'] === 'string' &&
                typeof o['guiGmail'] === 'boolean'
              );
            })
            .map((m) => {
              const soNgay = Math.max(0, Math.round(m.soNgayToiDa));
              const daCoTruongMau = Object.prototype.hasOwnProperty.call(m, 'mauEmailId');
              const mauId = daCoTruongMau
                ? chuanHoaMaMauEmail(m.mauEmailId)
                : soNgay <= 7
                  ? MA_MAU_EMAIL_NHAC_HAN.KHAN_CAP
                  : null;
              return {
                id: m.id,
                soNgayToiDa: soNgay,
                nhan: m.nhan,
                tone: m.tone,
                guiGmail: m.guiGmail,
                ...(mauId ? { mauEmailId: mauId } : { mauEmailId: null }),
              };
            })
            .sort((a, b) => a.soNgayToiDa - b.soNgayToiDa);
          if (valid.length > 0) mocCanhBao = valid;
        }
      } catch {
        mocCanhBao = MOC_CANH_BAO_MAC_DINH;
      }
    }

    let mauMacDinhId: MaMauEmailNhacHan = MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH;
    let guiTongHopHangNgay = false;
    let guiToiGmailNhanVien = true;
    let danhSachMau: MauEmailNhacHanDto[] = hopNhatDanhSachMauEmail(null);
    const templatesJson = dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TEMPLATES_JSON)?.giaTri;
    if (templatesJson) {
      try {
        const parsed = JSON.parse(templatesJson) as Record<string, unknown>;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const parsedDefault = chuanHoaMaMauEmail(parsed['mauMacDinhId']);
          if (parsedDefault) mauMacDinhId = parsedDefault;
          if (typeof parsed['guiTongHopHangNgay'] === 'boolean') {
            guiTongHopHangNgay = parsed['guiTongHopHangNgay'];
          }
          if (typeof parsed['guiToiGmailNhanVien'] === 'boolean') {
            guiToiGmailNhanVien = parsed['guiToiGmailNhanVien'];
          }
          if (Array.isArray(parsed['danhSachMau'])) {
            danhSachMau = hopNhatDanhSachMauEmail(
              parsed['danhSachMau'] as Array<Partial<MauEmailNhacHanDto> & { id?: string }>,
            );
          }
        }
      } catch {
        danhSachMau = hopNhatDanhSachMauEmail(null);
      }
    }

    const envHost = this.config.get<string>('DVCNTT_SMTP_HOST')?.trim() || 'smtp.gmail.com';
    const envPortRaw = Number(this.config.get<string>('DVCNTT_SMTP_PORT') ?? 465);
    const envPort =
      Number.isInteger(envPortRaw) && envPortRaw >= 1 && envPortRaw <= 65535 ? envPortRaw : 465;
    const envSecureRaw = this.config.get<string>('DVCNTT_SMTP_SECURE')?.trim();
    const envSecure = envSecureRaw !== undefined ? envSecureRaw !== 'false' : envPort === 465;
    const envUser = this.config.get<string>('DVCNTT_SMTP_USER')?.trim() ?? '';
    const envFromName =
      this.config.get<string>('DVCNTT_SMTP_FROM_NAME')?.trim() || 'Phòng CNTT Bệnh viện';
    const envPassword = this.config.get<string>('DVCNTT_SMTP_APP_PASSWORD')?.trim() ?? '';

    const dbUser = dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER)?.giaTri?.trim() ?? '';
    const dbEncPass =
      dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC)?.giaTri?.trim() ?? '';
    const dbHasSmtp = Boolean(dbUser) || Boolean(dbEncPass);

    const smtpHost =
      dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST)?.giaTri?.trim() || envHost;
    const dbPortRaw = Number(dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT)?.giaTri ?? '');
    const smtpPort =
      Number.isInteger(dbPortRaw) && dbPortRaw >= 1 && dbPortRaw <= 65535 ? dbPortRaw : envPort;
    const dbSecureRaw = dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE)?.giaTri?.trim();
    const smtpSecure =
      dbSecureRaw !== undefined && dbSecureRaw !== '' ? dbSecureRaw !== 'false' : envSecure;
    const smtpUser = dbUser || envUser;
    const fromName =
      dbMap.get(KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME)?.giaTri?.trim() || envFromName;

    let appPassword = '';
    let loiGiaiMa = false;
    if (dbEncPass) {
      try {
        appPassword = this.encryption.giaiMa(dbEncPass).trim();
      } catch {
        loiGiaiMa = true;
        this.logger.warn(
          'Không thể giải mã DVCNTT_SMTP_APP_PASSWORD_ENC (APP_ENCRYPTION_KEY có thể đã thay đổi). Cần nhập lại Mật khẩu ứng dụng Gmail.',
        );
      }
    } else if (!dbUser && envPassword) {
      appPassword = envPassword;
    }

    const nguonCauHinh: NguonCauHinhSmtp = dbHasSmtp
      ? 'DATABASE'
      : envUser && envPassword
        ? 'ENV'
        : 'CHUA_CAU_HINH';

    return {
      cauHinhNhacHan: {
        batNhacGmailTuDong,
        emailNhanMacDinh,
        gioGuiHangNgay,
        mocCanhBao,
        mauMacDinhId,
        guiTongHopHangNgay,
        guiToiGmailNhanVien,
        danhSachMau,
      },
      smtp: {
        smtpHost,
        smtpPort,
        smtpSecure,
        smtpUser,
        fromName,
        appPassword,
        loiGiaiMa,
        nguonCauHinh,
        capNhatLuc: latestSmtpUpdate ? latestSmtpUpdate.toISOString() : null,
      },
    };
  }

  private toTrangThaiSmtpDto(smtp: ResolvedSmtpConfig): TrangThaiSmtpDto {
    const daCoMatKhau = Boolean(smtp.appPassword) && !smtp.loiGiaiMa;
    return {
      smtpHost: smtp.smtpHost,
      smtpPort: smtp.smtpPort,
      smtpSecure: smtp.smtpSecure,
      smtpUser: smtp.smtpUser || null,
      fromName: smtp.fromName,
      daCoMatKhau,
      sanSangGui: Boolean(smtp.smtpHost && smtp.smtpUser && daCoMatKhau),
      nguonCauHinh: smtp.nguonCauHinh,
      capNhatLuc: smtp.capNhatLuc,
    };
  }

  async layCauHinhNhacHanVaSmtp(): Promise<{
    cauHinhNhacHan: CauHinhNhacHanDto;
    trangThaiSmtp: TrangThaiSmtpDto;
  }> {
    const { cauHinhNhacHan, smtp } = await this.docTatCaCauHinh();
    return {
      cauHinhNhacHan,
      trangThaiSmtp: this.toTrangThaiSmtpDto(smtp),
    };
  }

  async capNhatCauHinhNhacHan(
    input: CapNhatCauHinhNhacHanInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ cauHinhNhacHan: CauHinhNhacHanDto }> {
    const { cauHinhNhacHan: truoc } = await this.docTatCaCauHinh();
    const mocSapXep = [...input.mocCanhBao]
      .map((m) => {
        const mauId = chuanHoaMaMauEmail(m.mauEmailId);
        return {
          id: m.id.trim(),
          soNgayToiDa: Math.max(0, Math.round(m.soNgayToiDa)),
          nhan: m.nhan.trim(),
          tone: m.tone,
          guiGmail: m.guiGmail,
          mauEmailId: mauId,
        };
      })
      .sort((a, b) => a.soNgayToiDa - b.soNgayToiDa);
    const emailMacDinh = chuanHoaDanhSachEmail(input.emailNhanMacDinh);
    const mauMacDinhMoi =
      chuanHoaMaMauEmail(input.mauMacDinhId) ??
      truoc.mauMacDinhId ??
      MA_MAU_EMAIL_NHAC_HAN.HANH_CHINH;
    const guiTongHopMoi =
      typeof input.guiTongHopHangNgay === 'boolean'
        ? input.guiTongHopHangNgay
        : Boolean(truoc.guiTongHopHangNgay);
    const guiToiGmailNhanVienMoi =
      typeof input.guiToiGmailNhanVien === 'boolean'
        ? input.guiToiGmailNhanVien
        : truoc.guiToiGmailNhanVien !== false;
    const danhSachMauMoi =
      input.danhSachMau && input.danhSachMau.length > 0
        ? hopNhatDanhSachMauEmail(input.danhSachMau)
        : hopNhatDanhSachMauEmail(truoc.danhSachMau);

    const entries: Array<{ khoaCauHinh: string; giaTri: string; moTa: string }> = [
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_ENABLED,
        giaTri: input.batNhacGmailTuDong ? 'true' : 'false',
        moTa: 'Bật/tắt lịch tự động quét và gửi Gmail nhắc gia hạn dịch vụ CNTT hằng ngày',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TIME_HHMM,
        giaTri: input.gioGuiHangNgay.trim(),
        moTa: 'Giờ quét tự động gửi nhắc gia hạn dịch vụ CNTT hằng ngày (HH:mm, múi giờ Asia/Ho_Chi_Minh)',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_DEFAULT_EMAILS,
        giaTri: JSON.stringify(emailMacDinh),
        moTa: 'Danh sách email mặc định nhận thông báo nhắc hạn dịch vụ CNTT (JSON array)',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_MILESTONES_JSON,
        giaTri: JSON.stringify(mocSapXep),
        moTa: 'Cấu hình các mốc số ngày cảnh báo thời hạn dịch vụ CNTT (JSON array)',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.REMINDER_TEMPLATES_JSON,
        giaTri: JSON.stringify({
          mauMacDinhId: mauMacDinhMoi,
          guiTongHopHangNgay: guiTongHopMoi,
          guiToiGmailNhanVien: guiToiGmailNhanVienMoi,
          danhSachMau: danhSachMauMoi,
        }),
        moTa: 'Cấu hình 4 mẫu (form) email nhắc hạn dịch vụ CNTT chuẩn Bệnh viện Đại học Nam Cần Thơ',
      },
    ];

    await this.prisma.$transaction(
      entries.map((item) =>
        this.prisma.cauHinhHeThong.upsert({
          where: { khoaCauHinh: item.khoaCauHinh },
          update: { giaTri: item.giaTri, nhom: NHOM_CAU_HINH_DVCNTT },
          create: {
            khoaCauHinh: item.khoaCauHinh,
            giaTri: item.giaTri,
            moTa: item.moTa,
            nhom: NHOM_CAU_HINH_DVCNTT,
          },
        }),
      ),
    );

    // Ho tro truong hop form gui kem cau hinh SMTP trong cung thao tac luu
    if (input.smtpUser && input.smtpUser.trim()) {
      await this.capNhatSmtp(
        {
          smtpHost: input.smtpHost ?? 'smtp.gmail.com',
          smtpPort: input.smtpPort ?? 465,
          smtpSecure: input.smtpSecure ?? (input.smtpPort ?? 465) === 465,
          smtpUser: input.smtpUser.trim(),
          fromName: input.fromName ?? 'Phòng CNTT Bệnh viện',
          appPassword: input.appPassword ?? '',
        },
        actor,
        ctx,
      );
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_CAU_HINH_NHAC_HAN',
      doiTuong: 'CAU_HINH_DICH_VU_CNTT',
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: {
        batNhacGmailTuDong: truoc.batNhacGmailTuDong,
        gioGuiHangNgay: truoc.gioGuiHangNgay,
        emailNhanMacDinh: truoc.emailNhanMacDinh,
        soMocCanhBao: truoc.mocCanhBao.length,
        mauMacDinhId: truoc.mauMacDinhId,
        guiTongHopHangNgay: truoc.guiTongHopHangNgay,
      },
      duLieuSau: {
        batNhacGmailTuDong: input.batNhacGmailTuDong,
        gioGuiHangNgay: input.gioGuiHangNgay,
        emailNhanMacDinh: emailMacDinh,
        soMocCanhBao: mocSapXep.length,
        mauMacDinhId: mauMacDinhMoi,
        guiTongHopHangNgay: guiTongHopMoi,
      },
    });

    const { cauHinhNhacHan } = await this.docTatCaCauHinh();
    return { cauHinhNhacHan };
  }

  async xemTruocMauEmail(input: XemTruocMauEmailInput): Promise<KetQuaXemTruocMauEmailDto> {
    const { cauHinhNhacHan, smtp } = await this.docTatCaCauHinh();
    const dsMau = hopNhatDanhSachMauEmail(cauHinhNhacHan.danhSachMau);
    const mauDaLuu = dsMau.find((m) => m.id === input.mauEmailId);
    const mauHopNhat = hopNhatMotMauEmail(input.mauEmailId, {
      ...mauDaLuu,
      ...input.mauTuyChinh,
    });

    const noiDung = taoEmailMauXemTruoc({
      mauEmailId: input.mauEmailId,
      mauTuyChinh: mauHopNhat,
      tenDonViGui: input.tenDonViGui?.trim() || smtp.fromName,
      soNgayConLaiMau: input.soNgayConLaiMau,
      cheDoAnh: 'preview',
    });

    return {
      mauEmailId: input.mauEmailId,
      subject: noiDung.subject,
      html: noiDung.html,
      text: noiDung.text,
    };
  }

  async capNhatSmtp(
    input: CapNhatSmtpInput & { xoaMatKhau?: boolean },
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ trangThaiSmtp: TrangThaiSmtpDto }> {
    const { smtp: existing } = await this.docTatCaCauHinh();
    const smtpHost = input.smtpHost.trim();
    const smtpPort = input.smtpPort;
    const smtpSecure = input.smtpSecure;
    const smtpUser = input.smtpUser.trim();
    const fromName = input.fromName.trim() || 'Phòng CNTT Bệnh viện';
    const newPassword = (input.appPassword ?? '').trim();
    const xoaMatKhau = Boolean(input.xoaMatKhau);

    let secretToSave: string | null = null;
    if (xoaMatKhau) {
      secretToSave = '';
    } else if (newPassword) {
      secretToSave = this.encryption.maHoa(newPassword);
    } else {
      const cungMayChuVaTaiKhoan =
        existing.smtpHost.toLowerCase() === smtpHost.toLowerCase() &&
        existing.smtpUser.toLowerCase() === smtpUser.toLowerCase() &&
        Boolean(existing.appPassword) &&
        !existing.loiGiaiMa;
      if (!cungMayChuVaTaiKhoan) {
        throw new BadRequestException(
          'Vui lòng nhập Mật khẩu ứng dụng Gmail (App Password) khi thiết lập mới hoặc thay đổi tài khoản / máy chủ SMTP.',
        );
      }
      secretToSave = this.encryption.maHoa(existing.appPassword);
    }

    const entries: Array<{ khoaCauHinh: string; giaTri: string; moTa: string }> = [
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_HOST,
        giaTri: smtpHost,
        moTa: 'Địa chỉ máy chủ SMTP gửi nhắc gia hạn dịch vụ CNTT',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_PORT,
        giaTri: String(smtpPort),
        moTa: 'Cổng máy chủ SMTP (465 cho SMTPS hoặc 587 cho STARTTLS)',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_SECURE,
        giaTri: smtpSecure ? 'true' : 'false',
        moTa: 'Sử dụng kết nối TLS trực tiếp (true cho cổng 465, false cho STARTTLS cổng 587)',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_USER,
        giaTri: smtpUser,
        moTa: 'Tài khoản Gmail dùng để gửi email nhắc gia hạn dịch vụ CNTT',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_FROM_NAME,
        giaTri: fromName,
        moTa: 'Tên hiển thị của người gửi trong email nhắc hạn dịch vụ CNTT',
      },
      {
        khoaCauHinh: KHOA_CAU_HINH_DICH_VU_CNTT.SMTP_APP_PASSWORD_ENC,
        giaTri: secretToSave ?? '',
        moTa: 'Mật khẩu ứng dụng Gmail mã hóa AES-256-GCM',
      },
    ];

    await this.prisma.$transaction(
      entries.map((item) =>
        this.prisma.cauHinhHeThong.upsert({
          where: { khoaCauHinh: item.khoaCauHinh },
          update: { giaTri: item.giaTri, nhom: NHOM_CAU_HINH_DVCNTT },
          create: {
            khoaCauHinh: item.khoaCauHinh,
            giaTri: item.giaTri,
            moTa: item.moTa,
            nhom: NHOM_CAU_HINH_DVCNTT,
          },
        }),
      ),
    );

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_CAU_HINH_SMTP',
      doiTuong: 'CAU_HINH_SMTP_DICH_VU_CNTT',
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuTruoc: {
        smtpHost: existing.smtpHost,
        smtpPort: existing.smtpPort,
        smtpSecure: existing.smtpSecure,
        smtpUser: existing.smtpUser || null,
        fromName: existing.fromName,
      },
      duLieuSau: {
        smtpHost,
        smtpPort,
        smtpSecure,
        smtpUser,
        fromName,
        daDoiMatKhau: Boolean(newPassword),
        daXoaMatKhau: xoaMatKhau,
      },
    });

    const { smtp } = await this.docTatCaCauHinh();
    return { trangThaiSmtp: this.toTrangThaiSmtpDto(smtp) };
  }

  async kiemTraSmtp(
    input: KiemTraSmtpInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<KetQuaKiemTraSmtpDto> {
    const { cauHinhNhacHan, smtp: stored } = await this.docTatCaCauHinh();
    const host = (input.smtpHost ?? stored.smtpHost).trim();
    const port = input.smtpPort ?? stored.smtpPort;
    const secure = input.smtpSecure ?? stored.smtpSecure;
    const user = (input.smtpUser && input.smtpUser.trim() ? input.smtpUser : stored.smtpUser).trim();
    const fromName = (input.fromName ?? stored.fromName).trim() || 'Phòng Công nghệ thông tin, Bệnh viện Đại học Nam Cần Thơ';
    const overridePassword = (input.appPassword ?? '').trim();

    let appPassword = overridePassword;
    if (!appPassword) {
      const cungMayChuVaTaiKhoan =
        stored.smtpHost.toLowerCase() === host.toLowerCase() &&
        stored.smtpUser.toLowerCase() === user.toLowerCase() &&
        Boolean(stored.appPassword) &&
        !stored.loiGiaiMa;
      if (cungMayChuVaTaiKhoan) {
        appPassword = stored.appPassword;
      }
    }

    const emailNhanThu = input.emailNhanThu.trim();
    const nowIso = new Date().toISOString();
    const todayIso = layNgayHomNayVietnamIso();

    if (!host || !user || !appPassword) {
      return {
        thanhCong: false,
        maLoi: 'CHUA_CAU_HINH',
        thongDiep:
          'Vui lòng nhập đầy đủ địa chỉ Gmail và Mật khẩu ứng dụng (App Password) trước khi kiểm tra gửi thư.',
        messageId: null,
        emailNhanThu,
        thoiGianGui: nowIso,
      };
    }

    const smtpConfig: SmtpConfig = {
      host,
      port,
      secure,
      user,
      appPassword,
      fromName,
    };

    let noiDungThu = undefined;
    let nhanKiemTra = 'Kiểm tra SMTP';
    let tieuDeLog = `[BVDNC] Kiểm tra kết nối gửi email nhắc hạn dịch vụ CNTT`;

    if (input.mauEmailId) {
      const dsMau = hopNhatDanhSachMauEmail(cauHinhNhacHan.danhSachMau);
      const mauDaLuu = dsMau.find((m) => m.id === input.mauEmailId);
      const mauHopNhat = hopNhatMotMauEmail(input.mauEmailId, {
        ...mauDaLuu,
        ...input.mauTuyChinh,
      });
      noiDungThu = taoEmailMauXemTruoc({
        mauEmailId: input.mauEmailId,
        mauTuyChinh: mauHopNhat,
        tenDonViGui: fromName,
        cheDoAnh: 'smtp',
      });
      nhanKiemTra = `Gửi thử mẫu: ${mauHopNhat.tenMau}`;
      tieuDeLog = noiDungThu.subject.slice(0, 300);
    }

    const sendResult = await this.smtpGmail.kiemTraKetNoiVaGuiThu(
      smtpConfig,
      emailNhanThu,
      noiDungThu,
    );

    await this.prisma.nhatKyNhacHanGmail.create({
      data: {
        nguon: NguonNhacHanGmail.HE_THONG,
        tenDichVu: input.mauEmailId ? nhanKiemTra : 'Kiểm tra kết nối SMTP Gmail',
        doiTuong: emailNhanThu,
        mocId: input.mauEmailId ? `thu-mau-${input.mauEmailId.toLowerCase()}` : 'kiem-tra',
        mocNhan: nhanKiemTra,
        soNgayConLai: 0,
        ngayQuet: todayIso,
        cheDoGui: CheDoGuiNhacGmail.KIEM_TRA,
        emailNhan: [emailNhanThu],
        tieuDe: tieuDeLog,
        trangThaiGui: sendResult.ok
          ? TrangThaiGuiNhacGmail.THANH_CONG
          : TrangThaiGuiNhacGmail.THAT_BAI,
        smtpMessageId: sendResult.ok ? sendResult.messageId : null,
        thongBaoLoi: sendResult.ok ? null : sendResult.thongDiep,
        nguoiGuiId: actor.id,
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'KIEM_TRA_SMTP_DICH_VU_CNTT',
      doiTuong: 'CAU_HINH_SMTP_DICH_VU_CNTT',
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        smtpHost: host,
        smtpPort: port,
        smtpUser: user,
        emailNhanThu,
        thanhCong: sendResult.ok,
        ...(sendResult.ok ? { messageId: sendResult.messageId } : { maLoi: sendResult.maLoi }),
      },
    });

    if (sendResult.ok) {
      return {
        thanhCong: true,
        thongDiep: `Đã gửi thử tới ${emailNhanThu}.`,
        messageId: sendResult.messageId,
        emailNhanThu,
        thoiGianGui: nowIso,
      };
    }

    return {
      thanhCong: false,
      maLoi: sendResult.maLoi,
      thongDiep: sendResult.thongDiep,
      messageId: null,
      emailNhanThu,
      thoiGianGui: nowIso,
    };
  }

  async guiNhacGmailThuCong(
    input: GuiNhacGmailInput,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<KetQuaGuiNhacGmailDto> {
    const { cauHinhNhacHan, smtp } = await this.docTatCaCauHinh();
    if (!smtp.smtpHost || !smtp.smtpUser || !smtp.appPassword || smtp.loiGiaiMa) {
      throw new BadRequestException(
        'Chưa cấu hình tài khoản Gmail SMTP hoặc Mật khẩu ứng dụng. Vui lòng thiết lập trong phần Cấu hình nhắc hạn.',
      );
    }

    const smtpConfig: SmtpConfig = {
      host: smtp.smtpHost,
      port: smtp.smtpPort,
      secure: smtp.smtpSecure,
      user: smtp.smtpUser,
      appPassword: smtp.appPassword,
      fromName: smtp.fromName,
    };

    const todayIso = layNgayHomNayVietnamIso();
    const chiTiet: BanGhiGuiGmailDto[] = [];
    let soThanhCong = 0;
    let soThatBai = 0;
    let soBoQua = 0;

    for (const item of input.danhSach) {
      if (item.nguon === NguonNhacHanGmail.NHAN_VIEN && item.dichVuNhanVienId) {
        const dv = await this.prisma.dichVuNhanVien.findUnique({
          where: { id: item.dichVuNhanVienId },
          include: {
            nhanVien: {
              include: {
                khoaPhong: { select: { id: true, coSoId: true, tenKhoaPhong: true } },
                dichVu: {
                  where: { daCap: true },
                  include: {
                    danhMucDichVu: { select: { maKhoa: true, tenDichVu: true } },
                  },
                },
              },
            },
            danhMucDichVu: true,
          },
        });
        if (!dv || !dv.daCap || dv.nhanVien.ngayLuuTru !== null || !dv.ngayHetHan) {
          soBoQua += 1;
          continue;
        }
        this.kiemTraQuyenTruyCapNhanVien(actor, dv.nhanVien);

        const ngayHetHanIso = dateToIso(dv.ngayHetHan)!;
        const soNgayConLai = tinhSoNgayConLai(ngayHetHanIso, todayIso);
        const moc = timMocCanhBaoPhuHop(soNgayConLai, cauHinhNhacHan.mocCanhBao);
        const mocId = moc?.id ?? 'thu-cong';
        const mocNhan = moc?.nhan ?? 'Nhắc hạn thủ công';

        const gmailNhanVien =
          cauHinhNhacHan.guiToiGmailNhanVien !== false
            ? layGmailDuocCapTuDichVuList(dv.nhanVien.dichVu ?? [])
            : null;
        const emailNhan = chuanHoaDanhSachEmail(
          item.emailNhanTuyChon && item.emailNhanTuyChon.length > 0
            ? item.emailNhanTuyChon
            : dv.emailThongBao.length > 0
              ? dv.emailThongBao
              : gmailNhanVien
                ? [gmailNhanVien]
                : dv.danhMucDichVu.emailThongBaoMacDinh.length > 0
                  ? dv.danhMucDichVu.emailThongBaoMacDinh
                  : cauHinhNhacHan.emailNhanMacDinh,
        );
        if (emailNhan.length === 0) {
          soBoQua += 1;
          continue;
        }

        const mauApDung = chonMauEmailChoMoc(moc, cauHinhNhacHan);
        const noiDung = taoNoiDungEmailNhacHan({
          tenDichVu: dv.danhMucDichVu.tenDichVu,
          doiTuong: dv.nhanVien.hoTen,
          donVi: dv.nhanVien.khoaPhong?.tenKhoaPhong ?? dv.nhanVien.tenKhoaPhong,
          thongTinQuanLy: dv.thongTinQuanLy,
          ngayHetHan: ngayHetHanIso,
          soNgayConLai,
          mocNhan,
          nguoiPhuTrach:
            dv.nguoiPhuTrach || dv.danhMucDichVu.nguoiPhuTrachMacDinh || 'Phòng CNTT',
          tenDonViGui: smtp.fromName,
          mau: mauApDung,
          cheDoAnh: 'smtp',
        });

        const res = await this.smtpGmail.guiEmail(smtpConfig, {
          to: emailNhan,
          subject: noiDung.subject,
          html: noiDung.html,
          text: noiDung.text,
          inlineAttachments: noiDung.inlineAttachments,
        });

        const savedLog = await this.prisma.nhatKyNhacHanGmail.create({
          data: {
            nguon: NguonNhacHanGmail.NHAN_VIEN,
            dichVuNhanVienId: dv.id,
            danhMucDichVuId: dv.danhMucDichVuId,
            tenDichVu: dv.danhMucDichVu.tenDichVu,
            doiTuong: dv.nhanVien.hoTen,
            mocId,
            mocNhan,
            soNgayConLai,
            ngayQuet: todayIso,
            cheDoGui: CheDoGuiNhacGmail.THU_CONG,
            emailNhan,
            tieuDe: noiDung.subject.slice(0, 300),
            trangThaiGui: res.ok
              ? TrangThaiGuiNhacGmail.THANH_CONG
              : TrangThaiGuiNhacGmail.THAT_BAI,
            smtpMessageId: res.ok ? res.messageId : null,
            thongBaoLoi: res.ok ? null : res.thongDiep,
            nguoiGuiId: actor.id,
          },
        });

        if (res.ok) soThanhCong += 1;
        else soThatBai += 1;
        chiTiet.push(mapNhatKyGmail(savedLog));
      } else if (item.nguon === NguonNhacHanGmail.HE_THONG && item.dichVuHeThongId) {
        const ht = await this.prisma.dichVuHeThongCntt.findFirst({
          where: { id: item.dichVuHeThongId, ngayLuuTru: null },
          include: {
            khoaPhong: { select: { id: true, coSoId: true, tenKhoaPhong: true } },
            danhMucDichVu: true,
          },
        });
        if (!ht || !ht.ngayHetHan) {
          soBoQua += 1;
          continue;
        }
        if (ht.khoaPhongId) {
          kiemTraQuyenTruyCapKhoaPhong(
            actor,
            ht.khoaPhongId,
            ht.khoaPhong?.coSoId ?? null,
            ht.khoaPhong?.tenKhoaPhong ?? ht.donViSuDung,
          );
        } else {
          this.kiemTraQuyenGhiHeThongToanVien(actor);
        }

        const ngayHetHanIso = dateToIso(ht.ngayHetHan)!;
        const soNgayConLai = tinhSoNgayConLai(ngayHetHanIso, todayIso);
        const moc = timMocCanhBaoPhuHop(soNgayConLai, cauHinhNhacHan.mocCanhBao);
        const mocId = moc?.id ?? 'thu-cong';
        const mocNhan = moc?.nhan ?? 'Nhắc hạn thủ công';

        const emailNhan = chuanHoaDanhSachEmail(
          item.emailNhanTuyChon && item.emailNhanTuyChon.length > 0
            ? item.emailNhanTuyChon
            : ht.emailThongBao.length > 0
              ? ht.emailThongBao
              : ht.danhMucDichVu.emailThongBaoMacDinh.length > 0
                ? ht.danhMucDichVu.emailThongBaoMacDinh
                : cauHinhNhacHan.emailNhanMacDinh,
        );
        if (emailNhan.length === 0) {
          soBoQua += 1;
          continue;
        }

        const mauApDung = chonMauEmailChoMoc(moc, cauHinhNhacHan);
        const noiDung = taoNoiDungEmailNhacHan({
          tenDichVu: ht.danhMucDichVu.tenDichVu,
          doiTuong: ht.tenDoiTuong,
          donVi: ht.khoaPhong?.tenKhoaPhong ?? ht.donViSuDung,
          thongTinQuanLy: ht.thongTinQuanLy,
          ngayHetHan: ngayHetHanIso,
          soNgayConLai,
          mocNhan,
          nguoiPhuTrach:
            ht.nguoiPhuTrach || ht.danhMucDichVu.nguoiPhuTrachMacDinh || 'Phòng CNTT',
          tenDonViGui: smtp.fromName,
          mau: mauApDung,
          cheDoAnh: 'smtp',
        });

        const res = await this.smtpGmail.guiEmail(smtpConfig, {
          to: emailNhan,
          subject: noiDung.subject,
          html: noiDung.html,
          text: noiDung.text,
          inlineAttachments: noiDung.inlineAttachments,
        });

        const savedLog = await this.prisma.nhatKyNhacHanGmail.create({
          data: {
            nguon: NguonNhacHanGmail.HE_THONG,
            dichVuHeThongId: ht.id,
            danhMucDichVuId: ht.danhMucDichVuId,
            tenDichVu: ht.danhMucDichVu.tenDichVu,
            doiTuong: ht.tenDoiTuong,
            mocId,
            mocNhan,
            soNgayConLai,
            ngayQuet: todayIso,
            cheDoGui: CheDoGuiNhacGmail.THU_CONG,
            emailNhan,
            tieuDe: noiDung.subject.slice(0, 300),
            trangThaiGui: res.ok
              ? TrangThaiGuiNhacGmail.THANH_CONG
              : TrangThaiGuiNhacGmail.THAT_BAI,
            smtpMessageId: res.ok ? res.messageId : null,
            thongBaoLoi: res.ok ? null : res.thongDiep,
            nguoiGuiId: actor.id,
          },
        });

        if (res.ok) soThanhCong += 1;
        else soThatBai += 1;
        chiTiet.push(mapNhatKyGmail(savedLog));
      } else {
        soBoQua += 1;
      }
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'GUI_NHAC_GMAIL_DICH_VU_CNTT',
      doiTuong: 'NHAT_KY_NHAC_HAN_GMAIL',
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        tongYeuCau: input.danhSach.length,
        soThanhCong,
        soThatBai,
        soBoQua,
      },
    });

    return {
      tongYeuCau: input.danhSach.length,
      soThanhCong,
      soThatBai,
      soBoQua,
      chiTiet,
    };
  }

  async danhSachLichSuGmail(
    limit = 100,
    user?: NguoiDungXacThuc,
  ): Promise<BanGhiGuiGmailDto[]> {
    const normalized = Number.isFinite(limit) ? Math.trunc(limit) : 100;
    const safeLimit = Math.min(Math.max(1, normalized), 300);

    let where: Prisma.NhatKyNhacHanGmailWhereInput | undefined;
    if (
      user &&
      !laNguoiDungRoot(user.vaiTro) &&
      user.phamViDuLieu !== PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
    ) {
      const htScopeWhere: Prisma.DichVuHeThongCnttWhereInput =
        user.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO
          ? { khoaPhong: { coSoId: { in: user.coSoIds } } }
          : { khoaPhongId: { in: user.khoaPhongIds } };

      const [nvRows, htRows] = await Promise.all([
        this.prisma.dichVuNhanVien.findMany({
          where: {
            nhanVien: {
              ngayLuuTru: null,
              ...this.taoDieuKienNhanVienTheoPhamVi(user),
            },
          },
          select: { id: true },
        }),
        this.prisma.dichVuHeThongCntt.findMany({
          where: {
            ngayLuuTru: null,
            ...htScopeWhere,
          },
          select: { id: true },
        }),
      ]);

      const nvIds = nvRows.map((r) => r.id);
      const htIds = htRows.map((r) => r.id);
      if (nvIds.length === 0 && htIds.length === 0) {
        return [];
      }

      const orClauses: Prisma.NhatKyNhacHanGmailWhereInput[] = [];
      if (nvIds.length > 0) orClauses.push({ dichVuNhanVienId: { in: nvIds } });
      if (htIds.length > 0) orClauses.push({ dichVuHeThongId: { in: htIds } });
      where = { OR: orClauses };
    }

    const rows = await this.prisma.nhatKyNhacHanGmail.findMany({
      ...(where ? { where } : {}),
      orderBy: { thoiGianGui: 'desc' },
      take: safeLimit,
    });
    return rows.map(mapNhatKyGmail);
  }

  /**
   * Quet tu dong hang ngay theo gio Asia/Ho_Chi_Minh, chong gui trung theo (ngayQuet, mocId, dichVuId).
   */
  async chayQuetNhacHanTuDong(now = new Date()): Promise<{
    daChay: boolean;
    soThanhCong: number;
    soThatBai: number;
    soBoQuaTrung: number;
  }> {
    const { cauHinhNhacHan, smtp } = await this.docTatCaCauHinh();
    if (!cauHinhNhacHan.batNhacGmailTuDong) {
      return { daChay: false, soThanhCong: 0, soThatBai: 0, soBoQuaTrung: 0 };
    }
    if (!smtp.smtpHost || !smtp.smtpUser || !smtp.appPassword || smtp.loiGiaiMa) {
      return { daChay: false, soThanhCong: 0, soThatBai: 0, soBoQuaTrung: 0 };
    }

    const gioHienTai = layGioHienTaiVietnamHhmm(now);
    if (gioHienTai < cauHinhNhacHan.gioGuiHangNgay) {
      return { daChay: false, soThanhCong: 0, soThatBai: 0, soBoQuaTrung: 0 };
    }

    const todayIso = layNgayHomNayVietnamIso(now);
    const smtpConfig: SmtpConfig = {
      host: smtp.smtpHost,
      port: smtp.smtpPort,
      secure: smtp.smtpSecure,
      user: smtp.smtpUser,
      appPassword: smtp.appPassword,
      fromName: smtp.fromName,
    };

    const [dvNhanVienList, dvHeThongList, sentToday] = await Promise.all([
      this.prisma.dichVuNhanVien.findMany({
        where: {
          daCap: true,
          daKichHoat: true,
          tinhTrangThuHoi: { not: TinhTrangThuHoiDichVu.DA_THU_HOI },
          ngayHetHan: { not: null },
          nhanVien: {
            ngayLuuTru: null,
            trangThaiLamViec: TrangThaiLamViec.DANG_LAM_VIEC,
          },
          danhMucDichVu: { ngayLuuTru: null },
        },
        include: {
          nhanVien: {
            include: {
              khoaPhong: { select: { tenKhoaPhong: true } },
              dichVu: {
                where: { daCap: true },
                include: {
                  danhMucDichVu: { select: { maKhoa: true, tenDichVu: true } },
                },
              },
            },
          },
          danhMucDichVu: true,
        },
      }),
      this.prisma.dichVuHeThongCntt.findMany({
        where: {
          ngayLuuTru: null,
          daKichHoat: true,
          ngayHetHan: { not: null },
          danhMucDichVu: { ngayLuuTru: null },
        },
        include: {
          khoaPhong: { select: { tenKhoaPhong: true } },
          danhMucDichVu: true,
        },
      }),
      this.prisma.nhatKyNhacHanGmail.findMany({
        where: {
          ngayQuet: todayIso,
          trangThaiGui: TrangThaiGuiNhacGmail.THANH_CONG,
        },
        select: {
          mocId: true,
          dichVuNhanVienId: true,
          dichVuHeThongId: true,
        },
      }),
    ]);

    const sentKeys = new Set<string>();
    for (const s of sentToday) {
      if (s.dichVuNhanVienId) sentKeys.add(`NV:${s.dichVuNhanVienId}:${s.mocId}`);
      if (s.dichVuHeThongId) sentKeys.add(`HT:${s.dichVuHeThongId}:${s.mocId}`);
    }

    let soThanhCong = 0;
    let soThatBai = 0;
    let soBoQuaTrung = 0;

    interface MucQuetCanGui {
      nguon: NguonNhacHanGmail;
      dedupKey: string;
      dichVuNhanVienId?: string;
      dichVuHeThongId?: string;
      danhMucDichVuId: string;
      moc: MocCanhBaoHanDto;
      emailNhan: string[];
      mucEmail: MucEmailTongHopNgay;
    }

    const danhSachCanGui: MucQuetCanGui[] = [];

    for (const dv of dvNhanVienList) {
      if (!dv.ngayHetHan) continue;
      const ngayHetHanIso = dateToIso(dv.ngayHetHan)!;
      const soNgayConLai = tinhSoNgayConLai(ngayHetHanIso, todayIso);
      const moc = timMocCanhBaoPhuHop(soNgayConLai, cauHinhNhacHan.mocCanhBao);
      if (!moc || !moc.guiGmail) continue;

      const dedupKey = `NV:${dv.id}:${moc.id}`;
      if (sentKeys.has(dedupKey)) {
        soBoQuaTrung += 1;
        continue;
      }

      const gmailNhanVien =
        cauHinhNhacHan.guiToiGmailNhanVien !== false
          ? layGmailDuocCapTuDichVuList(dv.nhanVien.dichVu ?? [])
          : null;
      const emailNhan = chuanHoaDanhSachEmail(
        dv.emailThongBao.length > 0
          ? dv.emailThongBao
          : gmailNhanVien
            ? [gmailNhanVien]
            : dv.danhMucDichVu.emailThongBaoMacDinh.length > 0
              ? dv.danhMucDichVu.emailThongBaoMacDinh
              : cauHinhNhacHan.emailNhanMacDinh,
      );
      if (emailNhan.length === 0) continue;

      danhSachCanGui.push({
        nguon: NguonNhacHanGmail.NHAN_VIEN,
        dedupKey,
        dichVuNhanVienId: dv.id,
        danhMucDichVuId: dv.danhMucDichVuId,
        moc,
        emailNhan,
        mucEmail: {
          tenDichVu: dv.danhMucDichVu.tenDichVu,
          doiTuong: dv.nhanVien.hoTen,
          donVi: dv.nhanVien.khoaPhong?.tenKhoaPhong ?? dv.nhanVien.tenKhoaPhong,
          thongTinQuanLy: dv.thongTinQuanLy,
          ngayHetHan: ngayHetHanIso,
          soNgayConLai,
          mocNhan: moc.nhan,
          nguoiPhuTrach: dv.nguoiPhuTrach || dv.danhMucDichVu.nguoiPhuTrachMacDinh || 'Phòng CNTT',
        },
      });
    }

    for (const ht of dvHeThongList) {
      if (!ht.ngayHetHan) continue;
      const ngayHetHanIso = dateToIso(ht.ngayHetHan)!;
      const soNgayConLai = tinhSoNgayConLai(ngayHetHanIso, todayIso);
      const moc = timMocCanhBaoPhuHop(soNgayConLai, cauHinhNhacHan.mocCanhBao);
      if (!moc || !moc.guiGmail) continue;

      const dedupKey = `HT:${ht.id}:${moc.id}`;
      if (sentKeys.has(dedupKey)) {
        soBoQuaTrung += 1;
        continue;
      }

      const emailNhan = chuanHoaDanhSachEmail(
        ht.emailThongBao.length > 0
          ? ht.emailThongBao
          : ht.danhMucDichVu.emailThongBaoMacDinh.length > 0
            ? ht.danhMucDichVu.emailThongBaoMacDinh
            : cauHinhNhacHan.emailNhanMacDinh,
      );
      if (emailNhan.length === 0) continue;

      danhSachCanGui.push({
        nguon: NguonNhacHanGmail.HE_THONG,
        dedupKey,
        dichVuHeThongId: ht.id,
        danhMucDichVuId: ht.danhMucDichVuId,
        moc,
        emailNhan,
        mucEmail: {
          tenDichVu: ht.danhMucDichVu.tenDichVu,
          doiTuong: ht.tenDoiTuong,
          donVi: ht.khoaPhong?.tenKhoaPhong ?? ht.donViSuDung,
          thongTinQuanLy: ht.thongTinQuanLy,
          ngayHetHan: ngayHetHanIso,
          soNgayConLai,
          mocNhan: moc.nhan,
          nguoiPhuTrach: ht.nguoiPhuTrach || ht.danhMucDichVu.nguoiPhuTrachMacDinh || 'Phòng CNTT',
        },
      });
    }

    if (cauHinhNhacHan.guiTongHopHangNgay && danhSachCanGui.length > 0) {
      const dsMau = hopNhatDanhSachMauEmail(cauHinhNhacHan.danhSachMau);
      const mauTongHop = dsMau.find((m) => m.id === MA_MAU_EMAIL_NHAC_HAN.TONG_HOP_NGAY);
      const nhomTheoEmail = new Map<string, MucQuetCanGui[]>();
      for (const item of danhSachCanGui) {
        for (const email of item.emailNhan) {
          const list = nhomTheoEmail.get(email) ?? [];
          list.push(item);
          nhomTheoEmail.set(email, list);
        }
      }

      const ketQuaTheoItem = new Map<
        string,
        { ok: boolean; subject: string; messageId: string | null; loi: string | null }
      >();

      for (const [email, items] of nhomTheoEmail.entries()) {
        const noiDung = taoNoiDungEmailTongHopNgay({
          ngayBaoCao: todayIso,
          danhSachMuc: items.map((i) => i.mucEmail),
          tenDonViGui: smtp.fromName,
          mau: mauTongHop,
          cheDoAnh: 'smtp',
        });

        const res = await this.smtpGmail.guiEmail(smtpConfig, {
          to: [email],
          subject: noiDung.subject,
          html: noiDung.html,
          text: noiDung.text,
          inlineAttachments: noiDung.inlineAttachments,
        });

        for (const it of items) {
          const prev = ketQuaTheoItem.get(it.dedupKey);
          if (!prev || (!prev.ok && res.ok)) {
            ketQuaTheoItem.set(it.dedupKey, {
              ok: res.ok,
              subject: noiDung.subject,
              messageId: res.ok ? res.messageId : null,
              loi: res.ok ? null : res.thongDiep,
            });
          }
        }
      }

      for (const item of danhSachCanGui) {
        const kq = ketQuaTheoItem.get(item.dedupKey);
        if (!kq) continue;
        await this.prisma.nhatKyNhacHanGmail.create({
          data: {
            nguon: item.nguon,
            ...(item.dichVuNhanVienId ? { dichVuNhanVienId: item.dichVuNhanVienId } : {}),
            ...(item.dichVuHeThongId ? { dichVuHeThongId: item.dichVuHeThongId } : {}),
            danhMucDichVuId: item.danhMucDichVuId,
            tenDichVu: item.mucEmail.tenDichVu,
            doiTuong: item.mucEmail.doiTuong,
            mocId: item.moc.id,
            mocNhan: item.moc.nhan,
            soNgayConLai: item.mucEmail.soNgayConLai,
            ngayQuet: todayIso,
            cheDoGui: CheDoGuiNhacGmail.TU_DONG,
            emailNhan: item.emailNhan,
            tieuDe: kq.subject.slice(0, 300),
            trangThaiGui: kq.ok
              ? TrangThaiGuiNhacGmail.THANH_CONG
              : TrangThaiGuiNhacGmail.THAT_BAI,
            smtpMessageId: kq.messageId,
            thongBaoLoi: kq.loi,
          },
        });
        if (kq.ok) {
          soThanhCong += 1;
          sentKeys.add(item.dedupKey);
        } else {
          soThatBai += 1;
        }
      }
    } else {
      for (const item of danhSachCanGui) {
        const mauApDung = chonMauEmailChoMoc(item.moc, cauHinhNhacHan);
        const noiDung = taoNoiDungEmailNhacHan({
          ...item.mucEmail,
          tenDonViGui: smtp.fromName,
          mau: mauApDung,
          cheDoAnh: 'smtp',
        });

        const res = await this.smtpGmail.guiEmail(smtpConfig, {
          to: item.emailNhan,
          subject: noiDung.subject,
          html: noiDung.html,
          text: noiDung.text,
          inlineAttachments: noiDung.inlineAttachments,
        });

        await this.prisma.nhatKyNhacHanGmail.create({
          data: {
            nguon: item.nguon,
            ...(item.dichVuNhanVienId ? { dichVuNhanVienId: item.dichVuNhanVienId } : {}),
            ...(item.dichVuHeThongId ? { dichVuHeThongId: item.dichVuHeThongId } : {}),
            danhMucDichVuId: item.danhMucDichVuId,
            tenDichVu: item.mucEmail.tenDichVu,
            doiTuong: item.mucEmail.doiTuong,
            mocId: item.moc.id,
            mocNhan: item.moc.nhan,
            soNgayConLai: item.mucEmail.soNgayConLai,
            ngayQuet: todayIso,
            cheDoGui: CheDoGuiNhacGmail.TU_DONG,
            emailNhan: item.emailNhan,
            tieuDe: noiDung.subject.slice(0, 300),
            trangThaiGui: res.ok
              ? TrangThaiGuiNhacGmail.THANH_CONG
              : TrangThaiGuiNhacGmail.THAT_BAI,
            smtpMessageId: res.ok ? res.messageId : null,
            thongBaoLoi: res.ok ? null : res.thongDiep,
          },
        });

        if (res.ok) {
          soThanhCong += 1;
          sentKeys.add(item.dedupKey);
        } else {
          soThatBai += 1;
        }
      }
    }

    if (soThanhCong > 0 || soThatBai > 0) {
      await this.auditLog.ghi({
        tenNguoiThucHien: 'Hệ thống nhắc hạn tự động',
        hanhDong: 'QUET_NHAC_HAN_TU_DONG',
        doiTuong: 'NHAT_KY_NHAC_HAN_GMAIL',
        duLieuSau: {
          ngayQuet: todayIso,
          guiTongHopHangNgay: Boolean(cauHinhNhacHan.guiTongHopHangNgay),
          soThanhCong,
          soThatBai,
          soBoQuaTrung,
        },
      });
    }

    return { daChay: true, soThanhCong, soThatBai, soBoQuaTrung };
  }
}
