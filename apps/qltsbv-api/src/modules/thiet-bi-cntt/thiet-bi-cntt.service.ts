import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  NhomThietBiCntt,
  TanSuatSuDung,
  TinhTrangTraThietBi,
  TrangThaiMuonThietBiCntt,
  type PhieuMuonThietBiCntt,
  type ThietBiPhongCntt,
} from '@prisma/client';
import {
  MUC_THOI_GIAN_MUON,
  NHAN_NHOM_THIET_BI_CNTT,
  NHAN_TAN_SUAT_SU_DUNG,
  NHOM_THIET_BI_CNTT,
  type DanhSachPhieuMuonThietBiCnttResponse,
  type DanhSachThietBiCnttResponse,
  type KetQuaNhapThietBiCntt,
  type KetQuaTraThietBiCntt,
  type MucThoiGianMuon,
  type PhieuMuonThietBiCnttItem,
  type ThietBiPhongCnttItem,
  type ThongKeMuonThietBiCntt,
  type ThongKeThietBiCntt,
} from '@qltsbv/types';
import {
  capNhatPhieuMuonThietBiCnttSchema,
  capNhatThietBiCnttSchema,
  chongExcelFormulaInjection,
  taoPhieuMuonThietBiCnttSchema,
  taoThietBiCnttSchema,
  traThietBiCnttSchema,
} from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import type { z } from 'zod';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';
import { chuanHoaChuoiQuery } from '../../common/utils/query-sanitizer.util';
import {
  LOI_CONG_THUC_EXCEL_TOKEN,
  chuanHoaKhoaCot,
  docGiaTriOExcelChuan,
  giaiMaBufferCsv,
  laBufferZipXlsx,
  maHoaOCsv,
  phanTichCsvDaBien,
  phanTichSoNguyenNghiengNgat,
} from '../../common/utils/spreadsheet.util';

export interface LocThietBiCnttParams {
  timKiem?: string;
  nhomThietBi?: string;
  tanSuatSuDung?: string;
  tinhTrang?: string;
}

export interface LocPhieuMuonThietBiCnttParams {
  timKiem?: string;
  trangThai?: string;
  thietBiId?: string;
  khoaPhongId?: string;
  loaiHan?: string;
}

export interface RequestContextMeta {
  ip: string | null;
  requestId: string | null;
}

const NGUONG_SAP_DEN_HAN_NGAY = 3;
const TIMEZONE_VN = 'Asia/Ho_Chi_Minh';
const MS_MOI_NGAY = 86_400_000;

interface ThongTinMuonTheoThietBi {
  soLuongDangMuon: number;
  soPhieuQuaHan: number;
}

type PhieuMuonVoiThietBi = PhieuMuonThietBiCntt & {
  thietBi: Pick<ThietBiPhongCntt, 'id' | 'tenThietBi' | 'nhomThietBi' | 'model' | 'serialNumber'>;
};

export function layNgayHomNayIsoVn(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE_VN,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function dateSangIso(value: Date | null | undefined): string | null {
  if (!value) return null;
  const y = value.getUTCFullYear();
  const m = String(value.getUTCMonth() + 1).padStart(2, '0');
  const d = String(value.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isoSangDateUtc(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

function hieuNgayIso(denIso: string, tuIso: string): number {
  return Math.round(
    (isoSangDateUtc(denIso).getTime() - isoSangDateUtc(tuIso).getTime()) / MS_MOI_NGAY,
  );
}

export function tinhThoiGianMuon(
  row: Pick<PhieuMuonThietBiCntt, 'trangThai' | 'tuNgay' | 'denNgay' | 'ngayTraThucTe'>,
  homNayIso: string,
): {
  mucThoiGian: MucThoiGianMuon;
  soNgayDaMuon: number;
  soNgayConLai: number | null;
} {
  const tuNgayIso = dateSangIso(row.tuNgay) ?? homNayIso;
  const denNgayIso = dateSangIso(row.denNgay);
  const ngayTraIso = dateSangIso(row.ngayTraThucTe);

  if (row.trangThai === TrangThaiMuonThietBiCntt.DA_TRA) {
    const mocKetThuc = ngayTraIso ?? homNayIso;
    return {
      mucThoiGian: MUC_THOI_GIAN_MUON.DA_TRA,
      soNgayDaMuon: Math.max(0, hieuNgayIso(mocKetThuc, tuNgayIso)),
      soNgayConLai: null,
    };
  }

  const soNgayDaMuon = Math.max(0, hieuNgayIso(homNayIso, tuNgayIso));
  if (!denNgayIso) {
    return {
      mucThoiGian: MUC_THOI_GIAN_MUON.KHONG_GIOI_HAN,
      soNgayDaMuon,
      soNgayConLai: null,
    };
  }

  const soNgayConLai = hieuNgayIso(denNgayIso, homNayIso);
  if (soNgayConLai < 0) {
    return { mucThoiGian: MUC_THOI_GIAN_MUON.QUA_HAN, soNgayDaMuon, soNgayConLai };
  }
  if (soNgayConLai <= NGUONG_SAP_DEN_HAN_NGAY) {
    return { mucThoiGian: MUC_THOI_GIAN_MUON.SAP_DEN_HAN, soNgayDaMuon, soNgayConLai };
  }
  return { mucThoiGian: MUC_THOI_GIAN_MUON.TRONG_HAN, soNgayDaMuon, soNgayConLai };
}

function tinhSoLuongHienCo(
  row: Pick<ThietBiPhongCntt, 'soLuongBanGiao' | 'soLuongThucTe' | 'soLuongHong'>,
): number {
  const tong = row.soLuongThucTe ?? row.soLuongBanGiao;
  return Math.max(0, tong - row.soLuongHong);
}

const THU_TU_UU_TIEN_MUC_HAN: Record<MucThoiGianMuon, number> = {
  QUA_HAN: 0,
  SAP_DEN_HAN: 1,
  TRONG_HAN: 2,
  KHONG_GIOI_HAN: 3,
  DA_TRA: 4,
};

const TEN_BENH_VIEN = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
const DIA_CHI_BENH_VIEN =
  '168, đường song hành QL 1A, KDC Hồng Loan, Phường Cái Răng, TP. Cần Thơ';
const DON_VI_BAO_CAO = 'ĐƠN VỊ BÁO CÁO: PHÒNG CÔNG NGHỆ THÔNG TIN';

const TIEU_DE_COT_PHIEU = [
  'STT',
  'Tên thiết bị y tế',
  'Chủng loại (Model)',
  'Số Serial',
  'Hãng sản xuất',
  'Xuất xứ',
  'Năm sản xuất',
  'Số lượng bàn giao',
  'Số lượng thực tế',
  'Số lượng hỏng',
  'Tần suất sử dụng',
  'Người phụ trách quản lý',
  'Ghi chú',
] as const;

function boDauTiengViet(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function chuanHoaChuoiTuyChon(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function mapRowToItem(
  row: ThietBiPhongCntt,
  muonMeta?: ThongTinMuonTheoThietBi,
): ThietBiPhongCnttItem {
  const soLuongDangMuon = muonMeta?.soLuongDangMuon ?? 0;
  const soLuongHienCo = tinhSoLuongHienCo(row);
  return {
    id: row.id,
    thuTu: row.thuTu,
    tenThietBi: row.tenThietBi,
    nhomThietBi: row.nhomThietBi,
    model: row.model,
    serialNumber: row.serialNumber,
    hangSanXuat: row.hangSanXuat,
    xuatXu: row.xuatXu,
    namSanXuat: row.namSanXuat,
    soLuongBanGiao: row.soLuongBanGiao,
    soLuongThucTe: row.soLuongThucTe,
    soLuongHong: row.soLuongHong,
    soLuongDangMuon,
    soLuongKhaDung: Math.max(0, soLuongHienCo - soLuongDangMuon),
    soPhieuQuaHan: muonMeta?.soPhieuQuaHan ?? 0,
    tanSuatSuDung: row.tanSuatSuDung,
    nguoiPhuTrach: row.nguoiPhuTrach,
    ghiChu: row.ghiChu,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function mapPhieuMuonToItem(
  row: PhieuMuonVoiThietBi,
  homNayIso: string,
): PhieuMuonThietBiCnttItem {
  const thoiGian = tinhThoiGianMuon(row, homNayIso);
  return {
    id: row.id,
    thietBiId: row.thietBiId,
    tenThietBi: row.thietBi.tenThietBi,
    nhomThietBi: row.thietBi.nhomThietBi,
    model: row.thietBi.model,
    serialNumber: row.thietBi.serialNumber,
    soLuong: row.soLuong,
    khoaPhongId: row.khoaPhongId,
    donViMuon: row.donViMuon,
    nguoiMuon: row.nguoiMuon,
    soDienThoai: row.soDienThoai,
    tuNgay: dateSangIso(row.tuNgay) ?? homNayIso,
    denNgay: dateSangIso(row.denNgay),
    ngayTraThucTe: dateSangIso(row.ngayTraThucTe),
    trangThai: row.trangThai,
    tinhTrangLucTra: row.tinhTrangLucTra,
    nguoiChoMuon: row.nguoiChoMuon,
    nguoiNhanTra: row.nguoiNhanTra,
    ghiChu: row.ghiChu,
    ghiChuTra: row.ghiChuTra,
    mucThoiGian: thoiGian.mucThoiGian,
    soNgayDaMuon: thoiGian.soNgayDaMuon,
    soNgayConLai: thoiGian.soNgayConLai,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function coChenhLechSoLuong(row: Pick<ThietBiPhongCntt, 'soLuongBanGiao' | 'soLuongThucTe'>): boolean {
  return row.soLuongThucTe === null || row.soLuongThucTe !== row.soLuongBanGiao;
}

function phanTichNhomThietBiTuChuoi(
  nhomRaw?: string,
): { hopLe: true; giaTri: NhomThietBiCntt | null } | { hopLe: false; lyDo: string } {
  const trimmed = (nhomRaw ?? '').trim();
  if (!trimmed) return { hopLe: true, giaTri: null };
  const raw = boDauTiengViet(trimmed);
  if (raw === 'ha_tang_cntt' || raw.includes('ha tang')) {
    return { hopLe: true, giaTri: NhomThietBiCntt.HA_TANG_CNTT };
  }
  if (raw === 'may_in_ngoai_vi' || raw.includes('ngoai vi') || raw.includes('may in')) {
    return { hopLe: true, giaTri: NhomThietBiCntt.MAY_IN_NGOAI_VI };
  }
  if (raw === 'dung_cu_ky_thuat' || raw.includes('dung cu')) {
    return { hopLe: true, giaTri: NhomThietBiCntt.DUNG_CU_KY_THUAT };
  }
  if (raw === 'noi_that_van_phong' || raw.includes('noi that')) {
    return { hopLe: true, giaTri: NhomThietBiCntt.NOI_THAT_VAN_PHONG };
  }
  return {
    hopLe: false,
    lyDo: `Nhóm thiết bị "${trimmed}" không hợp lệ (chọn: ${Object.values(NHAN_NHOM_THIET_BI_CNTT).join(', ')})`,
  };
}

function suydoanNhomThietBiTuTen(tenThietBi: string): NhomThietBiCntt {
  const ten = boDauTiengViet(tenThietBi);
  if (
    ten.includes('server') ||
    ten.includes('ipad') ||
    ten.includes('kiosk') ||
    ten.includes('may tinh') ||
    ten.includes('polycom') ||
    ten.includes('loa ') ||
    ten.includes('switch') ||
    ten.includes('router') ||
    ten.includes('firewall') ||
    ten.includes('ups')
  ) {
    return NhomThietBiCntt.HA_TANG_CNTT;
  }
  if (
    ten.includes('ban ') ||
    ten.startsWith('ban') ||
    ten.includes('ghe') ||
    ten.includes('ke sat') ||
    ten.includes('tu go') ||
    ten.includes('tu sat')
  ) {
    return NhomThietBiCntt.NOI_THAT_VAN_PHONG;
  }
  if (
    ten.includes('bua ') ||
    ten.includes('dung cu') ||
    ten.includes('thang nhom') ||
    ten.includes('hut am') ||
    ten.includes('do tin hieu') ||
    ten.includes('han chi') ||
    ten.includes('kem ')
  ) {
    return NhomThietBiCntt.DUNG_CU_KY_THUAT;
  }
  return NhomThietBiCntt.MAY_IN_NGOAI_VI;
}

function phanTichTanSuatNghiengNgat(
  raw: string,
): { hopLe: true; giaTri: TanSuatSuDung | null } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: null };
  if (trimmed === LOI_CONG_THUC_EXCEL_TOKEN) {
    return { hopLe: false, lyDo: 'Tần suất sử dụng chứa lỗi công thức Excel' };
  }
  const norm = boDauTiengViet(trimmed);
  if (norm === 'chua cap nhat' || norm === 'chua_cap_nhat' || norm === '-' || norm === '—') {
    return { hopLe: true, giaTri: null };
  }
  if (norm === 'thuong_xuyen' || norm.includes('thuong xuyen')) {
    return { hopLe: true, giaTri: TanSuatSuDung.THUONG_XUYEN };
  }
  if (
    norm === 'it_su_dung' ||
    norm.includes('it sd') ||
    norm.includes('it su dung') ||
    norm.includes('<5')
  ) {
    return { hopLe: true, giaTri: TanSuatSuDung.IT_SU_DUNG };
  }
  if (norm === 'khong_su_dung' || norm.includes('khong su dung') || norm.includes('ngung')) {
    return { hopLe: true, giaTri: TanSuatSuDung.KHONG_SU_DUNG };
  }
  return {
    hopLe: false,
    lyDo: `Tần suất sử dụng "${trimmed}" không hợp lệ (chọn: ${Object.values(NHAN_TAN_SUAT_SU_DUNG).join(', ')})`,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  return maHoaOCsv(value, false);
}

function laDongChanTrangHoacTieuDePhu(tenThietBi: string, allCellsJoined: string): boolean {
  const normTen = boDauTiengViet(tenThietBi.trim()).replace(/\s+/g, ' ');
  const normAll = boDauTiengViet(allCellsJoined).replace(/\s+/g, ' ');
  const laDongNgayKy =
    normAll.includes('can tho, ngay') ||
    normAll.includes('can tho ngay') ||
    (normAll.includes('ngay') && normAll.includes('thang') && normAll.includes('nam') && normAll.includes('...'));
  if (
    normTen.startsWith('truong/') ||
    normTen.startsWith('truong /') ||
    normTen.startsWith('truong phong') ||
    normTen.startsWith('pho phong') ||
    normTen.startsWith('nguoi lap') ||
    normTen.startsWith('(ky') ||
    normTen.startsWith('ky, ghi ro') ||
    normTen.startsWith('ky ghi ro') ||
    normTen.startsWith('can tho, ngay') ||
    normTen.startsWith('can tho ngay') ||
    normTen.startsWith('tong cong') ||
    normTen === 'tong' ||
    normTen === 'ten thiet bi y te' ||
    normTen === 'ten thiet bi' ||
    normTen.startsWith('phong qttb') ||
    normTen.startsWith('don vi su dung nhap')
  ) {
    return true;
  }
  if (
    !tenThietBi.trim() &&
    (laDongNgayKy ||
      normAll.includes('nguoi lap') ||
      normAll.includes('truong/ pho') ||
      normAll.includes('truong / pho') ||
      normAll.includes('ghi ro ho ten') ||
      normAll.includes('tong cong'))
  ) {
    return true;
  }
  return false;
}

@Injectable()
export class ThietBiCnttService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async danhSach(
    params: LocThietBiCnttParams,
    now: Date = new Date(),
  ): Promise<DanhSachThietBiCnttResponse> {
    const tuKhoa = chuanHoaChuoiQuery(params.timKiem, 'timKiem', 200) ?? '';
    const nhomFilter = chuanHoaChuoiQuery(params.nhomThietBi, 'nhomThietBi', 64) ?? '';
    const tanSuatFilter = chuanHoaChuoiQuery(params.tanSuatSuDung, 'tanSuatSuDung', 64) ?? '';
    const tinhTrangFilter = chuanHoaChuoiQuery(params.tinhTrang, 'tinhTrang', 64) ?? '';
    const homNayIso = layNgayHomNayIsoVn(now);

    const [allRows, activeLoans] = await Promise.all([
      this.prisma.thietBiPhongCntt.findMany({
        where: { ngayLuuTru: null },
        orderBy: [{ thuTu: 'asc' }, { ngayTao: 'asc' }],
      }),
      this.prisma.phieuMuonThietBiCntt.findMany({
        where: {
          trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
          ngayLuuTru: null,
        },
        select: {
          thietBiId: true,
          soLuong: true,
          trangThai: true,
          tuNgay: true,
          denNgay: true,
          ngayTraThucTe: true,
        },
      }),
    ]);

    const muonMap = new Map<string, ThongTinMuonTheoThietBi>();
    let soPhieuDangMuon = 0;
    let tongSoLuongDangMuon = 0;
    let soPhieuSapDenHan = 0;
    let soPhieuQuaHan = 0;

    for (const loan of activeLoans) {
      soPhieuDangMuon += 1;
      tongSoLuongDangMuon += loan.soLuong;
      const { mucThoiGian } = tinhThoiGianMuon(loan, homNayIso);
      if (mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN) soPhieuSapDenHan += 1;
      if (mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN) soPhieuQuaHan += 1;

      const cur = muonMap.get(loan.thietBiId) ?? { soLuongDangMuon: 0, soPhieuQuaHan: 0 };
      cur.soLuongDangMuon += loan.soLuong;
      if (mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN) cur.soPhieuQuaHan += 1;
      muonMap.set(loan.thietBiId, cur);
    }

    const thongKe = this.tinhThongKe(allRows, {
      soPhieuDangMuon,
      tongSoLuongDangMuon,
      soPhieuSapDenHan,
      soPhieuQuaHan,
    });
    const tuKhoaNorm = boDauTiengViet(tuKhoa);

    const filtered = allRows.filter((row) => {
      const dangMuon = muonMap.get(row.id)?.soLuongDangMuon ?? 0;

      if (nhomFilter && row.nhomThietBi !== nhomFilter) {
        return false;
      }

      if (tanSuatFilter) {
        if (tanSuatFilter === 'CHUA_CAP_NHAT') {
          if (row.tanSuatSuDung !== null) return false;
        } else if (row.tanSuatSuDung !== tanSuatFilter) {
          return false;
        }
      }

      if (tinhTrangFilter === 'hong' && row.soLuongHong <= 0) {
        return false;
      }
      if (tinhTrangFilter === 'chenh_lech' && !coChenhLechSoLuong(row)) {
        return false;
      }
      if (tinhTrangFilter === 'dang_muon' && dangMuon <= 0) {
        return false;
      }
      if (
        tinhTrangFilter === 'binh_thuong' &&
        (row.soLuongHong > 0 || coChenhLechSoLuong(row))
      ) {
        return false;
      }

      if (tuKhoaNorm) {
        const haystack = boDauTiengViet(
          [
            String(row.thuTu),
            row.tenThietBi,
            row.model ?? '',
            row.serialNumber ?? '',
            row.hangSanXuat ?? '',
            row.xuatXu ?? '',
            row.nguoiPhuTrach ?? '',
            row.ghiChu ?? '',
          ].join(' '),
        );
        if (!haystack.includes(tuKhoaNorm)) {
          return false;
        }
      }

      return true;
    });

    return {
      danhSach: filtered.map((row) => mapRowToItem(row, muonMap.get(row.id))),
      thongKe,
    };
  }

  private tinhThongKe(
    rows: ThietBiPhongCntt[],
    muonTongHop: {
      soPhieuDangMuon: number;
      tongSoLuongDangMuon: number;
      soPhieuSapDenHan: number;
      soPhieuQuaHan: number;
    },
  ): ThongKeThietBiCntt {
    const nhomKeys = Object.values(NHOM_THIET_BI_CNTT);
    const theoNhomMap = new Map<NhomThietBiCntt, { soMuc: number; tongSoLuong: number }>();
    for (const k of nhomKeys) {
      theoNhomMap.set(k, { soMuc: 0, tongSoLuong: 0 });
    }

    let tongSoLuongBanGiao = 0;
    let tongSoLuongThucTe = 0;
    let tongSoLuongHong = 0;
    let soMucHong = 0;
    let soMucChenhLech = 0;

    for (const row of rows) {
      tongSoLuongBanGiao += row.soLuongBanGiao;
      tongSoLuongThucTe += row.soLuongThucTe ?? 0;
      tongSoLuongHong += row.soLuongHong;
      if (row.soLuongHong > 0) soMucHong += 1;
      if (coChenhLechSoLuong(row)) soMucChenhLech += 1;

      const nhomEntry = theoNhomMap.get(row.nhomThietBi);
      if (nhomEntry) {
        nhomEntry.soMuc += 1;
        nhomEntry.tongSoLuong += row.soLuongBanGiao;
      }
    }

    return {
      tongDanhMuc: rows.length,
      tongSoLuongBanGiao,
      tongSoLuongThucTe,
      tongSoLuongHong,
      soMucHong,
      soMucChenhLech,
      soPhieuDangMuon: muonTongHop.soPhieuDangMuon,
      tongSoLuongDangMuon: muonTongHop.tongSoLuongDangMuon,
      soPhieuSapDenHan: muonTongHop.soPhieuSapDenHan,
      soPhieuQuaHan: muonTongHop.soPhieuQuaHan,
      theoNhom: nhomKeys.map((nhom) => ({
        nhom,
        soMuc: theoNhomMap.get(nhom)?.soMuc ?? 0,
        tongSoLuong: theoNhomMap.get(nhom)?.tongSoLuong ?? 0,
      })),
    };
  }

  private kiemTraSoLuongHopLe(
    soLuongBanGiao: number,
    soLuongThucTe: number | null | undefined,
    soLuongHong: number,
  ): void {
    const tran = Math.max(soLuongBanGiao, soLuongThucTe ?? soLuongBanGiao);
    if (soLuongHong > tran) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: `Số lượng hỏng (${soLuongHong}) không được vượt quá tổng số lượng thiết bị (${tran}).`,
      });
    }
  }

  async taoMoi(
    input: z.infer<typeof taoThietBiCnttSchema>,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<ThietBiPhongCnttItem> {
    const soLuongThucTe =
      input.soLuongThucTe === undefined ? input.soLuongBanGiao : input.soLuongThucTe;
    this.kiemTraSoLuongHopLe(input.soLuongBanGiao, soLuongThucTe, input.soLuongHong);

    let thuTu = input.thuTu;
    if (thuTu === undefined) {
      const agg = await this.prisma.thietBiPhongCntt.aggregate({
        where: { ngayLuuTru: null },
        _max: { thuTu: true },
      });
      thuTu = (agg._max.thuTu ?? 0) + 1;
    }

    const created = await this.prisma.thietBiPhongCntt.create({
      data: {
        thuTu,
        tenThietBi: input.tenThietBi.trim(),
        nhomThietBi: input.nhomThietBi as NhomThietBiCntt,
        model: chuanHoaChuoiTuyChon(input.model),
        serialNumber: chuanHoaChuoiTuyChon(input.serialNumber),
        hangSanXuat: chuanHoaChuoiTuyChon(input.hangSanXuat),
        xuatXu: chuanHoaChuoiTuyChon(input.xuatXu),
        namSanXuat: input.namSanXuat ?? null,
        soLuongBanGiao: input.soLuongBanGiao,
        soLuongThucTe: input.soLuongThucTe === undefined ? input.soLuongBanGiao : input.soLuongThucTe,
        soLuongHong: input.soLuongHong,
        tanSuatSuDung: (input.tanSuatSuDung ?? null) as TanSuatSuDung | null,
        nguoiPhuTrach: chuanHoaChuoiTuyChon(input.nguoiPhuTrach),
        ghiChu: chuanHoaChuoiTuyChon(input.ghiChu),
        nguoiTaoId: actor.id,
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'TAO_THIET_BI_CNTT',
      doiTuong: 'THIET_BI_PHONG_CNTT',
      doiTuongId: created.id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuSau: {
        thuTu: created.thuTu,
        tenThietBi: created.tenThietBi,
        nhomThietBi: created.nhomThietBi,
        soLuongBanGiao: created.soLuongBanGiao,
        soLuongThucTe: created.soLuongThucTe,
        soLuongHong: created.soLuongHong,
      },
    });

    return mapRowToItem(created);
  }

  async capNhat(
    id: string,
    input: z.infer<typeof capNhatThietBiCnttSchema>,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<ThietBiPhongCnttItem> {
    const existing = await this.prisma.thietBiPhongCntt.findFirst({
      where: { id, ngayLuuTru: null },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy thiết bị Phòng CNTT.');
    }

    const nextBanGiao = input.soLuongBanGiao ?? existing.soLuongBanGiao;
    const nextThucTe =
      input.soLuongThucTe !== undefined ? input.soLuongThucTe : existing.soLuongThucTe;
    const nextHong = input.soLuongHong ?? existing.soLuongHong;
    this.kiemTraSoLuongHopLe(nextBanGiao, nextThucTe, nextHong);

    const activeLoans = await this.prisma.phieuMuonThietBiCntt.findMany({
      where: {
        thietBiId: id,
        trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
        ngayLuuTru: null,
      },
      select: { soLuong: true, trangThai: true, tuNgay: true, denNgay: true, ngayTraThucTe: true },
    });
    const soLuongDangMuon = activeLoans.reduce((sum, item) => sum + item.soLuong, 0);
    const homNayIso = layNgayHomNayIsoVn();
    const soPhieuQuaHan = activeLoans.filter(
      (item) => tinhThoiGianMuon(item, homNayIso).mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN,
    ).length;
    const soLuongHienCoMoi = tinhSoLuongHienCo({
      soLuongBanGiao: nextBanGiao,
      soLuongThucTe: nextThucTe,
      soLuongHong: nextHong,
    });
    if (soLuongHienCoMoi < soLuongDangMuon) {
      throw new BadRequestException({
        maLoi: 'VUOT_SO_LUONG_DANG_MUON',
        thongDiep: `Thiết bị đang có ${soLuongDangMuon} đơn vị cho mượn. Không thể cập nhật số lượng khả dụng thấp hơn lượng đang cho mượn.`,
      });
    }

    const updated = await this.prisma.thietBiPhongCntt.update({
      where: { id },
      data: {
        ...(input.thuTu !== undefined ? { thuTu: input.thuTu } : {}),
        ...(input.tenThietBi !== undefined ? { tenThietBi: input.tenThietBi.trim() } : {}),
        ...(input.nhomThietBi !== undefined
          ? { nhomThietBi: input.nhomThietBi as NhomThietBiCntt }
          : {}),
        ...(input.model !== undefined ? { model: chuanHoaChuoiTuyChon(input.model) } : {}),
        ...(input.serialNumber !== undefined
          ? { serialNumber: chuanHoaChuoiTuyChon(input.serialNumber) }
          : {}),
        ...(input.hangSanXuat !== undefined
          ? { hangSanXuat: chuanHoaChuoiTuyChon(input.hangSanXuat) }
          : {}),
        ...(input.xuatXu !== undefined ? { xuatXu: chuanHoaChuoiTuyChon(input.xuatXu) } : {}),
        ...(input.namSanXuat !== undefined ? { namSanXuat: input.namSanXuat } : {}),
        ...(input.soLuongBanGiao !== undefined ? { soLuongBanGiao: input.soLuongBanGiao } : {}),
        ...(input.soLuongThucTe !== undefined ? { soLuongThucTe: input.soLuongThucTe } : {}),
        ...(input.soLuongHong !== undefined ? { soLuongHong: input.soLuongHong } : {}),
        ...(input.tanSuatSuDung !== undefined
          ? { tanSuatSuDung: (input.tanSuatSuDung ?? null) as TanSuatSuDung | null }
          : {}),
        ...(input.nguoiPhuTrach !== undefined
          ? { nguoiPhuTrach: chuanHoaChuoiTuyChon(input.nguoiPhuTrach) }
          : {}),
        ...(input.ghiChu !== undefined ? { ghiChu: chuanHoaChuoiTuyChon(input.ghiChu) } : {}),
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_THIET_BI_CNTT',
      doiTuong: 'THIET_BI_PHONG_CNTT',
      doiTuongId: id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuTruoc: {
        tenThietBi: existing.tenThietBi,
        soLuongBanGiao: existing.soLuongBanGiao,
        soLuongThucTe: existing.soLuongThucTe,
        soLuongHong: existing.soLuongHong,
        ghiChu: existing.ghiChu,
      },
      duLieuSau: {
        tenThietBi: updated.tenThietBi,
        soLuongBanGiao: updated.soLuongBanGiao,
        soLuongThucTe: updated.soLuongThucTe,
        soLuongHong: updated.soLuongHong,
        ghiChu: updated.ghiChu,
      },
    });

    return mapRowToItem(updated, { soLuongDangMuon, soPhieuQuaHan });
  }

  async xoaMem(
    id: string,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<{ thanhCong: true; id: string }> {
    const existing = await this.prisma.thietBiPhongCntt.findFirst({
      where: { id, ngayLuuTru: null },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy thiết bị Phòng CNTT.');
    }

    const aggMuon = await this.prisma.phieuMuonThietBiCntt.aggregate({
      where: {
        thietBiId: id,
        trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
        ngayLuuTru: null,
      },
      _sum: { soLuong: true },
    });
    const dangMuon = aggMuon._sum.soLuong ?? 0;
    if (dangMuon > 0) {
      throw new BadRequestException({
        maLoi: 'THIET_BI_DANG_CHO_MUON',
        thongDiep: `Thiết bị đang có ${dangMuon} đơn vị chưa thu hồi. Vui lòng xác nhận trả trước khi xóa.`,
      });
    }

    await this.prisma.thietBiPhongCntt.update({
      where: { id },
      data: { ngayLuuTru: new Date() },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XOA_THIET_BI_CNTT',
      doiTuong: 'THIET_BI_PHONG_CNTT',
      doiTuongId: id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuTruoc: {
        thuTu: existing.thuTu,
        tenThietBi: existing.tenThietBi,
        soLuongBanGiao: existing.soLuongBanGiao,
      },
    });

    return { thanhCong: true, id };
  }

  async xuatPhieu(
    dinhDang: 'xlsx' | 'csv',
    thangInput: number | undefined,
    namInput: number | undefined,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const now = new Date();
    const thang =
      thangInput && Number.isInteger(thangInput) && thangInput >= 1 && thangInput <= 12
        ? thangInput
        : now.getMonth() + 1;
    const nam =
      namInput && Number.isInteger(namInput) && namInput >= 2020 && namInput <= 2100
        ? namInput
        : now.getFullYear();

    const thangStr = String(thang).padStart(2, '0');
    const rows = await this.prisma.thietBiPhongCntt.findMany({
      where: { ngayLuuTru: null },
      orderBy: [{ thuTu: 'asc' }, { ngayTao: 'asc' }],
    });

    let buffer: Buffer;
    const filename = `phieu-bao-cao-tai-san-phong-cntt-${thangStr}-${nam}.${dinhDang}`;

    if (dinhDang === 'csv') {
      const lines: string[] = [];
      lines.push(escapeCsvCell(TEN_BENH_VIEN));
      lines.push(escapeCsvCell(DIA_CHI_BENH_VIEN));
      lines.push(escapeCsvCell(`PHIẾU BÁO CÁO TÌNH TRẠNG TÀI SẢN THÁNG ${thangStr}/${nam}`));
      lines.push(escapeCsvCell('Số phiếu:...............................'));
      lines.push(`,${escapeCsvCell(DON_VI_BAO_CAO)}`);
      lines.push('');
      lines.push(
        `${escapeCsvCell('Phòng QTTB - VTYT nhập')},,,,,,,,${escapeCsvCell('Đơn vị sử dụng nhập')},,,,`,
      );
      lines.push(TIEU_DE_COT_PHIEU.map((col) => escapeCsvCell(col)).join(','));

      rows.forEach((row, index) => {
        const tanSuatNhan = row.tanSuatSuDung ? NHAN_TAN_SUAT_SU_DUNG[row.tanSuatSuDung] : '';
        const soLuongHongHienThi =
          row.soLuongThucTe === null && row.soLuongHong === 0 ? '' : row.soLuongHong;
        const cells = [
          index + 1,
          row.tenThietBi,
          row.model ?? '',
          row.serialNumber ?? '',
          row.hangSanXuat ?? '',
          row.xuatXu ?? '',
          row.namSanXuat ?? '',
          row.soLuongBanGiao,
          row.soLuongThucTe ?? '',
          soLuongHongHienThi,
          tanSuatNhan,
          row.nguoiPhuTrach ?? '',
          row.ghiChu ?? '',
        ];
        lines.push(cells.map((cell) => escapeCsvCell(cell)).join(','));
      });

      lines.push(`,,,,,,,,,,${escapeCsvCell(`Cần Thơ, ngày ...... tháng ...... năm ${nam}`)},,`);
      lines.push('');
      lines.push(`,${escapeCsvCell('Trưởng/ Phó đơn vị')},,,,,,,,,${escapeCsvCell('Người lập')},,`);

      buffer = Buffer.from(`\uFEFF${lines.join('\r\n')}`, 'utf-8');
    } else {
      buffer = await this.taoWorkbookPhieuBaoCao(rows, thangStr, nam);
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XUAT_PHIEU_THIET_BI_CNTT',
      doiTuong: 'THIET_BI_PHONG_CNTT',
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuSau: { dinhDang, thang, nam, soDong: rows.length, filename },
    });

    return { buffer, filename };
  }

  private async taoWorkbookPhieuBaoCao(
    rows: Array<
      Pick<
        ThietBiPhongCntt,
        | 'tenThietBi'
        | 'model'
        | 'serialNumber'
        | 'hangSanXuat'
        | 'xuatXu'
        | 'namSanXuat'
        | 'soLuongBanGiao'
        | 'soLuongThucTe'
        | 'soLuongHong'
        | 'tanSuatSuDung'
        | 'nguoiPhuTrach'
        | 'ghiChu'
      >
    >,
    thangStr: string,
    nam: number,
    options?: {
      themSheetHuongDan?: boolean;
      soDongValidation?: number;
    },
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    wb.created = new Date();

    const ws = wb.addWorksheet('Sheet1', {
      views: [{ state: 'frozen', xSplit: 1, ySplit: 8 }],
      pageSetup: {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        printTitlesRow: '7:8',
        margins: {
          left: 0.35,
          right: 0.35,
          top: 0.45,
          bottom: 0.45,
          header: 0.2,
          footer: 0.2,
        },
      },
    });

    const fontName = 'Times New Roman';
    const thinBorder: Partial<ExcelJS.Borders> = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } },
    };

    ws.columns = [
      { key: 'stt', width: 6 },
      { key: 'tenThietBi', width: 40 },
      { key: 'model', width: 19 },
      { key: 'serialNumber', width: 16 },
      { key: 'hangSanXuat', width: 15 },
      { key: 'xuatXu', width: 14 },
      { key: 'namSanXuat', width: 12 },
      { key: 'soLuongBanGiao', width: 13 },
      { key: 'soLuongThucTe', width: 13 },
      { key: 'soLuongHong', width: 12 },
      { key: 'tanSuatSuDung', width: 18 },
      { key: 'nguoiPhuTrach', width: 22 },
      { key: 'ghiChu', width: 30 },
    ];

    ws.mergeCells('A1:M1');
    const c1 = ws.getCell('A1');
    c1.value = TEN_BENH_VIEN;
    c1.font = { name: fontName, size: 12, bold: true };
    c1.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(1).height = 20;

    ws.mergeCells('A2:M2');
    const c2 = ws.getCell('A2');
    c2.value = DIA_CHI_BENH_VIEN;
    c2.font = { name: fontName, size: 10, italic: true };
    c2.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(2).height = 18;

    ws.mergeCells('A3:M3');
    const c3 = ws.getCell('A3');
    c3.value = `PHIẾU BÁO CÁO TÌNH TRẠNG TÀI SẢN THÁNG ${thangStr}/${nam}`;
    c3.font = { name: fontName, size: 14, bold: true };
    c3.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(3).height = 26;

    ws.mergeCells('A4:M4');
    const c4 = ws.getCell('A4');
    c4.value = 'Số phiếu:...............................';
    c4.font = { name: fontName, size: 11, italic: true };
    c4.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(4).height = 19;

    ws.mergeCells('B5:M5');
    const c5 = ws.getCell('B5');
    c5.value = DON_VI_BAO_CAO;
    c5.font = { name: fontName, size: 11, bold: true };
    c5.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(5).height = 20;

    ws.getRow(6).height = 8;

    // Hàng 7: Tiêu đề nhóm 2 tầng khớp đúng mẫu Phiếu báo cáo tình trạng tài sản bệnh viện
    ws.mergeCells('A7:H7');
    const g1 = ws.getCell('A7');
    g1.value = 'Phòng QTTB - VTYT nhập';
    g1.font = { name: fontName, size: 11, bold: true };
    g1.alignment = { vertical: 'middle', horizontal: 'center' };
    g1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };

    ws.mergeCells('I7:M7');
    const g2 = ws.getCell('I7');
    g2.value = 'Đơn vị sử dụng nhập';
    g2.font = { name: fontName, size: 11, bold: true };
    g2.alignment = { vertical: 'middle', horizontal: 'center' };
    g2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00FF00' } };

    for (let col = 1; col <= 13; col += 1) {
      ws.getRow(7).getCell(col).border = thinBorder;
    }
    ws.getRow(7).height = 24;

    // Hàng 8: Tiêu đề 13 cột chính thức A→M nền trắng chữ đậm khớp mẫu
    const headerRow = ws.getRow(8);
    TIEU_DE_COT_PHIEU.forEach((title, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = title;
      cell.font = { name: fontName, size: 11, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
      cell.border = thinBorder;
    });
    headerRow.height = 32;

    // Các dòng dữ liệu bắt đầu từ hàng 9 (không chèn dòng Tổng cộng thừa để khớp 1:1 mẫu phiếu)
    rows.forEach((row, index) => {
      const excelRow = ws.getRow(9 + index);
      const tanSuatNhan = row.tanSuatSuDung ? NHAN_TAN_SUAT_SU_DUNG[row.tanSuatSuDung] : '';
      const soLuongHongHienThi =
        row.soLuongThucTe === null && row.soLuongHong === 0 ? '' : row.soLuongHong;
      const values: Array<string | number | null> = [
        index + 1,
        chongExcelFormulaInjection(row.tenThietBi),
        row.model ? chongExcelFormulaInjection(row.model) : '',
        row.serialNumber ? chongExcelFormulaInjection(row.serialNumber) : '',
        row.hangSanXuat ? chongExcelFormulaInjection(row.hangSanXuat) : '',
        row.xuatXu ? chongExcelFormulaInjection(row.xuatXu) : '',
        row.namSanXuat ?? '',
        row.soLuongBanGiao,
        row.soLuongThucTe ?? '',
        soLuongHongHienThi,
        tanSuatNhan,
        row.nguoiPhuTrach ? chongExcelFormulaInjection(row.nguoiPhuTrach) : '',
        row.ghiChu ? chongExcelFormulaInjection(row.ghiChu) : '',
      ];

      values.forEach((val, colIdx) => {
        const cell = excelRow.getCell(colIdx + 1);
        cell.value = val;
        cell.font = { name: fontName, size: 11 };
        cell.border = thinBorder;

        const isCenter = colIdx === 0 || (colIdx >= 6 && colIdx <= 10);
        cell.alignment = {
          vertical: 'middle',
          horizontal: isCenter ? 'center' : 'left',
          wrapText: true,
        };
      });

      const lineCount = Math.max(
        row.tenThietBi.split('\n').length,
        Math.ceil(row.tenThietBi.length / 42),
        row.ghiChu ? Math.ceil(row.ghiChu.length / 32) : 1,
      );
      excelRow.height = Math.max(22, lineCount * 16 + 6);
    });

    const tanSuatFormula = `"${Object.values(NHAN_TAN_SUAT_SU_DUNG).join(',')}"`;
    const endValidationRow = Math.max(
      9 + rows.length - 1,
      options?.soDongValidation ? 8 + options.soDongValidation : 0,
    );
    for (let r = 9; r <= endValidationRow; r += 1) {
      ws.getCell(r, 11).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [tanSuatFormula],
      };
    }

    // Dòng ngày tháng & chữ ký ngay dưới dòng dữ liệu cuối (khớp vị trí dòng 42 & 44 với 33 dòng mẫu)
    const dateRowIdx = 9 + rows.length;
    ws.mergeCells(`K${dateRowIdx}:L${dateRowIdx}`);
    const dateCell = ws.getCell(`K${dateRowIdx}`);
    dateCell.value = `Cần Thơ, ngày ...... tháng ...... năm ${nam}`;
    dateCell.font = { name: fontName, size: 11, italic: true };
    dateCell.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(dateRowIdx).height = 20;

    const signRowIdx = dateRowIdx + 2;
    ws.mergeCells(`B${signRowIdx}:D${signRowIdx}`);
    const leadSign = ws.getCell(`B${signRowIdx}`);
    leadSign.value = 'Trưởng/ Phó đơn vị';
    leadSign.font = { name: fontName, size: 11, bold: true };
    leadSign.alignment = { vertical: 'middle', horizontal: 'center' };

    ws.mergeCells(`K${signRowIdx}:L${signRowIdx}`);
    const creatorSign = ws.getCell(`K${signRowIdx}`);
    creatorSign.value = 'Người lập';
    creatorSign.font = { name: fontName, size: 11, bold: true };
    creatorSign.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(signRowIdx).height = 22;

    if (options?.themSheetHuongDan) {
      const guide = wb.addWorksheet('HuongDan');
      guide.columns = [
        { header: 'Mục hướng dẫn', key: 'muc', width: 28 },
        { header: 'Quy chuẩn dữ liệu Thiết bị Phòng CNTT', key: 'quyChuan', width: 82 },
      ];
      guide.getRow(1).font = { name: fontName, size: 11, bold: true };
      guide.addRow({
        muc: 'Tương thích khép kín',
        quyChuan:
          'File mẫu nhập và Phiếu báo cáo tháng đã xuất dùng chung 1 khuôn mẫu 13 cột (A→M). Bạn có thể điền trực tiếp từ hàng 9 rồi nhập ngược lại vào hệ thống (.xlsx hoặc .csv).',
      });
      guide.addRow({
        muc: 'Cột bắt buộc',
        quyChuan:
          'Tên thiết bị y tế (tối thiểu 2 ký tự). Số lượng hỏng không được lớn hơn max(Số lượng bàn giao, Số lượng thực tế).',
      });
      guide.addRow({
        muc: 'Tần suất sử dụng',
        quyChuan: `${Object.values(NHAN_TAN_SUAT_SU_DUNG).join(' | ')} (chấp nhận cả "Ít sử dụng" hoặc để trống nếu chưa cập nhật).`,
      });
      guide.addRow({
        muc: 'Phân nhóm tự động',
        quyChuan:
          'Khi nhập lại theo mẫu phiếu 13 cột, hệ thống tự bảo toàn nhóm cũ của thiết bị trùng tên hoặc tự phân nhóm theo tên thiết bị mới.',
      });
    }

    const arrayBuffer = await wb.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }

  async taoFileMauNhap(): Promise<Buffer> {
    const now = new Date();
    const thangStr = String(now.getMonth() + 1).padStart(2, '0');
    const nam = now.getFullYear();

    return this.taoWorkbookPhieuBaoCao(
      [
        {
          tenThietBi: 'Thiết bị tường lửa bảo mật (Firewall)',
          model: 'FortiGate 100F',
          serialNumber: 'FG100FTK260001',
          hangSanXuat: 'Fortinet',
          xuatXu: 'Mỹ',
          namSanXuat: 2025,
          soLuongBanGiao: 1,
          soLuongThucTe: 1,
          soLuongHong: 0,
          tanSuatSuDung: TanSuatSuDung.THUONG_XUYEN,
          nguoiPhuTrach: 'KS. Nguyễn Văn A',
          ghiChu: 'Đặt tại tủ Rack trung tâm Phòng CNTT',
        },
      ],
      thangStr,
      nam,
      {
        themSheetHuongDan: true,
        soDongValidation: 200,
      },
    );
  }

  async nhapFile(
    buffer: Buffer,
    originalName: string,
    ghiDeTrungTen: boolean,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<KetQuaNhapThietBiCntt> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException({
        maLoi: 'TEP_RONG',
        thongDiep: 'Tệp tải lên đang rỗng (0 byte). Vui lòng chọn tệp có dữ liệu.',
      });
    }

    const lowerName = originalName.toLowerCase();
    let matrix: Array<{ soDong: number; cells: string[] }>;

    if (lowerName.endsWith('.csv')) {
      const decoded = giaiMaBufferCsv(buffer);
      const parsedCsv = phanTichCsvDaBien(decoded);
      matrix = parsedCsv.map((cells, idx) => ({ soDong: idx + 1, cells }));
    } else if (lowerName.endsWith('.xlsx')) {
      if (!laBufferZipXlsx(buffer)) {
        throw new BadRequestException({
          maLoi: 'TEP_EXCEL_KHONG_HOP_LE',
          thongDiep:
            'Không thể đọc tệp Excel. Vui lòng kiểm tra tệp đúng định dạng .xlsx và không đặt mật khẩu.',
        });
      }
      const wb = new ExcelJS.Workbook();
      try {
        await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
      } catch {
        throw new BadRequestException({
          maLoi: 'TEP_EXCEL_KHONG_HOP_LE',
          thongDiep:
            'Không thể đọc tệp Excel. Vui lòng kiểm tra tệp đúng định dạng .xlsx và không đặt mật khẩu.',
        });
      }
      const ws =
        wb.getWorksheet('Sheet1') ??
        wb.getWorksheet('ThietBiCNTT') ??
        wb.worksheets.find((sheet) => chuanHoaKhoaCot(sheet.name) !== 'huongdan') ??
        wb.worksheets[0];
      if (!ws) {
        throw new BadRequestException('Tệp Excel không có sheet dữ liệu.');
      }
      matrix = [];
      ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        const vals: string[] = [];
        const maxCol = Math.min(Math.max(row.cellCount, 16), 48);
        for (let c = 1; c <= maxCol; c += 1) {
          vals.push(docGiaTriOExcelChuan(row.getCell(c).value));
        }
        matrix.push({ soDong: rowNumber, cells: vals });
      });
    } else {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
    }

    // Quet toi da 25 dong dau de tim dong tieu de (bo qua phan quoc hieu / tieu de phieu bao cao)
    let headerIdx = -1;
    for (let i = 0; i < Math.min(matrix.length, 25); i += 1) {
      const rowKeys = matrix[i]!.cells.map((c) => chuanHoaKhoaCot(c));
      if (rowKeys.some((k) => k.includes('tenthietbi'))) {
        headerIdx = i;
        break;
      }
    }

    if (headerIdx < 0) {
      throw new BadRequestException(
        'Không tìm thấy dòng tiêu đề chứa cột "Tên thiết bị y tế" trong tệp tải lên. Vui lòng tải File mẫu chuẩn hoặc dùng Phiếu báo cáo đã xuất.',
      );
    }

    const headerKeys = matrix[headerIdx]!.cells.map((c) => chuanHoaKhoaCot(c));
    const findColOpt = (matchers: string[]): number =>
      headerKeys.findIndex((h) => matchers.some((m) => h.includes(m)));

    const colIdx = {
      stt: findColOpt(['stt', 'thutu']),
      tenThietBi: findColOpt(['tenthietbi']),
      model: findColOpt(['chungloai', 'model', 'dongmay']),
      serialNumber: findColOpt(['serial', 'soserial', 'seri', 'soseri']),
      hangSanXuat: findColOpt(['hangsanxuat', 'hangsx']),
      xuatXu: findColOpt(['xuatxu']),
      namSanXuat: findColOpt(['namsanxuat', 'namsx']),
      soLuongBanGiao: findColOpt(['bangiao', 'sobangiao', 'slbangiao']),
      soLuongThucTe: findColOpt(['thucte', 'kiemke', 'slthucte']),
      soLuongHong: findColOpt(['soluonghong', 'slhong', 'hong']),
      tanSuatSuDung: findColOpt(['tansuat']),
      nguoiPhuTrach: findColOpt(['nguoiphutrach', 'phutrach']),
      ghiChu: findColOpt(['ghichu']),
      nhomThietBi: findColOpt(['nhomthietbi', 'nhom']),
    };

    const existingRows = await this.prisma.thietBiPhongCntt.findMany({
      where: { ngayLuuTru: null },
    });
    const dangMuonById = new Map<string, number>();
    if (ghiDeTrungTen && existingRows.length > 0 && this.prisma.phieuMuonThietBiCntt) {
      const activeLoans = await this.prisma.phieuMuonThietBiCntt.findMany({
        where: {
          trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
          ngayLuuTru: null,
        },
        select: { thietBiId: true, soLuong: true },
      });
      for (const loan of activeLoans) {
        dangMuonById.set(
          loan.thietBiId,
          (dangMuonById.get(loan.thietBiId) ?? 0) + loan.soLuong,
        );
      }
    }
    const existingByName = new Map<string, ThietBiPhongCntt>();
    let maxThuTu = 0;
    for (const r of existingRows) {
      existingByName.set(r.tenThietBi.trim().toLowerCase(), r);
      if (r.thuTu > maxThuTu) maxThuTu = r.thuTu;
    }

    let tongDong = 0;
    let daTaoMoi = 0;
    let daCapNhat = 0;
    let boQua = 0;
    const loi: Array<{ soDong: number; tenThietBi: string; lyDo: string }> = [];

    const candidateRowCount = matrix.length - headerIdx - 1;
    if (candidateRowCount > 2010) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Mỗi lần nhập tối đa 2.000 dòng thiết bị Phòng CNTT.',
      });
    }

    const layO = (cells: string[], idx: number): string =>
      idx >= 0 ? (cells[idx] ?? '').trim() : '';

    for (let i = headerIdx + 1; i < matrix.length; i += 1) {
      const { soDong, cells } = matrix[i]!;
      const joined = cells.map((c) => c.trim()).join('');
      if (!joined) continue;

      const tenRaw = layO(cells, colIdx.tenThietBi);
      if (laDongChanTrangHoacTieuDePhu(tenRaw, cells.join(' '))) {
        continue;
      }

      tongDong += 1;
      if (tongDong > 2000) {
        throw new BadRequestException({
          maLoi: 'DU_LIEU_KHONG_HOP_LE',
          thongDiep: 'Mỗi lần nhập tối đa 2.000 dòng thiết bị Phòng CNTT.',
        });
      }

      const rowErrors: string[] = [];

      if (tenRaw === LOI_CONG_THUC_EXCEL_TOKEN) {
        rowErrors.push('Tên thiết bị chứa lỗi công thức Excel');
      } else if (tenRaw.length < 2) {
        rowErrors.push('Tên thiết bị tối thiểu 2 ký tự');
      } else if (tenRaw.length > 500) {
        rowErrors.push('Tên thiết bị vượt quá 500 ký tự');
      }

      const sttRes = phanTichSoNguyenNghiengNgat(layO(cells, colIdx.stt), 'STT', 1, 99_999);
      if (!sttRes.hopLe) rowErrors.push(sttRes.lyDo);

      const banGiaoRes = phanTichSoNguyenNghiengNgat(
        layO(cells, colIdx.soLuongBanGiao),
        'Số lượng bàn giao',
        0,
        100_000,
      );
      if (!banGiaoRes.hopLe) rowErrors.push(banGiaoRes.lyDo);

      const thucTeRes = phanTichSoNguyenNghiengNgat(
        layO(cells, colIdx.soLuongThucTe),
        'Số lượng thực tế',
        0,
        100_000,
      );
      if (!thucTeRes.hopLe) rowErrors.push(thucTeRes.lyDo);

      const hongRes = phanTichSoNguyenNghiengNgat(
        layO(cells, colIdx.soLuongHong),
        'Số lượng hỏng',
        0,
        100_000,
      );
      if (!hongRes.hopLe) rowErrors.push(hongRes.lyDo);

      const namSxRes = phanTichSoNguyenNghiengNgat(
        layO(cells, colIdx.namSanXuat),
        'Năm sản xuất',
        1990,
        2100,
      );
      if (!namSxRes.hopLe) rowErrors.push(namSxRes.lyDo);

      const tanSuatRes = phanTichTanSuatNghiengNgat(layO(cells, colIdx.tanSuatSuDung));
      if (!tanSuatRes.hopLe) rowErrors.push(tanSuatRes.lyDo);

      const nhomRes = phanTichNhomThietBiTuChuoi(layO(cells, colIdx.nhomThietBi));
      if (!nhomRes.hopLe) rowErrors.push(nhomRes.lyDo);

      const modelVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.model));
      const serialVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.serialNumber));
      const hangVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.hangSanXuat));
      const xuatXuVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.xuatXu));
      const phuTrachVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.nguoiPhuTrach));
      const ghiChuVal = chuanHoaChuoiTuyChon(layO(cells, colIdx.ghiChu));

      const optionalFieldBounds: Array<[string, string | null, number]> = [
        ['Chủng loại (Model)', modelVal, 160],
        ['Số Serial', serialVal, 120],
        ['Hãng sản xuất', hangVal, 120],
        ['Xuất xứ', xuatXuVal, 120],
        ['Người phụ trách', phuTrachVal, 160],
        ['Ghi chú', ghiChuVal, 1500],
      ];
      for (const [label, val, maxLen] of optionalFieldBounds) {
        if (val === LOI_CONG_THUC_EXCEL_TOKEN) {
          rowErrors.push(`${label} chứa lỗi công thức Excel`);
        } else if (val && val.length > maxLen) {
          rowErrors.push(`${label} vượt quá ${maxLen} ký tự`);
        }
      }

      const banGiaoFinal = banGiaoRes.hopLe ? (banGiaoRes.giaTri ?? 1) : 1;
      const thucTeFinal = thucTeRes.hopLe ? thucTeRes.giaTri : null;
      const hongFinal = hongRes.hopLe ? (hongRes.giaTri ?? 0) : 0;

      if (banGiaoRes.hopLe && thucTeRes.hopLe && hongRes.hopLe) {
        const tranSoLuong = Math.max(banGiaoFinal, thucTeFinal ?? banGiaoFinal);
        if (hongFinal > tranSoLuong) {
          rowErrors.push(
            `Số lượng hỏng (${hongFinal}) vượt quá tổng số lượng thiết bị (${tranSoLuong})`,
          );
        }
      }

      if (rowErrors.length > 0) {
        loi.push({
          soDong,
          tenThietBi: tenRaw === LOI_CONG_THUC_EXCEL_TOKEN || !tenRaw ? '(trống)' : tenRaw,
          lyDo: rowErrors.join('; '),
        });
        continue;
      }

      const key = tenRaw.toLowerCase();
      const existed = existingByName.get(key);
      // Giu nguyen nhomThietBi da phan loai khi nhap lai phieu bao cao khong co cot Nhom thiet bi
      const nhomFinal =
        (nhomRes.hopLe ? nhomRes.giaTri : null) ??
        existed?.nhomThietBi ??
        suydoanNhomThietBiTuTen(tenRaw);

      const payload = {
        tenThietBi: tenRaw,
        nhomThietBi: nhomFinal,
        model: modelVal,
        serialNumber: serialVal,
        hangSanXuat: hangVal,
        xuatXu: xuatXuVal,
        namSanXuat: namSxRes.hopLe ? namSxRes.giaTri : null,
        soLuongBanGiao: banGiaoFinal,
        soLuongThucTe: thucTeFinal,
        soLuongHong: hongFinal,
        tanSuatSuDung: tanSuatRes.hopLe ? tanSuatRes.giaTri : null,
        nguoiPhuTrach: phuTrachVal,
        ghiChu: ghiChuVal,
      };

      try {
        if (existed) {
          if (ghiDeTrungTen) {
            const dangMuon = dangMuonById.get(existed.id) ?? 0;
            const hienCoMoi = tinhSoLuongHienCo(payload);
            if (hienCoMoi < dangMuon) {
              loi.push({
                soDong,
                tenThietBi: tenRaw,
                lyDo: `Số lượng khả dụng (${hienCoMoi}) thấp hơn lượng đang cho mượn (${dangMuon})`,
              });
              continue;
            }
            const updated = await this.prisma.thietBiPhongCntt.update({
              where: { id: existed.id },
              data: payload,
            });
            existingByName.set(key, updated);
            daCapNhat += 1;
          } else {
            boQua += 1;
          }
        } else {
          const sttVal = sttRes.hopLe ? sttRes.giaTri : null;
          maxThuTu = Math.max(maxThuTu + 1, sttVal ?? 0);
          const created = await this.prisma.thietBiPhongCntt.create({
            data: {
              ...payload,
              thuTu: maxThuTu,
              nguoiTaoId: actor.id,
            },
          });
          existingByName.set(key, created);
          daTaoMoi += 1;
        }
      } catch {
        loi.push({
          soDong,
          tenThietBi: tenRaw,
          lyDo: 'Không thể lưu dòng dữ liệu này vào cơ sở dữ liệu.',
        });
      }
    }

    if (tongDong === 0) {
      throw new BadRequestException({
        maLoi: 'TEP_KHONG_CO_DU_LIEU',
        thongDiep: 'Tệp không có dòng thiết bị nào sau dòng tiêu đề.',
      });
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'NHAP_FILE_THIET_BI_CNTT',
      doiTuong: 'THIET_BI_PHONG_CNTT',
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuSau: {
        tenFile: originalName,
        ghiDeTrungTen,
        tongDong,
        daTaoMoi,
        daCapNhat,
        boQua,
        soLoi: loi.length,
      },
    });

    return {
      tongDong,
      daTaoMoi,
      daCapNhat,
      boQua,
      loi,
    };
  }

  // ============================================================================
  // CHO MUON & THU HOI THIET BI PHONG CNTT
  // ============================================================================

  async danhSachPhieuMuon(
    params: LocPhieuMuonThietBiCnttParams,
    now: Date = new Date(),
  ): Promise<DanhSachPhieuMuonThietBiCnttResponse> {
    const tuKhoa = chuanHoaChuoiQuery(params.timKiem, 'timKiem', 200) ?? '';
    const trangThaiFilter = chuanHoaChuoiQuery(params.trangThai, 'trangThai', 32) ?? '';
    const thietBiIdFilter = chuanHoaChuoiQuery(params.thietBiId, 'thietBiId', 64) ?? '';
    const khoaPhongIdFilter = chuanHoaChuoiQuery(params.khoaPhongId, 'khoaPhongId', 64) ?? '';
    const loaiHanFilter = chuanHoaChuoiQuery(params.loaiHan, 'loaiHan', 32) ?? '';
    const homNayIso = layNgayHomNayIsoVn(now);

    const allRows = await this.prisma.phieuMuonThietBiCntt.findMany({
      where: { ngayLuuTru: null },
      include: {
        thietBi: {
          select: {
            id: true,
            tenThietBi: true,
            nhomThietBi: true,
            model: true,
            serialNumber: true,
          },
        },
      },
      orderBy: [{ ngayTao: 'desc' }],
    });

    const mappedAll = allRows.map((row) => mapPhieuMuonToItem(row, homNayIso));

    const thongKe: ThongKeMuonThietBiCntt = {
      tongPhieu: mappedAll.length,
      soPhieuDangMuon: 0,
      tongSoLuongDangMuon: 0,
      soPhieuKhongGioiHan: 0,
      soPhieuCoHan: 0,
      soPhieuSapDenHan: 0,
      soPhieuQuaHan: 0,
      soPhieuDaTra: 0,
    };

    for (const item of mappedAll) {
      if (item.trangThai === TrangThaiMuonThietBiCntt.DA_TRA) {
        thongKe.soPhieuDaTra += 1;
      } else {
        thongKe.soPhieuDangMuon += 1;
        thongKe.tongSoLuongDangMuon += item.soLuong;
        if (item.denNgay === null) {
          thongKe.soPhieuKhongGioiHan += 1;
        } else {
          thongKe.soPhieuCoHan += 1;
        }
        if (item.mucThoiGian === MUC_THOI_GIAN_MUON.SAP_DEN_HAN) {
          thongKe.soPhieuSapDenHan += 1;
        } else if (item.mucThoiGian === MUC_THOI_GIAN_MUON.QUA_HAN) {
          thongKe.soPhieuQuaHan += 1;
        }
      }
    }

    const tuKhoaNorm = boDauTiengViet(tuKhoa);

    const filtered = mappedAll.filter((item) => {
      if (trangThaiFilter && item.trangThai !== trangThaiFilter) {
        return false;
      }
      if (thietBiIdFilter && item.thietBiId !== thietBiIdFilter) {
        return false;
      }
      if (khoaPhongIdFilter && item.khoaPhongId !== khoaPhongIdFilter) {
        return false;
      }
      if (loaiHanFilter === 'khong_gioi_han') {
        if (item.trangThai !== TrangThaiMuonThietBiCntt.DANG_MUON || item.denNgay !== null) {
          return false;
        }
      } else if (loaiHanFilter === 'co_han') {
        if (item.trangThai !== TrangThaiMuonThietBiCntt.DANG_MUON || item.denNgay === null) {
          return false;
        }
      } else if (loaiHanFilter === 'sap_den_han') {
        if (item.mucThoiGian !== MUC_THOI_GIAN_MUON.SAP_DEN_HAN) return false;
      } else if (loaiHanFilter === 'qua_han') {
        if (item.mucThoiGian !== MUC_THOI_GIAN_MUON.QUA_HAN) return false;
      } else if (loaiHanFilter === 'can_chu_y') {
        if (
          item.mucThoiGian !== MUC_THOI_GIAN_MUON.QUA_HAN &&
          item.mucThoiGian !== MUC_THOI_GIAN_MUON.SAP_DEN_HAN
        ) {
          return false;
        }
      }

      if (tuKhoaNorm) {
        const haystack = boDauTiengViet(
          [
            item.tenThietBi,
            item.model ?? '',
            item.serialNumber ?? '',
            item.donViMuon,
            item.nguoiMuon,
            item.soDienThoai ?? '',
            item.nguoiChoMuon ?? '',
            item.nguoiNhanTra ?? '',
            item.ghiChu ?? '',
            item.ghiChuTra ?? '',
          ].join(' '),
        );
        if (!haystack.includes(tuKhoaNorm)) {
          return false;
        }
      }

      return true;
    });

    filtered.sort((a, b) => {
      const rankDiff = THU_TU_UU_TIEN_MUC_HAN[a.mucThoiGian] - THU_TU_UU_TIEN_MUC_HAN[b.mucThoiGian];
      if (rankDiff !== 0) return rankDiff;

      if (a.trangThai === TrangThaiMuonThietBiCntt.DA_TRA) {
        const traA = a.ngayTraThucTe ?? '';
        const traB = b.ngayTraThucTe ?? '';
        if (traA !== traB) return traB.localeCompare(traA);
        return b.ngayCapNhat.localeCompare(a.ngayCapNhat);
      }

      if (a.denNgay && b.denNgay && a.denNgay !== b.denNgay) {
        return a.denNgay.localeCompare(b.denNgay);
      }
      if (a.tuNgay !== b.tuNgay) {
        return b.tuNgay.localeCompare(a.tuNgay);
      }
      return b.ngayTao.localeCompare(a.ngayTao);
    });

    return {
      danhSach: filtered,
      thongKe,
    };
  }

  async taoPhieuMuon(
    input: z.infer<typeof taoPhieuMuonThietBiCnttSchema>,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
    now: Date = new Date(),
  ): Promise<PhieuMuonThietBiCnttItem> {
    const homNayIso = layNgayHomNayIsoVn(now);

    const created = await this.prisma.$transaction(async (tx) => {
      const thietBi = await tx.thietBiPhongCntt.findFirst({
        where: { id: input.thietBiId, ngayLuuTru: null },
      });
      if (!thietBi) {
        throw new NotFoundException('Không tìm thấy thiết bị Phòng CNTT cần cho mượn.');
      }

      let donViMuon = input.donViMuon.trim();
      let khoaPhongId: string | null = input.khoaPhongId ?? null;
      if (khoaPhongId) {
        const kp = await tx.khoaPhong.findFirst({
          where: { id: khoaPhongId, ngayLuuTru: null },
          select: { id: true, tenKhoaPhong: true },
        });
        if (!kp) {
          khoaPhongId = null;
        } else if (!donViMuon) {
          donViMuon = kp.tenKhoaPhong;
        }
      }

      const aggMuon = await tx.phieuMuonThietBiCntt.aggregate({
        where: {
          thietBiId: thietBi.id,
          trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
          ngayLuuTru: null,
        },
        _sum: { soLuong: true },
      });
      const soLuongDangMuon = aggMuon._sum.soLuong ?? 0;
      const soLuongHienCo = tinhSoLuongHienCo(thietBi);
      const soLuongKhaDung = Math.max(0, soLuongHienCo - soLuongDangMuon);

      if (input.soLuong > soLuongKhaDung) {
        throw new BadRequestException({
          maLoi: 'KHONG_DU_SO_LUONG_CHO_MUON',
          thongDiep:
            soLuongKhaDung <= 0
              ? `Thiết bị "${thietBi.tenThietBi.split('\n')[0]}" hiện không còn số lượng khả dụng để cho mượn.`
              : `Số lượng cho mượn (${input.soLuong}) vượt quá số lượng còn khả dụng (${soLuongKhaDung}).`,
        });
      }

      return tx.phieuMuonThietBiCntt.create({
        data: {
          thietBiId: thietBi.id,
          soLuong: input.soLuong,
          khoaPhongId,
          donViMuon,
          nguoiMuon: input.nguoiMuon.trim(),
          soDienThoai: chuanHoaChuoiTuyChon(input.soDienThoai),
          tuNgay: isoSangDateUtc(input.tuNgay),
          denNgay: input.denNgay ? isoSangDateUtc(input.denNgay) : null,
          trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
          nguoiChoMuon: actor.hoTen,
          ghiChu: chuanHoaChuoiTuyChon(input.ghiChu),
          nguoiTaoId: actor.id,
          nguoiCapNhatId: actor.id,
        },
        include: {
          thietBi: {
            select: {
              id: true,
              tenThietBi: true,
              nhomThietBi: true,
              model: true,
              serialNumber: true,
            },
          },
        },
      });
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CHO_MUON_THIET_BI_CNTT',
      doiTuong: 'PHIEU_MUON_THIET_BI_CNTT',
      doiTuongId: created.id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuSau: {
        thietBiId: created.thietBiId,
        tenThietBi: created.thietBi.tenThietBi,
        soLuong: created.soLuong,
        donViMuon: created.donViMuon,
        nguoiMuon: created.nguoiMuon,
        tuNgay: input.tuNgay,
        denNgay: input.denNgay ?? null,
      },
    });

    return mapPhieuMuonToItem(created, homNayIso);
  }

  async capNhatPhieuMuon(
    id: string,
    input: z.infer<typeof capNhatPhieuMuonThietBiCnttSchema>,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
    now: Date = new Date(),
  ): Promise<PhieuMuonThietBiCnttItem> {
    const homNayIso = layNgayHomNayIsoVn(now);

    const { before, updated } = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.phieuMuonThietBiCntt.findFirst({
        where: { id, ngayLuuTru: null },
        include: { thietBi: true },
      });
      if (!existing) {
        throw new NotFoundException('Không tìm thấy phiếu cho mượn thiết bị.');
      }
      if (existing.trangThai !== TrangThaiMuonThietBiCntt.DANG_MUON) {
        throw new BadRequestException({
          maLoi: 'PHIEU_DA_TRA',
          thongDiep: 'Phiếu đã xác nhận trả thiết bị, không thể chỉnh sửa.',
        });
      }

      const nextTuNgayIso = input.tuNgay ?? dateSangIso(existing.tuNgay) ?? homNayIso;
      const nextDenNgayIso =
        input.denNgay !== undefined ? input.denNgay : dateSangIso(existing.denNgay);

      if (nextDenNgayIso && nextDenNgayIso < nextTuNgayIso) {
        throw new BadRequestException({
          maLoi: 'DU_LIEU_KHONG_HOP_LE',
          thongDiep: 'Ngày hẹn trả không được nhỏ hơn ngày bắt đầu mượn.',
        });
      }

      const nextSoLuong = input.soLuong ?? existing.soLuong;
      if (nextSoLuong > existing.soLuong) {
        const aggMuon = await tx.phieuMuonThietBiCntt.aggregate({
          where: {
            thietBiId: existing.thietBiId,
            trangThai: TrangThaiMuonThietBiCntt.DANG_MUON,
            ngayLuuTru: null,
            id: { not: existing.id },
          },
          _sum: { soLuong: true },
        });
        const dangMuonKhac = aggMuon._sum.soLuong ?? 0;
        const khaDungToiDa = Math.max(0, tinhSoLuongHienCo(existing.thietBi) - dangMuonKhac);
        if (nextSoLuong > khaDungToiDa) {
          throw new BadRequestException({
            maLoi: 'KHONG_DU_SO_LUONG_CHO_MUON',
            thongDiep: `Số lượng cho mượn (${nextSoLuong}) vượt quá số lượng tối đa có thể mượn (${khaDungToiDa}).`,
          });
        }
      }

      let nextKhoaPhongId =
        input.khoaPhongId !== undefined ? input.khoaPhongId : existing.khoaPhongId;
      if (nextKhoaPhongId) {
        const kp = await tx.khoaPhong.findFirst({
          where: { id: nextKhoaPhongId, ngayLuuTru: null },
          select: { id: true },
        });
        if (!kp) nextKhoaPhongId = null;
      }

      const saved = await tx.phieuMuonThietBiCntt.update({
        where: { id },
        data: {
          ...(input.soLuong !== undefined ? { soLuong: input.soLuong } : {}),
          ...(input.khoaPhongId !== undefined ? { khoaPhongId: nextKhoaPhongId } : {}),
          ...(input.donViMuon !== undefined ? { donViMuon: input.donViMuon.trim() } : {}),
          ...(input.nguoiMuon !== undefined ? { nguoiMuon: input.nguoiMuon.trim() } : {}),
          ...(input.soDienThoai !== undefined
            ? { soDienThoai: chuanHoaChuoiTuyChon(input.soDienThoai) }
            : {}),
          ...(input.tuNgay !== undefined ? { tuNgay: isoSangDateUtc(input.tuNgay) } : {}),
          ...(input.denNgay !== undefined
            ? { denNgay: input.denNgay ? isoSangDateUtc(input.denNgay) : null }
            : {}),
          ...(input.ghiChu !== undefined ? { ghiChu: chuanHoaChuoiTuyChon(input.ghiChu) } : {}),
          nguoiCapNhatId: actor.id,
        },
        include: {
          thietBi: {
            select: {
              id: true,
              tenThietBi: true,
              nhomThietBi: true,
              model: true,
              serialNumber: true,
            },
          },
        },
      });

      return { before: existing, updated: saved };
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'CAP_NHAT_MUON_THIET_BI_CNTT',
      doiTuong: 'PHIEU_MUON_THIET_BI_CNTT',
      doiTuongId: id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuTruoc: {
        soLuong: before.soLuong,
        donViMuon: before.donViMuon,
        nguoiMuon: before.nguoiMuon,
        tuNgay: dateSangIso(before.tuNgay),
        denNgay: dateSangIso(before.denNgay),
        ghiChu: before.ghiChu,
      },
      duLieuSau: {
        soLuong: updated.soLuong,
        donViMuon: updated.donViMuon,
        nguoiMuon: updated.nguoiMuon,
        tuNgay: dateSangIso(updated.tuNgay),
        denNgay: dateSangIso(updated.denNgay),
        ghiChu: updated.ghiChu,
      },
    });

    return mapPhieuMuonToItem(updated, homNayIso);
  }

  async traThietBi(
    id: string,
    input: z.infer<typeof traThietBiCnttSchema>,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
    now: Date = new Date(),
  ): Promise<KetQuaTraThietBiCntt> {
    const homNayIso = layNgayHomNayIsoVn(now);

    const { phieuDaTraRow, phieuConLaiRow, tongTruocTra, soLuongTra } =
      await this.prisma.$transaction(async (tx) => {
        const existing = await tx.phieuMuonThietBiCntt.findFirst({
          where: { id, ngayLuuTru: null },
          include: {
            thietBi: {
              select: {
                id: true,
                tenThietBi: true,
                nhomThietBi: true,
                model: true,
                serialNumber: true,
              },
            },
          },
        });
        if (!existing) {
          throw new NotFoundException('Không tìm thấy phiếu cho mượn thiết bị.');
        }
        if (existing.trangThai !== TrangThaiMuonThietBiCntt.DANG_MUON) {
          throw new BadRequestException({
            maLoi: 'PHIEU_DA_TRA',
            thongDiep: 'Phiếu này đã được xác nhận trả trước đó.',
          });
        }

        const tuNgayIso = dateSangIso(existing.tuNgay) ?? homNayIso;
        if (input.ngayTraThucTe < tuNgayIso) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: 'Ngày trả thực tế không được nhỏ hơn ngày bắt đầu mượn.',
          });
        }

        const slTra = input.soLuongTra ?? existing.soLuong;
        if (slTra < 1 || slTra > existing.soLuong) {
          throw new BadRequestException({
            maLoi: 'DU_LIEU_KHONG_HOP_LE',
            thongDiep: `Số lượng trả (${slTra}) phải nằm trong khoảng từ 1 đến ${existing.soLuong}.`,
          });
        }

        const tinhTrangTra = input.tinhTrangLucTra as TinhTrangTraThietBi;
        const ghiChuTra = chuanHoaChuoiTuyChon(input.ghiChuTra);

        if (slTra === existing.soLuong) {
          const updated = await tx.phieuMuonThietBiCntt.update({
            where: { id },
            data: {
              trangThai: TrangThaiMuonThietBiCntt.DA_TRA,
              ngayTraThucTe: isoSangDateUtc(input.ngayTraThucTe),
              tinhTrangLucTra: tinhTrangTra,
              nguoiNhanTra: actor.hoTen,
              ghiChuTra,
              nguoiCapNhatId: actor.id,
            },
            include: {
              thietBi: {
                select: {
                  id: true,
                  tenThietBi: true,
                  nhomThietBi: true,
                  model: true,
                  serialNumber: true,
                },
              },
            },
          });

          return {
            phieuDaTraRow: updated,
            phieuConLaiRow: null,
            tongTruocTra: existing.soLuong,
            soLuongTra: slTra,
          };
        }

        // Trả một phần: giảm số lượng trên phiếu đang mượn và tách bản ghi đã trả để lưu lịch sử minh bạch
        const remaining = await tx.phieuMuonThietBiCntt.update({
          where: { id },
          data: {
            soLuong: existing.soLuong - slTra,
            nguoiCapNhatId: actor.id,
          },
          include: {
            thietBi: {
              select: {
                id: true,
                tenThietBi: true,
                nhomThietBi: true,
                model: true,
                serialNumber: true,
              },
            },
          },
        });

        const returnedRecord = await tx.phieuMuonThietBiCntt.create({
          data: {
            thietBiId: existing.thietBiId,
            soLuong: slTra,
            khoaPhongId: existing.khoaPhongId,
            donViMuon: existing.donViMuon,
            nguoiMuon: existing.nguoiMuon,
            soDienThoai: existing.soDienThoai,
            tuNgay: existing.tuNgay,
            denNgay: existing.denNgay,
            ngayTraThucTe: isoSangDateUtc(input.ngayTraThucTe),
            trangThai: TrangThaiMuonThietBiCntt.DA_TRA,
            tinhTrangLucTra: tinhTrangTra,
            nguoiChoMuon: existing.nguoiChoMuon,
            nguoiNhanTra: actor.hoTen,
            ghiChu: existing.ghiChu,
            ghiChuTra,
            nguoiTaoId: actor.id,
            nguoiCapNhatId: actor.id,
          },
          include: {
            thietBi: {
              select: {
                id: true,
                tenThietBi: true,
                nhomThietBi: true,
                model: true,
                serialNumber: true,
              },
            },
          },
        });

        return {
          phieuDaTraRow: returnedRecord,
          phieuConLaiRow: remaining,
          tongTruocTra: existing.soLuong,
          soLuongTra: slTra,
        };
      });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'TRA_THIET_BI_CNTT',
      doiTuong: 'PHIEU_MUON_THIET_BI_CNTT',
      doiTuongId: phieuDaTraRow.id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuTruoc: {
        phieuGocId: id,
        soLuongDangMuon: tongTruocTra,
        donViMuon: phieuDaTraRow.donViMuon,
        nguoiMuon: phieuDaTraRow.nguoiMuon,
      },
      duLieuSau: {
        tenThietBi: phieuDaTraRow.thietBi.tenThietBi,
        soLuongTra,
        soLuongConLai: phieuConLaiRow?.soLuong ?? 0,
        ngayTraThucTe: input.ngayTraThucTe,
        tinhTrangLucTra: input.tinhTrangLucTra,
        ghiChuTra: phieuDaTraRow.ghiChuTra,
      },
    });

    return {
      phieuDaTra: mapPhieuMuonToItem(phieuDaTraRow, homNayIso),
      phieuConLai: phieuConLaiRow ? mapPhieuMuonToItem(phieuConLaiRow, homNayIso) : null,
    };
  }

  async xoaPhieuMuon(
    id: string,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<{ thanhCong: true; id: string }> {
    const existing = await this.prisma.phieuMuonThietBiCntt.findFirst({
      where: { id, ngayLuuTru: null },
      include: {
        thietBi: { select: { tenThietBi: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy phiếu cho mượn thiết bị.');
    }

    await this.prisma.phieuMuonThietBiCntt.update({
      where: { id },
      data: {
        ngayLuuTru: new Date(),
        nguoiCapNhatId: actor.id,
      },
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XOA_PHIEU_MUON_THIET_BI_CNTT',
      doiTuong: 'PHIEU_MUON_THIET_BI_CNTT',
      doiTuongId: id,
      requestId: ctx.requestId,
      diaChiIp: ctx.ip,
      duLieuTruoc: {
        tenThietBi: existing.thietBi.tenThietBi,
        soLuong: existing.soLuong,
        donViMuon: existing.donViMuon,
        nguoiMuon: existing.nguoiMuon,
        trangThai: existing.trangThai,
      },
    });

    return { thanhCong: true, id };
  }
}
