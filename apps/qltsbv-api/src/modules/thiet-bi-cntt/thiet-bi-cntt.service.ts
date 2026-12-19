import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { NhomThietBiCntt, TanSuatSuDung, type ThietBiPhongCntt } from '@prisma/client';
import {
  NHAN_NHOM_THIET_BI_CNTT,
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
  const normTen = boDauTiengViet(tenThietBi.trim());
  const normAll = boDauTiengViet(allCellsJoined);
  if (
    normTen.startsWith('truong/') ||
    normTen.startsWith('nguoi lap') ||
    normTen.startsWith('can tho, ngay') ||
    normTen.startsWith('tong cong') ||
    normTen === 'tong' ||
    normTen === 'ten thiet bi y te' ||
    normTen === 'ten thiet bi'
  ) {
    return true;
  }
  if (
    !tenThietBi.trim() &&
    (normAll.includes('can tho, ngay') ||
      normAll.includes('nguoi lap') ||
      normAll.includes('truong/ pho') ||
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

  async danhSach(params: LocThietBiCnttParams): Promise<DanhSachThietBiCnttResponse> {
    const tuKhoa = chuanHoaChuoiQuery(params.timKiem, 'timKiem', 200) ?? '';
    const nhomFilter = chuanHoaChuoiQuery(params.nhomThietBi, 'nhomThietBi', 64) ?? '';
    const tanSuatFilter = chuanHoaChuoiQuery(params.tanSuatSuDung, 'tanSuatSuDung', 64) ?? '';
    const tinhTrangFilter = chuanHoaChuoiQuery(params.tinhTrang, 'tinhTrang', 64) ?? '';

    const allRows = await this.prisma.thietBiPhongCntt.findMany({
      where: { ngayLuuTru: null },
      orderBy: [{ thuTu: 'asc' }, { ngayTao: 'asc' }],
    });

    const thongKe = this.tinhThongKe(allRows);
    const tuKhoaNorm = boDauTiengViet(tuKhoa);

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
      const tongBanGiao = rows.reduce((s, r) => s + r.soLuongBanGiao, 0);
      const tongThucTe = rows.reduce((s, r) => s + (r.soLuongThucTe ?? 0), 0);
      const tongHong = rows.reduce((s, r) => s + r.soLuongHong, 0);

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

      lines.push(
        `,${escapeCsvCell('Tổng cộng')},,,,,,${tongBanGiao},${tongThucTe},${tongHong},,,`,
      );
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
      views: [{ state: 'frozen', ySplit: 8 }],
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

    // Dong Tong cong chuan phieu kiem ke
    const totalRowIdx = 9 + rows.length;
    const totalRow = ws.getRow(totalRowIdx);
    const tongBanGiao = rows.reduce((s, r) => s + r.soLuongBanGiao, 0);
    const tongThucTe = rows.reduce((s, r) => s + (r.soLuongThucTe ?? 0), 0);
    const tongHong = rows.reduce((s, r) => s + r.soLuongHong, 0);
    totalRow.getCell(2).value = 'Tổng cộng';
    totalRow.getCell(8).value = tongBanGiao;
    totalRow.getCell(9).value = tongThucTe;
    totalRow.getCell(10).value = tongHong;
    for (let col = 1; col <= 13; col += 1) {
      const c = totalRow.getCell(col);
      c.font = { name: fontName, size: 11, bold: true };
      c.border = thinBorder;
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      c.alignment = {
        vertical: 'middle',
        horizontal: col >= 8 && col <= 10 ? 'center' : 'left',
      };
    }
    totalRow.height = 24;

    // Footer & signatures
    const dateRowIdx = totalRowIdx + 2;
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

  async taoFileMauNhap(): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLTSBV - Phòng Công nghệ thông tin';
    wb.created = new Date();

    const ws = wb.addWorksheet('ThietBiCNTT', {
      views: [{ state: 'frozen', ySplit: 1 }],
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
    });

    const fontName = 'Times New Roman';
    const thinBorder: Partial<ExcelJS.Borders> = {
      top: { style: 'thin', color: { argb: 'FF94A3B8' } },
      left: { style: 'thin', color: { argb: 'FF94A3B8' } },
      bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
      right: { style: 'thin', color: { argb: 'FF94A3B8' } },
    };

    const headers = [...TIEU_DE_COT_PHIEU, 'Nhóm thiết bị'];
    const widths = [7, 38, 18, 16, 15, 13, 12, 14, 14, 12, 18, 22, 28, 22];
    ws.columns = widths.map((w, idx) => ({ header: headers[idx]!, width: w }));

    const hRow = ws.getRow(1);
    hRow.height = 28;
    headers.forEach((_, idx) => {
      const cell = hRow.getCell(idx + 1);
      cell.font = { name: fontName, size: 11, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === 1 ? 'FFDCFCE7' : 'FFEFF6FF' },
      };
      cell.border = thinBorder;
    });

    const sample = ws.addRow([
      1,
      'Thiết bị tường lửa bảo mật (Firewall)',
      'FortiGate 100F',
      'FG100FTK260001',
      'Fortinet',
      'Mỹ',
      2025,
      1,
      1,
      0,
      NHAN_TAN_SUAT_SU_DUNG.THUONG_XUYEN,
      'KS. Nguyễn Văn A',
      'Đặt tại tủ Rack trung tâm Phòng CNTT',
      NHAN_NHOM_THIET_BI_CNTT.HA_TANG_CNTT,
    ]);
    sample.height = 24;
    sample.eachCell({ includeEmpty: true }, (cell, colIdx) => {
      cell.font = { name: fontName, size: 11 };
      cell.border = thinBorder;
      cell.alignment = {
        vertical: 'middle',
        horizontal: colIdx === 1 || (colIdx >= 7 && colIdx <= 11) ? 'center' : 'left',
      };
    });

    const tanSuatFormula = `"${Object.values(NHAN_TAN_SUAT_SU_DUNG).join(',')}"`;
    const nhomFormula = `"${Object.values(NHAN_NHOM_THIET_BI_CNTT).join(',')}"`;
    for (let r = 2; r <= 201; r += 1) {
      ws.getCell(r, 11).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [tanSuatFormula],
      };
      ws.getCell(r, 14).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [nhomFormula],
      };
    }

    const guide = wb.addWorksheet('HuongDan');
    guide.columns = [
      { header: 'Mục hướng dẫn', key: 'muc', width: 28 },
      { header: 'Quy chuẩn dữ liệu Thiết bị Phòng CNTT', key: 'quyChuan', width: 82 },
    ];
    guide.getRow(1).font = { name: fontName, size: 11, bold: true };
    guide.addRow({
      muc: 'Tương thích khép kín',
      quyChuan:
        'Hệ thống nhận trực tiếp cả File mẫu này lẫn Phiếu báo cáo tháng đã xuất (.xlsx hoặc .csv) sau khi bạn cập nhật số lượng thực tế / hỏng / ghi chú.',
    });
    guide.addRow({
      muc: 'Cột bắt buộc',
      quyChuan: 'Tên thiết bị y tế (tối thiểu 2 ký tự). Số lượng hỏng không được lớn hơn max(Số lượng bàn giao, Số lượng thực tế).',
    });
    guide.addRow({
      muc: 'Tần suất sử dụng',
      quyChuan: Object.values(NHAN_TAN_SUAT_SU_DUNG).join(' | '),
    });
    guide.addRow({
      muc: 'Nhóm thiết bị',
      quyChuan: `${Object.values(NHAN_NHOM_THIET_BI_CNTT).join(' | ')} (để trống hệ thống sẽ giữ nguyên nhóm cũ hoặc tự nhận diện theo tên).`,
    });

    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out);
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
      const ws = wb.getWorksheet('ThietBiCNTT') ?? wb.worksheets[0];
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
      model: findColOpt(['chungloai', 'model']),
      serialNumber: findColOpt(['serial', 'soserial']),
      hangSanXuat: findColOpt(['hangsanxuat', 'hangsx']),
      xuatXu: findColOpt(['xuatxu']),
      namSanXuat: findColOpt(['namsanxuat', 'namsx']),
      soLuongBanGiao: findColOpt(['bangiao', 'sobangiao']),
      soLuongThucTe: findColOpt(['thucte', 'kiemke']),
      soLuongHong: findColOpt(['soluonghong', 'hong']),
      tanSuatSuDung: findColOpt(['tansuat']),
      nguoiPhuTrach: findColOpt(['nguoiphutrach', 'phutrach']),
      ghiChu: findColOpt(['ghichu']),
      nhomThietBi: findColOpt(['nhomthietbi', 'nhom']),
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
}
