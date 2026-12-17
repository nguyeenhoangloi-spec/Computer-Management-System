import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { NhomThietBiCntt, TanSuatSuDung, type ThietBiPhongCntt } from '@prisma/client';
import {
  NHAN_TAN_SUAT_SU_DUNG,
  NHOM_THIET_BI_CNTT,
  type DanhSachThietBiCnttResponse,
  type KetQuaNhapThietBiCntt,
  type ThietBiPhongCnttItem,
  type ThongKeThietBiCntt,
} from '@qltsbv/types';
import {
  capNhatThietBiCnttSchema,
  chongExcelFormulaInjection,
  taoThietBiCnttSchema,
} from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import type { z } from 'zod';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../common/prisma/prisma.service';

export interface LocThietBiCnttParams {
  timKiem?: string;
  nhomThietBi?: string;
  tanSuatSuDung?: string;
  tinhTrang?: string;
}

export interface RequestContextMeta {
  ip: string | null;
  requestId: string | null;
}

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

function mapRowToItem(row: ThietBiPhongCntt): ThietBiPhongCnttItem {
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
    tanSuatSuDung: row.tanSuatSuDung,
    nguoiPhuTrach: row.nguoiPhuTrach,
    ghiChu: row.ghiChu,
    ngayTao: row.ngayTao.toISOString(),
    ngayCapNhat: row.ngayCapNhat.toISOString(),
  };
}

function coChenhLechSoLuong(row: Pick<ThietBiPhongCntt, 'soLuongBanGiao' | 'soLuongThucTe'>): boolean {
  return row.soLuongThucTe === null || row.soLuongThucTe !== row.soLuongBanGiao;
}

function suydoanNhomThietBi(tenThietBi: string, nhomRaw?: string): NhomThietBiCntt {
  const raw = boDauTiengViet((nhomRaw ?? '').trim());
  if (raw === 'ha_tang_cntt' || raw.includes('ha tang')) return NhomThietBiCntt.HA_TANG_CNTT;
  if (raw === 'may_in_ngoai_vi' || raw.includes('ngoai vi') || raw.includes('may in')) {
    return NhomThietBiCntt.MAY_IN_NGOAI_VI;
  }
  if (raw === 'dung_cu_ky_thuat' || raw.includes('dung cu')) {
    return NhomThietBiCntt.DUNG_CU_KY_THUAT;
  }
  if (raw === 'noi_that_van_phong' || raw.includes('noi that')) {
    return NhomThietBiCntt.NOI_THAT_VAN_PHONG;
  }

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

function phanTichTanSuat(raw: string): TanSuatSuDung | null {
  const norm = boDauTiengViet(raw.trim());
  if (!norm) return null;
  if (norm === 'thuong_xuyen' || norm.includes('thuong xuyen')) {
    return TanSuatSuDung.THUONG_XUYEN;
  }
  if (
    norm === 'it_su_dung' ||
    norm.includes('it sd') ||
    norm.includes('it su dung') ||
    norm.includes('<5')
  ) {
    return TanSuatSuDung.IT_SU_DUNG;
  }
  if (norm === 'khong_su_dung' || norm.includes('khong su dung') || norm.includes('ngung')) {
    return TanSuatSuDung.KHONG_SU_DUNG;
  }
  return null;
}

function phanTichSoNguyenTuyChon(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned.replace(/,/g, '.'));
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed);
}

function parseCsvRfc4180(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i]!;
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          currentCell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (ch === '\r') {
      if (next === '\n') i += 1;
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else if (ch === '\n') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }
  return rows;
}

function docGiaTriOExcel(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'object') {
    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text ?? '').join('');
    }
    if ('result' in value && value.result !== undefined && value.result !== null) {
      return String(value.result);
    }
    if ('text' in value && typeof value.text === 'string') {
      return value.text;
    }
  }
  return String(value);
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const safe =
    typeof value === 'number' ? String(value) : chongExcelFormulaInjection(String(value));
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function laDongChanTrangHoacTieuDePhu(tenThietBi: string, allCellsJoined: string): boolean {
  const normTen = boDauTiengViet(tenThietBi);
  const normAll = boDauTiengViet(allCellsJoined);
  if (
    normTen.startsWith('truong/') ||
    normTen.startsWith('nguoi lap') ||
    normTen.startsWith('can tho, ngay') ||
    normTen === 'ten thiet bi y te' ||
    normTen === 'ten thiet bi'
  ) {
    return true;
  }
  if (
    !tenThietBi.trim() &&
    (normAll.includes('can tho, ngay') ||
      normAll.includes('nguoi lap') ||
      normAll.includes('truong/ pho'))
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

  async danhSach(params: LocThietBiCnttParams): Promise<DanhSachThietBiCnttResponse> {
    const allRows = await this.prisma.thietBiPhongCntt.findMany({
      where: { ngayLuuTru: null },
      orderBy: [{ thuTu: 'asc' }, { ngayTao: 'asc' }],
    });

    const thongKe = this.tinhThongKe(allRows);

    const tuKhoa = params.timKiem?.trim() ?? '';
    const tuKhoaNorm = boDauTiengViet(tuKhoa);
    const nhomFilter = params.nhomThietBi?.trim() ?? '';
    const tanSuatFilter = params.tanSuatSuDung?.trim() ?? '';
    const tinhTrangFilter = params.tinhTrang?.trim() ?? '';

    const filtered = allRows.filter((row) => {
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
      danhSach: filtered.map(mapRowToItem),
      thongKe,
    };
  }

  private tinhThongKe(rows: ThietBiPhongCntt[]): ThongKeThietBiCntt {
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

    return mapRowToItem(updated);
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
          row.soLuongHong,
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
    rows: ThietBiPhongCntt[],
    thangStr: string,
    nam: number,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLTSBV - Phòng Công nghệ thông tin';
    wb.created = new Date();

    const ws = wb.addWorksheet(`Phieu_T${thangStr}_${nam}`, {
      pageSetup: {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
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
      top: { style: 'thin', color: { argb: 'FF94A3B8' } },
      left: { style: 'thin', color: { argb: 'FF94A3B8' } },
      bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
      right: { style: 'thin', color: { argb: 'FF94A3B8' } },
    };

    ws.columns = [
      { key: 'stt', width: 6 },
      { key: 'tenThietBi', width: 38 },
      { key: 'model', width: 18 },
      { key: 'serialNumber', width: 15 },
      { key: 'hangSanXuat', width: 14 },
      { key: 'xuatXu', width: 13 },
      { key: 'namSanXuat', width: 10 },
      { key: 'soLuongBanGiao', width: 12 },
      { key: 'soLuongThucTe', width: 12 },
      { key: 'soLuongHong', width: 11 },
      { key: 'tanSuatSuDung', width: 17 },
      { key: 'nguoiPhuTrach', width: 22 },
      { key: 'ghiChu', width: 28 },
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

    // Row 7: 2-tier group header matching hospital template
    ws.mergeCells('A7:H7');
    const g1 = ws.getCell('A7');
    g1.value = 'Phòng QTTB - VTYT nhập';
    g1.font = { name: fontName, size: 11, bold: true };
    g1.alignment = { vertical: 'middle', horizontal: 'center' };
    g1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE7F4EE' } };

    ws.mergeCells('I7:M7');
    const g2 = ws.getCell('I7');
    g2.value = 'Đơn vị sử dụng nhập';
    g2.font = { name: fontName, size: 11, bold: true };
    g2.alignment = { vertical: 'middle', horizontal: 'center' };
    g2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF1FB' } };

    for (let col = 1; col <= 13; col += 1) {
      ws.getRow(7).getCell(col).border = thinBorder;
    }
    ws.getRow(7).height = 24;

    // Row 8: Column headers
    const headerRow = ws.getRow(8);
    TIEU_DE_COT_PHIEU.forEach((title, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = title;
      cell.font = { name: fontName, size: 11, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx < 8 ? 'FFF3FAF6' : 'FFF3F7FD' },
      };
      cell.border = thinBorder;
    });
    headerRow.height = 32;

    // Data rows starting at row 9
    rows.forEach((row, index) => {
      const excelRow = ws.getRow(9 + index);
      const tanSuatNhan = row.tanSuatSuDung ? NHAN_TAN_SUAT_SU_DUNG[row.tanSuatSuDung] : '';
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
        row.soLuongHong,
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

        // Highlight damaged count or quantity discrepancy subtly
        if (colIdx === 9 && row.soLuongHong > 0) {
          cell.font = { name: fontName, size: 11, bold: true, color: { argb: 'FFB91C1C' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
        }
        if (colIdx === 8 && coChenhLechSoLuong(row)) {
          cell.font = { name: fontName, size: 11, bold: true, color: { argb: 'FFB45309' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
        }
      });

      const lineCount = Math.max(
        row.tenThietBi.split('\n').length,
        Math.ceil(row.tenThietBi.length / 42),
        row.ghiChu ? Math.ceil(row.ghiChu.length / 32) : 1,
      );
      excelRow.height = Math.max(22, lineCount * 16 + 6);
    });

    // Footer & signatures
    const dateRowIdx = 9 + rows.length + 1;
    ws.mergeCells(`K${dateRowIdx}:M${dateRowIdx}`);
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

    ws.mergeCells(`K${signRowIdx}:M${signRowIdx}`);
    const creatorSign = ws.getCell(`K${signRowIdx}`);
    creatorSign.value = 'Người lập';
    creatorSign.font = { name: fontName, size: 11, bold: true };
    creatorSign.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(signRowIdx).height = 22;

    const arrayBuffer = await wb.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }

  async nhapFile(
    buffer: Buffer,
    originalName: string,
    ghiDeTrungTen: boolean,
    actor: NguoiDungXacThuc,
    ctx: RequestContextMeta,
  ): Promise<KetQuaNhapThietBiCntt> {
    const lowerName = originalName.toLowerCase();
    let matrix: string[][];

    if (lowerName.endsWith('.csv')) {
      matrix = parseCsvRfc4180(buffer.toString('utf-8'));
    } else if (lowerName.endsWith('.xlsx')) {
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
      const ws = wb.worksheets[0];
      if (!ws) {
        throw new BadRequestException('Tệp Excel không có sheet dữ liệu.');
      }
      matrix = [];
      ws.eachRow({ includeEmpty: false }, (row) => {
        const vals: string[] = [];
        for (let c = 1; c <= Math.max(row.cellCount, 14); c += 1) {
          vals.push(docGiaTriOExcel(row.getCell(c).value));
        }
        matrix.push(vals);
      });
    } else {
      throw new BadRequestException('Chỉ chấp nhận tệp định dạng .xlsx hoặc .csv.');
    }

    // Find header row
    let headerIdx = -1;
    for (let i = 0; i < Math.min(matrix.length, 20); i += 1) {
      const rowNorm = matrix[i]!.map((c) => boDauTiengViet(c.trim()));
      if (rowNorm.some((c) => c.includes('ten thiet bi') || c === 'tenthietbi')) {
        headerIdx = i;
        break;
      }
    }

    if (headerIdx < 0) {
      throw new BadRequestException(
        'Không tìm thấy dòng tiêu đề chứa cột "Tên thiết bị y tế" trong tệp tải lên.',
      );
    }

    const headerCells = matrix[headerIdx]!.map((c) => boDauTiengViet(c.trim()));
    const findCol = (matchers: string[], fallback: number): number => {
      const idx = headerCells.findIndex((h) => matchers.some((m) => h.includes(m)));
      return idx >= 0 ? idx : fallback;
    };

    const colIdx = {
      stt: findCol(['stt'], 0),
      tenThietBi: findCol(['ten thiet bi', 'tenthietbi'], 1),
      model: findCol(['chung loai', 'model'], 2),
      serialNumber: findCol(['serial'], 3),
      hangSanXuat: findCol(['hang san xuat', 'hang sx'], 4),
      xuatXu: findCol(['xuat xu'], 5),
      namSanXuat: findCol(['nam san xuat', 'nam sx'], 6),
      soLuongBanGiao: findCol(['ban giao'], 7),
      soLuongThucTe: findCol(['thuc te'], 8),
      soLuongHong: findCol(['hong'], 9),
      tanSuatSuDung: findCol(['tan suat'], 10),
      nguoiPhuTrach: findCol(['nguoi phu trach', 'phu trach'], 11),
      ghiChu: findCol(['ghi chu'], 12),
      nhomThietBi: headerCells.findIndex((h) => h.includes('nhom')),
    };

    const existingRows = await this.prisma.thietBiPhongCntt.findMany({
      where: { ngayLuuTru: null },
    });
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

    if (matrix.length - headerIdx - 1 > 2000) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Mỗi lần nhập tối đa 2.000 dòng thiết bị Phòng CNTT.',
      });
    }

    for (let i = headerIdx + 1; i < matrix.length; i += 1) {
      const cells = matrix[i] ?? [];
      const joined = cells.map((c) => c.trim()).join('');
      if (!joined) continue;

      const tenRaw = (cells[colIdx.tenThietBi] ?? '').trim();
      if (laDongChanTrangHoacTieuDePhu(tenRaw, cells.join(' '))) {
        continue;
      }

      tongDong += 1;
      const soDong = i + 1;

      if (tenRaw.length < 2) {
        loi.push({
          soDong,
          tenThietBi: tenRaw || '(trống)',
          lyDo: 'Tên thiết bị tối thiểu 2 ký tự.',
        });
        continue;
      }

      const sttParsed = phanTichSoNguyenTuyChon(cells[colIdx.stt] ?? '');
      const banGiaoParsed = phanTichSoNguyenTuyChon(cells[colIdx.soLuongBanGiao] ?? '') ?? 1;
      const thucTeRaw = (cells[colIdx.soLuongThucTe] ?? '').trim();
      const thucTeParsed = thucTeRaw ? phanTichSoNguyenTuyChon(thucTeRaw) : null;
      const hongParsed = phanTichSoNguyenTuyChon(cells[colIdx.soLuongHong] ?? '') ?? 0;
      const namSxParsed = phanTichSoNguyenTuyChon(cells[colIdx.namSanXuat] ?? '');
      const namSanXuat =
        namSxParsed !== null && namSxParsed >= 1990 && namSxParsed <= 2100 ? namSxParsed : null;

      const payload = {
        tenThietBi: tenRaw,
        nhomThietBi: suydoanNhomThietBi(
          tenRaw,
          colIdx.nhomThietBi >= 0 ? cells[colIdx.nhomThietBi] : undefined,
        ),
        model: chuanHoaChuoiTuyChon(cells[colIdx.model]),
        serialNumber: chuanHoaChuoiTuyChon(cells[colIdx.serialNumber]),
        hangSanXuat: chuanHoaChuoiTuyChon(cells[colIdx.hangSanXuat]),
        xuatXu: chuanHoaChuoiTuyChon(cells[colIdx.xuatXu]),
        namSanXuat,
        soLuongBanGiao: banGiaoParsed,
        soLuongThucTe: thucTeParsed,
        soLuongHong: hongParsed,
        tanSuatSuDung: phanTichTanSuat(cells[colIdx.tanSuatSuDung] ?? ''),
        nguoiPhuTrach: chuanHoaChuoiTuyChon(cells[colIdx.nguoiPhuTrach]),
        ghiChu: chuanHoaChuoiTuyChon(cells[colIdx.ghiChu]),
      };

      const key = tenRaw.toLowerCase();
      const existed = existingByName.get(key);
      try {
        if (existed) {
          if (ghiDeTrungTen) {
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
          maxThuTu = Math.max(maxThuTu + 1, sttParsed ?? 0);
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
}
