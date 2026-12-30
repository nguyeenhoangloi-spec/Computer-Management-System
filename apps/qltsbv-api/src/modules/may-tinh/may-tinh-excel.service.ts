import { BadRequestException, Injectable } from '@nestjs/common';
import {
  LoaiMayTinh,
  LoaiOCung,
  MucDoQuanTrong,
  Prisma,
  TrangThaiTaiSan,
} from '@prisma/client';
import {
  NHAN_LOAI_MAY_TINH,
  NHAN_MUC_DO_QUAN_TRONG,
  NHAN_TRANG_THAI_TAI_SAN,
  type DongKiemTraNhapExcel,
  type KetQuaKiemTraNhapExcel,
  type KetQuaThucHienNhapExcel,
} from '@qltsbv/types';
import {
  chongExcelFormulaInjection,
  chuanHoaIpAddress,
  chuanHoaMaTaiSan,
  chuanHoaMacAddress,
  chuanHoaSerial,
} from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import {
  kiemTraQuyenTruyCapKhoaPhong,
  taoDieuKienKhoaPhongTheoPhamVi,
} from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  LOI_CONG_THUC_EXCEL_TOKEN,
  boDauChuThuong,
  chuanHoaKhoaCot,
  docGiaTriOExcelChuan,
  giaiMaBufferCsv,
  laBufferZipXlsx,
  maHoaOCsv,
  phanTichCsvDaBien,
  phanTichDungLuongGbChuan,
  phanTichNgayThangChuan,
} from '../../common/utils/spreadsheet.util';
import {
  dinhDangTomTatOCung,
  docNguongCauHinhMayTinh,
  xayDungDieuKienLocMayTinh,
  xayDungSapXepMayTinh,
  type LocMayTinhParams,
} from './may-tinh.service';

const TEN_BENH_VIEN = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
const DON_VI_QUAN_LY = 'PHÒNG CÔNG NGHỆ THÔNG TIN — HỆ THỐNG QUẢN LÝ HẠ TẦNG CNTT (QLHT-IT)';

interface DinhNghiaCotMayTinh {
  key: string;
  header: string;
  width: number;
  batBuoc?: boolean;
  aliases: readonly string[];
}

const COT_CHUAN_MAY_TINH: readonly DinhNghiaCotMayTinh[] = [
  {
    key: 'maTaiSan',
    header: 'Mã tài sản',
    width: 16,
    batBuoc: true,
    aliases: ['mataisan', 'mats', 'assetcode'],
  },
  {
    key: 'maMayTinh',
    header: 'Mã máy tính',
    width: 16,
    batBuoc: true,
    aliases: ['mamaytinh', 'mapc', 'computercode'],
  },
  {
    key: 'tenMay',
    header: 'Tên máy',
    width: 24,
    batBuoc: true,
    aliases: ['tenmay', 'tenmaytinh', 'tentaisan'],
  },
  {
    key: 'hostname',
    header: 'Hostname',
    width: 20,
    batBuoc: true,
    aliases: ['hostname', 'tenmang'],
  },
  {
    key: 'serialNumber',
    header: 'Serial Number',
    width: 18,
    aliases: ['serialnumber', 'soserial', 'serial', 'sn'],
  },
  {
    key: 'maKhoaPhong',
    header: 'Mã khoa phòng',
    width: 15,
    batBuoc: true,
    aliases: ['makhoaphong', 'khoaphongma', 'makhoa', 'madonvi'],
  },
  {
    key: 'tenKhoaPhong',
    header: 'Tên khoa phòng',
    width: 26,
    aliases: ['tenkhoaphong', 'khoaphong', 'donvisudung'],
  },
  {
    key: 'loaiMay',
    header: 'Loại máy',
    width: 20,
    aliases: ['loaimay', 'loaimaytinh', 'phanloaimay'],
  },
  {
    key: 'trangThai',
    header: 'Trạng thái',
    width: 18,
    aliases: ['trangthai', 'tinhtrang', 'trangthaitaisan'],
  },
  {
    key: 'mucDoQuanTrong',
    header: 'Mức độ quan trọng',
    width: 18,
    aliases: ['mucdoquantrong', 'mucdo', 'douutien'],
  },
  {
    key: 'hangSanXuat',
    header: 'Hãng sản xuất',
    width: 15,
    aliases: ['hangsanxuat', 'hangsx', 'nhasanxuat'],
  },
  {
    key: 'model',
    header: 'Model',
    width: 22,
    aliases: ['model', 'chungloai', 'chungloaimodel'],
  },
  {
    key: 'cpu',
    header: 'CPU',
    width: 26,
    aliases: ['cpu', 'boxuly', 'viuly'],
  },
  {
    key: 'ramGb',
    header: 'RAM (GB)',
    width: 12,
    aliases: ['ramgb', 'ram', 'dungluongram'],
  },
  {
    key: 'loaiOCung',
    header: 'Loại ổ cứng',
    width: 13,
    aliases: ['loaiocung', 'chuanocung', 'kieuocung'],
  },
  {
    key: 'dungLuongOCungGb',
    header: 'Dung lượng ổ cứng (GB)',
    width: 20,
    aliases: ['dungluongocunggb', 'dungluongocung', 'ocunggb'],
  },
  {
    key: 'tomTatOCung',
    header: 'Tóm tắt lưu trữ',
    width: 22,
    aliases: ['tomtatluutru', 'tomtatocung', 'ocung'],
  },
  {
    key: 'heDieuHanh',
    header: 'Hệ điều hành',
    width: 20,
    aliases: ['hedieuhanh', 'os', 'hdh'],
  },
  {
    key: 'ip',
    header: 'Địa chỉ IP',
    width: 16,
    aliases: ['diachiip', 'ip', 'ipchinh', 'ipv4'],
  },
  {
    key: 'mac',
    header: 'Địa chỉ MAC',
    width: 20,
    aliases: ['diachimac', 'mac', 'macchinh', 'macaddress'],
  },
  {
    key: 'nguoiSuDung',
    header: 'Người sử dụng',
    width: 22,
    aliases: ['nguoisudung', 'nguoidung', 'canbosudung'],
  },
  {
    key: 'hanBaoHanh',
    header: 'Hạn bảo hành',
    width: 15,
    aliases: ['hanbaohanh', 'ngayhetbaohanh', 'baohanh'],
  },
];

interface ParsedRow {
  soDong: number;
  maTaiSan: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  serialNumber: string;
  maKhoaPhong: string;
  tenKhoaPhongGoc: string;
  loaiMayRaw: string;
  trangThaiRaw: string;
  mucDoQuanTrongRaw: string;
  hangSanXuat: string;
  model: string;
  cpu: string;
  ramRaw: string;
  loaiOCungRaw: string;
  dungLuongOCungRaw: string;
  tomTatOCungRaw: string;
  heDieuHanh: string;
  ip: string;
  mac: string;
  nguoiSuDung: string;
  hanBaoHanhRaw: string;
}

interface ValidatedParsedRow {
  soDong: number;
  maTaiSan: string;
  maMayTinh: string;
  tenMay: string;
  hostname: string;
  serialNumber: string;
  maKhoaPhong: string;
  loaiMay: LoaiMayTinh;
  trangThai: TrangThaiTaiSan;
  mucDoQuanTrong: MucDoQuanTrong;
  hangSanXuat: string;
  model: string;
  cpu: string;
  ramGb: number | null;
  loaiOCung: LoaiOCung;
  coThongTinOCung: boolean;
  dungLuongOCungGb: number | null;
  heDieuHanh: string;
  ipChuan: string;
  macChuan: string;
  nguoiSuDung: string;
  hanBaoHanhIso: string | null;
  hopLe: boolean;
  trungTrongDb: boolean;
  loi: string[];
  canhBao: string[];
}

function phanTichLoaiMay(
  raw: string,
): { hopLe: true; giaTri: LoaiMayTinh } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: LoaiMayTinh.MAY_BAN };
  const upper = trimmed.toUpperCase();
  if ((Object.values(LoaiMayTinh) as string[]).includes(upper)) {
    return { hopLe: true, giaTri: upper as LoaiMayTinh };
  }
  const norm = boDauChuThuong(trimmed).replace(/[^a-z0-9]+/g, ' ').trim();
  if (norm === 'may tinh de ban' || norm === 'may ban' || norm === 'desktop' || norm === 'pc') {
    return { hopLe: true, giaTri: LoaiMayTinh.MAY_BAN };
  }
  if (norm === 'laptop' || norm === 'may tinh xach tay' || norm === 'may xach tay') {
    return { hopLe: true, giaTri: LoaiMayTinh.LAPTOP };
  }
  if (norm === 'all in one' || norm === 'aio') {
    return { hopLe: true, giaTri: LoaiMayTinh.ALL_IN_ONE };
  }
  if (norm.startsWith('may tram') || norm === 'workstation') {
    return { hopLe: true, giaTri: LoaiMayTinh.MAY_TRAM };
  }
  if (norm === 'mini pc' || norm === 'minipc') {
    return { hopLe: true, giaTri: LoaiMayTinh.MINI_PC };
  }
  return {
    hopLe: false,
    lyDo: `Loại máy "${trimmed}" không hợp lệ (chọn: ${Object.values(NHAN_LOAI_MAY_TINH).join(', ')})`,
  };
}

function phanTichTrangThaiTaiSan(
  raw: string,
): { hopLe: true; giaTri: TrangThaiTaiSan } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: TrangThaiTaiSan.DANG_SU_DUNG };
  const upper = trimmed.toUpperCase();
  if ((Object.values(TrangThaiTaiSan) as string[]).includes(upper)) {
    return { hopLe: true, giaTri: upper as TrangThaiTaiSan };
  }
  const norm = boDauChuThuong(trimmed).replace(/\s+/g, ' ').trim();
  for (const [code, label] of Object.entries(NHAN_TRANG_THAI_TAI_SAN)) {
    if (boDauChuThuong(label) === norm) {
      return { hopLe: true, giaTri: code as TrangThaiTaiSan };
    }
  }
  return {
    hopLe: false,
    lyDo: `Trạng thái "${trimmed}" không hợp lệ (chọn: ${Object.values(NHAN_TRANG_THAI_TAI_SAN).join(', ')})`,
  };
}

function phanTichMucDoQuanTrong(
  raw: string,
): { hopLe: true; giaTri: MucDoQuanTrong } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: MucDoQuanTrong.TRUNG_BINH };
  const upper = trimmed.toUpperCase();
  if ((Object.values(MucDoQuanTrong) as string[]).includes(upper)) {
    return { hopLe: true, giaTri: upper as MucDoQuanTrong };
  }
  const norm = boDauChuThuong(trimmed).replace(/\s+/g, ' ').trim();
  if (norm === 'thap') return { hopLe: true, giaTri: MucDoQuanTrong.THAP };
  if (norm === 'trung binh') return { hopLe: true, giaTri: MucDoQuanTrong.TRUNG_BINH };
  if (norm === 'cao') return { hopLe: true, giaTri: MucDoQuanTrong.CAO };
  if (norm.startsWith('thiet yeu')) return { hopLe: true, giaTri: MucDoQuanTrong.THIET_YEU };
  return {
    hopLe: false,
    lyDo: `Mức độ quan trọng "${trimmed}" không hợp lệ (chọn: ${Object.values(NHAN_MUC_DO_QUAN_TRONG).join(', ')})`,
  };
}

function phanTichLoaiOCung(
  raw: string,
): { hopLe: true; giaTri: LoaiOCung; daChiDinh: boolean } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: LoaiOCung.SSD, daChiDinh: false };
  const upper = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (upper === 'NVME' || upper === 'M2NVME' || upper === 'PCIE') {
    return { hopLe: true, giaTri: LoaiOCung.NVME, daChiDinh: true };
  }
  if (upper === 'SSD' || upper === 'SATASSD' || upper === 'M2SSD') {
    return { hopLe: true, giaTri: LoaiOCung.SSD, daChiDinh: true };
  }
  if (upper === 'HDD' || upper === 'SATAHDD') {
    return { hopLe: true, giaTri: LoaiOCung.HDD, daChiDinh: true };
  }
  return {
    hopLe: false,
    lyDo: `Loại ổ cứng "${trimmed}" không hợp lệ (chọn: NVME, SSD hoặc HDD)`,
  };
}

function tachTomTatOCung(
  tomTat: string,
): { dungLuongGb: number; loaiOCung: LoaiOCung } | null {
  const firstSegment = tomTat.split('+')[0]?.trim() ?? '';
  const m = /^(\d+)\s*(gb|tb)\s*(nvme|ssd|hdd)?$/i.exec(firstSegment);
  if (!m) return null;
  const num = Number(m[1]);
  const gb = m[2]!.toLowerCase() === 'tb' ? num * 1024 : num;
  if (!Number.isInteger(gb) || gb < 1 || gb > 100_000) return null;
  const kindRaw = (m[3] ?? 'SSD').toUpperCase();
  const loaiOCung =
    kindRaw === 'NVME'
      ? LoaiOCung.NVME
      : kindRaw === 'HDD'
        ? LoaiOCung.HDD
        : LoaiOCung.SSD;
  return { dungLuongGb: gb, loaiOCung };
}

function chuanHoaTenKhoaTraCuu(ten: string): string {
  return boDauChuThuong(ten.replace(/\([^)]*\)/g, ' '))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function laDongChanTrangMayTinh(cells: string[]): boolean {
  const nonEmpty = cells.map((c) => c.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return true;
  const firstNorm = boDauChuThuong(nonEmpty[0]!);
  if (
    firstNorm.startsWith('tong cong') ||
    firstNorm.startsWith('can tho, ngay') ||
    firstNorm.startsWith('nguoi lap') ||
    firstNorm.startsWith('truong/')
  ) {
    return true;
  }
  return false;
}

@Injectable()
export class MayTinhExcelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async taoFileMau(user?: NguoiDungXacThuc): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    wb.created = new Date();

    const ws = wb.addWorksheet('MayTinh', {
      views: [{ state: 'frozen', ySplit: 1 }],
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
    });

    const fontName = 'Arial';
    const thinBorder: Partial<ExcelJS.Borders> = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };

    ws.columns = COT_CHUAN_MAY_TINH.map((c) => ({
      header: c.batBuoc ? `${c.header} (*)` : c.header,
      key: c.key,
      width: c.width,
    }));

    const headerRow = ws.getRow(1);
    headerRow.height = 28;
    COT_CHUAN_MAY_TINH.forEach((colDef, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.font = {
        name: fontName,
        size: 10,
        bold: true,
        color: { argb: colDef.batBuoc ? 'FF0F172A' : 'FF1E293B' },
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: colDef.batBuoc ? 'FFDCFCE7' : 'FFEFF6FF' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = thinBorder;
    });

    const sampleRow = ws.addRow({
      maTaiSan: 'PC-KB-01',
      maMayTinh: 'PC-KB-01',
      tenMay: 'Máy tiếp nhận Khám bệnh 01',
      hostname: 'PC-KB-01',
      serialNumber: 'SN20260901',
      maKhoaPhong: 'KKB',
      tenKhoaPhong: 'Khoa Khám bệnh',
      loaiMay: NHAN_LOAI_MAY_TINH.MAY_BAN,
      trangThai: NHAN_TRANG_THAI_TAI_SAN.DANG_SU_DUNG,
      mucDoQuanTrong: NHAN_MUC_DO_QUAN_TRONG.TRUNG_BINH,
      hangSanXuat: 'Dell',
      model: 'OptiPlex 7010',
      cpu: 'Intel Core i3-10105 @ 3.70GHz',
      ramGb: 8,
      loaiOCung: 'SSD',
      dungLuongOCungGb: 256,
      tomTatOCung: '256 GB SSD',
      heDieuHanh: 'Windows 11 Pro',
      ip: '10.1.1.15',
      mac: 'A4:5E:60:C1:09:01',
      nguoiSuDung: 'BS. Nguyễn Văn B',
      hanBaoHanh: '2029-12-31',
    });
    sampleRow.height = 22;
    sampleRow.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { name: fontName, size: 10 };
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle' };
    });

    ws.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: COT_CHUAN_MAY_TINH.length },
    };

    // Gan Dropdown Data Validation cho 200 dong nhap dau tien de chong go sai chinh ta
    const loaiMayFormula = `"${Object.values(NHAN_LOAI_MAY_TINH).join(',')}"`;
    const trangThaiFormula = `"${Object.values(NHAN_TRANG_THAI_TAI_SAN).join(',')}"`;
    const mucDoFormula = `"${Object.values(NHAN_MUC_DO_QUAN_TRONG).join(',')}"`;
    const loaiOCungFormula = '"NVME,SSD,HDD"';
    for (let r = 2; r <= 201; r += 1) {
      ws.getCell(r, 8).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [loaiMayFormula],
      };
      ws.getCell(r, 9).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [trangThaiFormula],
      };
      ws.getCell(r, 10).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [mucDoFormula],
      };
      ws.getCell(r, 15).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [loaiOCungFormula],
      };
    }

    // Sheet 2: Huong dan chuan hoa
    const guide = wb.addWorksheet('HuongDan');
    guide.columns = [
      { header: 'Mục hướng dẫn', key: 'muc', width: 28 },
      { header: 'Quy chuẩn dữ liệu (Hỗ trợ xuất -> chỉnh sửa -> nhập lại trực tiếp)', key: 'quyChuan', width: 82 },
    ];
    guide.getRow(1).font = { name: fontName, size: 10, bold: true };
    const guideRows: Array<[string, string]> = [
      ['Cột bắt buộc (*)', 'Mã tài sản, Mã máy tính, Tên máy, Hostname, Mã khoa phòng (hoặc Tên khoa phòng đúng danh mục)'],
      ['Tương thích khép kín', 'Có thể dùng trực tiếp tệp Xuất Excel (.xlsx) hoặc Xuất CSV (.csv) để chỉnh sửa và Nhập ngược lại hệ thống'],
      ['Loại máy hợp lệ', `${Object.values(NHAN_LOAI_MAY_TINH).join(' | ')} (hoặc mã: ${Object.values(LoaiMayTinh).join(', ')})`],
      ['Trạng thái hợp lệ', `${Object.values(NHAN_TRANG_THAI_TAI_SAN).join(' | ')} (hoặc mã: ${Object.values(TrangThaiTaiSan).join(', ')})`],
      ['Mức độ quan trọng', `${Object.values(NHAN_MUC_DO_QUAN_TRONG).join(' | ')} (hoặc mã: ${Object.values(MucDoQuanTrong).join(', ')})`],
      ['RAM & Ổ cứng', 'RAM (GB): số nguyên 1–4096 | Loại ổ cứng: NVME, SSD, HDD | Dung lượng ổ cứng (GB): số nguyên 1–100000'],
      ['Địa chỉ IP & MAC', 'IP chuẩn IPv4/IPv6 (để trống nếu dùng DHCP) | MAC chuẩn 12 ký tự hex (AA:BB:CC:DD:EE:FF hoặc AA-BB-CC-DD-EE-FF)'],
      ['Định dạng ngày bảo hành', 'Hỗ trợ cả YYYY-MM-DD (2029-12-31) và DD/MM/YYYY (31/12/2029)'],
      ['Giới hạn mỗi lần nhập', 'Tối đa 2.000 dòng máy tính / tệp (.xlsx hoặc .csv ≤ 10 MB)'],
    ];
    for (const [muc, quyChuan] of guideRows) {
      guide.addRow({ muc, quyChuan });
    }

    // Sheet 3: Danh muc khoa phong thuc te tu CSDL (neu co) de tra cuu maKhoaPhong chinh xac
    if (user && this.prisma?.khoaPhong?.findMany) {
      try {
        const kpList = await this.prisma.khoaPhong.findMany({
          where: {
            AND: [{ ngayLuuTru: null }, taoDieuKienKhoaPhongTheoPhamVi(user)],
          },
          orderBy: { maKhoaPhong: 'asc' },
          select: { maKhoaPhong: true, tenKhoaPhong: true },
        });
        if (kpList.length > 0 && kpList.some((k) => Boolean(k.tenKhoaPhong))) {
          const kpSheet = wb.addWorksheet('DanhMucKhoaPhong', {
            views: [{ state: 'frozen', ySplit: 1 }],
          });
          kpSheet.columns = [
            { header: 'Mã khoa phòng', key: 'maKhoaPhong', width: 18 },
            { header: 'Tên khoa phòng', key: 'tenKhoaPhong', width: 42 },
          ];
          kpSheet.getRow(1).font = { name: fontName, size: 10, bold: true };
          for (const kp of kpList) {
            kpSheet.addRow({
              maKhoaPhong: kp.maKhoaPhong,
              tenKhoaPhong: kp.tenKhoaPhong ?? '',
            });
          }
        }
      } catch {
        // Bo qua sheet tham chieu neu mock test khong cung cap day du prisma.khoaPhong
      }
    }

    const arrayBuffer = await wb.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }

  private async docMaTranTuBuffer(
    buffer: Buffer,
    originalName = 'upload.xlsx',
  ): Promise<Array<{ soDong: number; cells: string[] }>> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException({
        maLoi: 'TEP_RONG',
        thongDiep: 'Tệp tải lên đang rỗng (0 byte). Vui lòng chọn tệp có dữ liệu.',
      });
    }

    const lower = originalName.toLowerCase();
    if (lower.endsWith('.csv')) {
      const text = giaiMaBufferCsv(buffer);
      const rawMatrix = phanTichCsvDaBien(text);
      return rawMatrix.map((cells, idx) => ({ soDong: idx + 1, cells }));
    }

    if (!laBufferZipXlsx(buffer)) {
      throw new BadRequestException({
        maLoi: 'TEP_EXCEL_KHONG_HOP_LE',
        thongDiep:
          'Không thể đọc tệp Excel. Vui lòng kiểm tra tệp đúng định dạng .xlsx và không đặt mật khẩu.',
      });
    }

    const wb = new ExcelJS.Workbook();
    try {
      await wb.xlsx.load(buffer as unknown as ArrayBuffer);
    } catch {
      throw new BadRequestException({
        maLoi: 'TEP_EXCEL_KHONG_HOP_LE',
        thongDiep:
          'Không thể đọc tệp Excel. Vui lòng kiểm tra tệp đúng định dạng .xlsx và không đặt mật khẩu.',
      });
    }

    const ws =
      wb.getWorksheet('MayTinh') ??
      wb.getWorksheet('DanhSachMayTinh') ??
      wb.worksheets[0];
    if (!ws) {
      throw new BadRequestException('Tệp Excel không có sheet dữ liệu hợp lệ.');
    }

    const matrix: Array<{ soDong: number; cells: string[] }> = [];
    ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      const maxCol = Math.min(Math.max(row.cellCount, COT_CHUAN_MAY_TINH.length + 2), 64);
      const cells: string[] = [];
      for (let c = 1; c <= maxCol; c += 1) {
        cells.push(docGiaTriOExcelChuan(row.getCell(c).value));
      }
      matrix.push({ soDong: rowNumber, cells });
    });

    return matrix;
  }

  private async docFileNhap(buffer: Buffer, originalName = 'upload.xlsx'): Promise<ParsedRow[]> {
    const matrix = await this.docMaTranTuBuffer(buffer, originalName);
    if (matrix.length === 0) {
      throw new BadRequestException('Tệp tải lên không có dữ liệu.');
    }

    // Quet toi da 20 dong dau de tim dong tieu de (bo qua phan quoc hieu / tieu de bao cao khi nhap lai file xuat)
    const aliasToKey = new Map<string, string>();
    for (const colDef of COT_CHUAN_MAY_TINH) {
      aliasToKey.set(chuanHoaKhoaCot(colDef.key), colDef.key);
      aliasToKey.set(chuanHoaKhoaCot(colDef.header), colDef.key);
      for (const alias of colDef.aliases) {
        aliasToKey.set(chuanHoaKhoaCot(alias), colDef.key);
      }
    }

    let headerMatrixIdx = -1;
    const colIndexByKey = new Map<string, number>();

    for (let i = 0; i < Math.min(matrix.length, 20); i += 1) {
      const candidate = new Map<string, number>();
      matrix[i]!.cells.forEach((rawHeader, colIdx) => {
        const norm = chuanHoaKhoaCot(rawHeader);
        if (!norm) return;
        const canonical = aliasToKey.get(norm);
        if (canonical && !candidate.has(canonical)) {
          candidate.set(canonical, colIdx);
        }
      });
      if (candidate.has('maTaiSan') && candidate.has('tenMay')) {
        headerMatrixIdx = i;
        for (const [k, v] of candidate.entries()) {
          colIndexByKey.set(k, v);
        }
        break;
      }
    }

    if (headerMatrixIdx < 0) {
      throw new BadRequestException(
        'Tệp thiếu dòng tiêu đề chuẩn (cần có tối thiểu các cột: Mã tài sản, Mã máy tính, Tên máy, Hostname, Mã khoa phòng). Vui lòng tải File mẫu chuẩn.',
      );
    }

    const missingCols: string[] = [];
    for (const reqKey of ['maTaiSan', 'maMayTinh', 'tenMay', 'hostname']) {
      if (!colIndexByKey.has(reqKey)) {
        const def = COT_CHUAN_MAY_TINH.find((c) => c.key === reqKey);
        missingCols.push(def ? `${def.header} (${def.key})` : reqKey);
      }
    }
    if (!colIndexByKey.has('maKhoaPhong') && !colIndexByKey.has('tenKhoaPhong')) {
      missingCols.push('Mã khoa phòng (maKhoaPhong)');
    }
    if (missingCols.length > 0) {
      throw new BadRequestException(
        `Tệp thiếu cột bắt buộc: ${missingCols.join(', ')}. Vui lòng sử dụng file mẫu chuẩn.`,
      );
    }

    const rows: ParsedRow[] = [];
    for (let i = headerMatrixIdx + 1; i < matrix.length; i += 1) {
      const { soDong, cells } = matrix[i]!;
      if (laDongChanTrangMayTinh(cells)) continue;

      const lay = (key: string): string => {
        const idx = colIndexByKey.get(key);
        return idx !== undefined ? (cells[idx] ?? '').trim() : '';
      };

      const maTaiSanRaw = lay('maTaiSan');
      const maMayTinhRaw = lay('maMayTinh');
      const tenMayRaw = lay('tenMay');
      const hostnameRaw = lay('hostname');
      if (!maTaiSanRaw && !maMayTinhRaw && !tenMayRaw && !hostnameRaw) continue;

      rows.push({
        soDong,
        maTaiSan: maTaiSanRaw ? chuanHoaMaTaiSan(maTaiSanRaw) : '',
        maMayTinh: maMayTinhRaw ? chuanHoaMaTaiSan(maMayTinhRaw) : '',
        tenMay: tenMayRaw,
        hostname: hostnameRaw,
        serialNumber: chuanHoaSerial(lay('serialNumber')) ?? '',
        maKhoaPhong: lay('maKhoaPhong').toUpperCase(),
        tenKhoaPhongGoc: lay('tenKhoaPhong'),
        loaiMayRaw: lay('loaiMay'),
        trangThaiRaw: lay('trangThai'),
        mucDoQuanTrongRaw: lay('mucDoQuanTrong'),
        hangSanXuat: lay('hangSanXuat'),
        model: lay('model'),
        cpu: lay('cpu'),
        ramRaw: lay('ramGb'),
        loaiOCungRaw: lay('loaiOCung'),
        dungLuongOCungRaw: lay('dungLuongOCungGb'),
        tomTatOCungRaw: lay('tomTatOCung'),
        heDieuHanh: lay('heDieuHanh'),
        ip: lay('ip'),
        mac: lay('mac'),
        nguoiSuDung: lay('nguoiSuDung'),
        hanBaoHanhRaw: lay('hanBaoHanh'),
      });
    }

    if (rows.length === 0) {
      throw new BadRequestException('Tệp không có dòng dữ liệu máy tính nào để kiểm tra.');
    }
    if (rows.length > 2000) {
      throw new BadRequestException('Mỗi lần nhập tối đa 2.000 dòng máy tính.');
    }

    return rows;
  }

  private thongDiepLoiDongNhap(err: unknown): string {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        return 'Trùng mã định danh duy nhất (mã tài sản, mã máy tính hoặc mã QR) trong CSDL.';
      }
      if (err.code === 'P2003') {
        return 'Dữ liệu tham chiếu khoa phòng hoặc nhóm tài sản không hợp lệ.';
      }
    }
    return 'Không thể ghi bản ghi vào cơ sở dữ liệu do xung đột hoặc sai ràng buộc.';
  }

  async kiemTraNhapExcel(
    buffer: Buffer,
    user: NguoiDungXacThuc,
    originalName = 'upload.xlsx',
  ): Promise<KetQuaKiemTraNhapExcel> {
    const parsed = await this.docFileNhap(buffer, originalName);
    const { ketQua } = await this.phanTichVaXacThucDanhSach(parsed, user);
    return ketQua;
  }

  private async phanTichVaXacThucDanhSach(
    parsed: ParsedRow[],
    user: NguoiDungXacThuc,
  ): Promise<{
    ketQua: KetQuaKiemTraNhapExcel;
    validatedRows: ValidatedParsedRow[];
    khoaIdByMa: Map<string, string>;
  }> {
    const canTraTheoTenKhoa = parsed.some((r) => !r.maKhoaPhong && Boolean(r.tenKhoaPhongGoc));
    const maKhoaSet = [...new Set(parsed.map((r) => r.maKhoaPhong).filter(Boolean))];
    const maTaiSanList = [...new Set(parsed.map((r) => r.maTaiSan).filter(Boolean))];
    const maMayTinhList = [...new Set(parsed.map((r) => r.maMayTinh).filter(Boolean))];
    const serialList = [...new Set(parsed.map((r) => r.serialNumber).filter(Boolean))];

    const taiSanConditions: Prisma.TaiSanWhereInput[] = [];
    if (maTaiSanList.length > 0) {
      taiSanConditions.push({ maTaiSan: { in: maTaiSanList } });
    }
    if (serialList.length > 0) {
      taiSanConditions.push({ serialNumber: { in: serialList } });
    }

    const [khoaPhongRows, taiSanDbRows, mayTinhDbRows] = await Promise.all([
      this.prisma.khoaPhong.findMany({
        where: canTraTheoTenKhoa
          ? { ngayLuuTru: null }
          : { maKhoaPhong: { in: maKhoaSet }, ngayLuuTru: null },
        select: { id: true, maKhoaPhong: true, tenKhoaPhong: true, coSoId: true },
      }),
      taiSanConditions.length > 0
        ? this.prisma.taiSan.findMany({
            where:
              taiSanConditions.length === 1
                ? taiSanConditions[0]
                : { OR: taiSanConditions },
            select: {
              maTaiSan: true,
              serialNumber: true,
              khoaPhongId: true,
              ngayLuuTru: true,
              khoaPhong: { select: { coSoId: true } },
            },
          })
        : Promise.resolve([]),
      maMayTinhList.length > 0 && this.prisma.mayTinh?.findMany
        ? this.prisma.mayTinh.findMany({
            where: { maMayTinh: { in: maMayTinhList } },
            select: { maMayTinh: true, taiSan: { select: { maTaiSan: true } } },
          })
        : Promise.resolve([]),
    ]);

    const khoaMap = new Map<
      string,
      { id: string; maKhoaPhong: string; tenKhoaPhong?: string; coSoId: string | null }
    >();
    const khoaByTenNorm = new Map<
      string,
      { id: string; maKhoaPhong: string; tenKhoaPhong?: string; coSoId: string | null }
    >();
    const khoaIdByMa = new Map<string, string>();

    for (const k of khoaPhongRows as Array<{
      id: string;
      maKhoaPhong: string;
      tenKhoaPhong?: string;
      coSoId: string | null;
    }>) {
      khoaMap.set(k.maKhoaPhong.toUpperCase(), k);
      khoaIdByMa.set(k.maKhoaPhong.toUpperCase(), k.id);
      if (k.tenKhoaPhong) {
        const normFull = boDauChuThuong(k.tenKhoaPhong).replace(/[^a-z0-9]+/g, ' ').trim();
        const normShort = chuanHoaTenKhoaTraCuu(k.tenKhoaPhong);
        if (normFull) khoaByTenNorm.set(normFull, k);
        if (normShort && !khoaByTenNorm.has(normShort)) khoaByTenNorm.set(normShort, k);
      }
    }

    const dbAssetByMa = new Map<
      string,
      {
        maTaiSan: string;
        serialNumber?: string | null;
        khoaPhongId?: string;
        ngayLuuTru?: Date | null;
        khoaPhong?: { coSoId: string | null } | null;
      }
    >();
    const dbMaBySerial = new Map<string, string>();
    for (const t of taiSanDbRows as Array<{
      maTaiSan: string;
      serialNumber?: string | null;
      khoaPhongId?: string;
      ngayLuuTru?: Date | null;
      khoaPhong?: { coSoId: string | null } | null;
    }>) {
      dbAssetByMa.set(t.maTaiSan, t);
      if (t.serialNumber) {
        dbMaBySerial.set(t.serialNumber, t.maTaiSan);
      }
    }

    const dbMaTaiSanByMaMayTinh = new Map<string, string>();
    for (const m of mayTinhDbRows as Array<{
      maMayTinh: string;
      taiSan?: { maTaiSan: string } | null;
    }>) {
      if (m.taiSan?.maTaiSan) {
        dbMaTaiSanByMaMayTinh.set(m.maMayTinh, m.taiSan.maTaiSan);
      }
    }

    const seenMaInFile = new Set<string>();
    const seenMaMayTinhInFile = new Set<string>();
    const seenSerialInFile = new Set<string>();
    const seenMacInFile = new Set<string>();
    const seenIpInFile = new Set<string>();

    const preview: DongKiemTraNhapExcel[] = [];
    const validatedRows: ValidatedParsedRow[] = [];

    for (const r of parsed) {
      const loi: string[] = [];
      const canhBao: string[] = [];

      // Kiem tra loi cong thuc Excel va gioi han VarChar CSDL tren cac truong chuoi
      const textFields: Array<[string, string, number]> = [
        ['Mã tài sản', r.maTaiSan, 50],
        ['Mã máy tính', r.maMayTinh, 50],
        ['Tên máy', r.tenMay, 160],
        ['Hostname', r.hostname, 120],
        ['Serial Number', r.serialNumber, 100],
        ['Hãng sản xuất', r.hangSanXuat, 100],
        ['Model', r.model, 120],
        ['CPU', r.cpu, 160],
        ['Hệ điều hành', r.heDieuHanh, 120],
        ['Người sử dụng', r.nguoiSuDung, 120],
      ];
      for (const [label, val, maxLen] of textFields) {
        if (val.includes(LOI_CONG_THUC_EXCEL_TOKEN.toUpperCase()) || val === LOI_CONG_THUC_EXCEL_TOKEN) {
          loi.push(`${label} chứa lỗi công thức Excel`);
        } else if (val.length > maxLen) {
          loi.push(`${label} vượt quá độ dài tối đa (${maxLen} ký tự)`);
        }
      }

      if (!r.maTaiSan) {
        loi.push('Thiếu Mã tài sản (maTaiSan)');
      } else if (r.maTaiSan.length < 2) {
        loi.push('Mã tài sản tối thiểu 2 ký tự');
      }

      if (!r.maMayTinh) {
        loi.push('Thiếu Mã máy tính (maMayTinh)');
      } else if (r.maMayTinh.length < 2) {
        loi.push('Mã máy tính tối thiểu 2 ký tự');
      }

      if (!r.tenMay) {
        loi.push('Thiếu Tên máy (tenMay)');
      } else if (r.tenMay.length < 2) {
        loi.push('Tên máy tối thiểu 2 ký tự');
      }

      if (!r.hostname) {
        loi.push('Thiếu Hostname');
      } else if (/\s/.test(r.hostname)) {
        loi.push('Hostname không được chứa khoảng trắng');
      }

      // Giai quyet Khoa phong (tu maKhoaPhong hoac tra nguoc tu tenKhoaPhong)
      let maKhoaResolved = r.maKhoaPhong;
      if (!maKhoaResolved && r.tenKhoaPhongGoc) {
        const normFull = boDauChuThuong(r.tenKhoaPhongGoc).replace(/[^a-z0-9]+/g, ' ').trim();
        const normShort = chuanHoaTenKhoaTraCuu(r.tenKhoaPhongGoc);
        const matched = khoaByTenNorm.get(normFull) ?? khoaByTenNorm.get(normShort);
        if (matched) {
          maKhoaResolved = matched.maKhoaPhong.toUpperCase();
        }
      }

      if (!maKhoaResolved) {
        loi.push(
          r.tenKhoaPhongGoc
            ? `Không tìm thấy khoa phòng khớp tên "${r.tenKhoaPhongGoc}"`
            : 'Thiếu Mã khoa phòng (maKhoaPhong)',
        );
      } else {
        const kp = khoaMap.get(maKhoaResolved);
        if (!kp) {
          loi.push(`Mã khoa phòng "${maKhoaResolved}" không tồn tại`);
        } else {
          try {
            kiemTraQuyenTruyCapKhoaPhong(user, kp.id, kp.coSoId);
          } catch {
            loi.push(`Không có quyền nhập máy cho khoa "${maKhoaResolved}"`);
          }
        }
      }

      const loaiMayRes = phanTichLoaiMay(r.loaiMayRaw);
      if (!loaiMayRes.hopLe) loi.push(loaiMayRes.lyDo);

      const trangThaiRes = phanTichTrangThaiTaiSan(r.trangThaiRaw);
      if (!trangThaiRes.hopLe) loi.push(trangThaiRes.lyDo);

      const mucDoRes = phanTichMucDoQuanTrong(r.mucDoQuanTrongRaw);
      if (!mucDoRes.hopLe) loi.push(mucDoRes.lyDo);

      const ramRes = phanTichDungLuongGbChuan(r.ramRaw, 'RAM (GB)', 4096);
      if (!ramRes.hopLe) loi.push(ramRes.lyDo);

      const loaiOCungRes = phanTichLoaiOCung(r.loaiOCungRaw);
      if (!loaiOCungRes.hopLe) loi.push(loaiOCungRes.lyDo);

      let dungLuongOCungGb: number | null = null;
      let loaiOCungFinal: LoaiOCung = loaiOCungRes.hopLe ? loaiOCungRes.giaTri : LoaiOCung.SSD;
      if (r.dungLuongOCungRaw) {
        const diskRes = phanTichDungLuongGbChuan(
          r.dungLuongOCungRaw,
          'Dung lượng ổ cứng (GB)',
          100_000,
        );
        if (!diskRes.hopLe) {
          loi.push(diskRes.lyDo);
        } else {
          dungLuongOCungGb = diskRes.giaTri;
        }
      } else if (r.tomTatOCungRaw) {
        const parsedSummary = tachTomTatOCung(r.tomTatOCungRaw);
        if (parsedSummary) {
          dungLuongOCungGb = parsedSummary.dungLuongGb;
          if (loaiOCungRes.hopLe && !loaiOCungRes.daChiDinh) {
            loaiOCungFinal = parsedSummary.loaiOCung;
          }
        }
      }

      let ipChuan = '';
      let macChuan = '';
      if (r.ip) {
        try {
          ipChuan = chuanHoaIpAddress(r.ip) ?? '';
        } catch (e) {
          loi.push(e instanceof Error ? e.message : 'Địa chỉ IP không hợp lệ');
        }
      }
      if (r.mac) {
        try {
          macChuan = chuanHoaMacAddress(r.mac) ?? '';
        } catch (e) {
          loi.push(e instanceof Error ? e.message : 'Địa chỉ MAC không hợp lệ');
        }
      }

      const hanBhRes = phanTichNgayThangChuan(r.hanBaoHanhRaw, 'Hạn bảo hành');
      if (!hanBhRes.hopLe) {
        loi.push(hanBhRes.lyDo);
      }

      if (r.maTaiSan) {
        if (seenMaInFile.has(r.maTaiSan)) {
          loi.push(`Trùng mã tài sản "${r.maTaiSan}" ngay trong tệp tải lên`);
        }
        seenMaInFile.add(r.maTaiSan);
      }

      if (r.maMayTinh) {
        if (seenMaMayTinhInFile.has(r.maMayTinh)) {
          loi.push(`Trùng mã máy tính (maMayTinh) "${r.maMayTinh}" ngay trong tệp tải lên`);
        }
        seenMaMayTinhInFile.add(r.maMayTinh);

        const ownerMaTs = dbMaTaiSanByMaMayTinh.get(r.maMayTinh);
        if (ownerMaTs && ownerMaTs !== r.maTaiSan) {
          loi.push(`Mã máy tính "${r.maMayTinh}" đã thuộc về tài sản "${ownerMaTs}" trong CSDL`);
        }
      }

      if (r.serialNumber) {
        if (seenSerialInFile.has(r.serialNumber)) {
          loi.push(`Trùng Serial Number "${r.serialNumber}" ngay trong tệp tải lên`);
        }
        seenSerialInFile.add(r.serialNumber);

        const ownerBySerial = dbMaBySerial.get(r.serialNumber);
        if (ownerBySerial && ownerBySerial !== r.maTaiSan) {
          loi.push(
            `Serial Number "${r.serialNumber}" đã thuộc về tài sản "${ownerBySerial}" trong CSDL`,
          );
        }
      }

      if (macChuan) {
        if (seenMacInFile.has(macChuan)) {
          loi.push(`Trùng địa chỉ MAC "${macChuan}" ngay trong tệp tải lên`);
        }
        seenMacInFile.add(macChuan);
      }

      if (ipChuan) {
        if (seenIpInFile.has(ipChuan)) {
          canhBao.push(`Địa chỉ IP "${ipChuan}" xuất hiện nhiều hơn 1 lần trong tệp`);
        }
        seenIpInFile.add(ipChuan);
      }

      const existingDb = r.maTaiSan ? dbAssetByMa.get(r.maTaiSan) : undefined;
      const trungTrongDb = Boolean(existingDb);
      if (existingDb) {
        if (existingDb.ngayLuuTru) {
          loi.push(
            `Mã tài sản "${r.maTaiSan}" đang nằm trong danh sách đã lưu trữ (xóa mềm), không thể ghi đè qua tệp`,
          );
        } else {
          canhBao.push(`Mã tài sản "${r.maTaiSan}" đã tồn tại trong CSDL`);
        }
        if (existingDb.khoaPhongId) {
          try {
            kiemTraQuyenTruyCapKhoaPhong(
              user,
              existingDb.khoaPhongId,
              existingDb.khoaPhong?.coSoId,
            );
          } catch {
            loi.push(
              `Tài sản "${r.maTaiSan}" đang thuộc khoa phòng ngoài phạm vi quản lý của bạn`,
            );
          }
        }
      }

      const hopLe = loi.length === 0;
      preview.push({
        soDong: r.soDong,
        maTaiSan: r.maTaiSan,
        maMayTinh: r.maMayTinh,
        tenMay: r.tenMay,
        hostname: r.hostname,
        serialNumber: r.serialNumber,
        khoaPhongMa: maKhoaResolved,
        ip: ipChuan,
        mac: macChuan,
        hopLe,
        trungTrongDb,
        loi,
        canhBao,
      });

      validatedRows.push({
        soDong: r.soDong,
        maTaiSan: r.maTaiSan,
        maMayTinh: r.maMayTinh,
        tenMay: r.tenMay,
        hostname: r.hostname,
        serialNumber: r.serialNumber,
        maKhoaPhong: maKhoaResolved,
        loaiMay: loaiMayRes.hopLe ? loaiMayRes.giaTri : LoaiMayTinh.MAY_BAN,
        trangThai: trangThaiRes.hopLe ? trangThaiRes.giaTri : TrangThaiTaiSan.DANG_SU_DUNG,
        mucDoQuanTrong: mucDoRes.hopLe ? mucDoRes.giaTri : MucDoQuanTrong.TRUNG_BINH,
        hangSanXuat: r.hangSanXuat,
        model: r.model,
        cpu: r.cpu,
        ramGb: ramRes.hopLe ? ramRes.giaTri : null,
        loaiOCung: loaiOCungFinal,
        coThongTinOCung:
          dungLuongOCungGb !== null || (loaiOCungRes.hopLe && loaiOCungRes.daChiDinh),
        dungLuongOCungGb,
        heDieuHanh: r.heDieuHanh,
        ipChuan,
        macChuan,
        nguoiSuDung: r.nguoiSuDung,
        hanBaoHanhIso: hanBhRes.hopLe ? hanBhRes.isoDate : null,
        hopLe,
        trungTrongDb,
        loi,
        canhBao,
      });
    }

    return {
      ketQua: {
        tongDong: preview.length,
        soDongHopLe: preview.filter((p) => p.hopLe).length,
        soDongLoi: preview.filter((p) => !p.hopLe).length,
        soDongTrungDb: preview.filter((p) => p.trungTrongDb).length,
        danhSachXemTruoc: preview,
      },
      validatedRows,
      khoaIdByMa,
    };
  }

  async thucHienNhapExcel(
    buffer: Buffer,
    ghiDeTrungLap: boolean,
    user: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
    originalName = 'upload.xlsx',
  ): Promise<KetQuaThucHienNhapExcel> {
    const parsed = await this.docFileNhap(buffer, originalName);
    const { validatedRows, khoaIdByMa } = await this.phanTichVaXacThucDanhSach(parsed, user);

    let nhomMayTinh = await this.prisma.nhomTaiSan.findFirst({
      where: { laMayTinh: true },
      select: { id: true },
    });
    if (!nhomMayTinh) {
      nhomMayTinh = await this.prisma.nhomTaiSan.create({
        data: { maNhom: 'MAY_TINH', tenNhom: 'Máy tính', laMayTinh: true },
        select: { id: true },
      });
    }

    let daTaoMoi = 0;
    let daCapNhatGhiDe = 0;
    let boQua = 0;
    let thatBai = 0;
    const chiTietLoi: Array<{ soDong: number; maTaiSan: string; lyDo: string }> = [];

    for (const r of validatedRows) {
      if (!r.hopLe) {
        thatBai += 1;
        chiTietLoi.push({ soDong: r.soDong, maTaiSan: r.maTaiSan, lyDo: r.loi.join('; ') });
        continue;
      }

      const khoaPhongId = khoaIdByMa.get(r.maKhoaPhong);
      if (!khoaPhongId) {
        thatBai += 1;
        chiTietLoi.push({
          soDong: r.soDong,
          maTaiSan: r.maTaiSan,
          lyDo: `Không tìm thấy khoa phòng "${r.maKhoaPhong}"`,
        });
        continue;
      }

      try {
        const existing = await this.prisma.taiSan.findUnique({
          where: { maTaiSan: r.maTaiSan },
          include: {
            mayTinh: {
              include: {
                oCung: { orderBy: { id: 'asc' }, take: 1 },
                cardMang: { orderBy: { laCardChinh: 'desc' }, take: 1 },
              },
            },
            khoaPhong: { select: { coSoId: true } },
          },
        });

        if (existing) {
          if (!ghiDeTrungLap) {
            boQua += 1;
            continue;
          }
          if (existing.khoaPhongId) {
            kiemTraQuyenTruyCapKhoaPhong(
              user,
              existing.khoaPhongId,
              existing.khoaPhong?.coSoId,
            );
          }

          const doiKhoaPhongKhiNhap = Boolean(
            existing.khoaPhongId && existing.khoaPhongId !== khoaPhongId,
          );

          await this.prisma.$transaction(async (tx) => {
            if (doiKhoaPhongKhiNhap && existing.mayTinh && tx.boTriMayTrenSoDo?.deleteMany) {
              await tx.boTriMayTrenSoDo.deleteMany({ where: { mayTinhId: existing.mayTinh.id } });
            }
            await tx.taiSan.update({
              where: { id: existing.id },
              data: {
                tenTaiSan: r.tenMay,
                khoaPhongId,
                ...(doiKhoaPhongKhiNhap ? { viTriId: null } : {}),
                serialNumber: r.serialNumber || existing.serialNumber,
                hangSanXuat: r.hangSanXuat || existing.hangSanXuat,
                model: r.model || existing.model,
                nguoiSuDung: r.nguoiSuDung || existing.nguoiSuDung,
                trangThai: r.trangThai,
                mucDoQuanTrong: r.mucDoQuanTrong,
                hanBaoHanh: r.hanBaoHanhIso ? new Date(r.hanBaoHanhIso) : existing.hanBaoHanh,
                nguoiCapNhatId: user.id,
                phienBan: { increment: 1 },
              },
            });

            if (existing.trangThai && existing.trangThai !== r.trangThai && tx.lichSuTrangThai?.create) {
              await tx.lichSuTrangThai.create({
                data: {
                  taiSanId: existing.id,
                  trangThaiTruoc: existing.trangThai,
                  trangThaiSau: r.trangThai,
                  lyDo: 'Cập nhật ghi đè từ tệp nhập hàng loạt',
                  nguoiThucHienId: user.id,
                },
              });
            }

            if (existing.mayTinh) {
              const mtId = existing.mayTinh.id;
              await tx.mayTinh.update({
                where: { id: mtId },
                data: {
                  maMayTinh: r.maMayTinh || existing.mayTinh.maMayTinh,
                  tenMay: r.tenMay,
                  hostname: r.hostname,
                  loaiMay: r.loaiMay,
                },
              });

              if (r.cpu || r.ramGb !== null || r.heDieuHanh) {
                await tx.cauHinhMayTinh.upsert({
                  where: { mayTinhId: mtId },
                  update: {
                    ...(r.cpu ? { cpu: r.cpu } : {}),
                    ...(r.ramGb !== null ? { ramGb: r.ramGb } : {}),
                    ...(r.heDieuHanh ? { heDieuHanh: r.heDieuHanh } : {}),
                  },
                  create: {
                    mayTinhId: mtId,
                    cpu: r.cpu || null,
                    ramGb: r.ramGb,
                    heDieuHanh: r.heDieuHanh || null,
                  },
                });
              }

              // Dong bo o cung chinh khi co du lieu dungLuongOCungGb
              if (r.dungLuongOCungGb !== null && tx.oCung) {
                const disk0 = existing.mayTinh.oCung?.[0];
                if (disk0) {
                  await tx.oCung.update({
                    where: { id: disk0.id },
                    data: {
                      loaiOCung: r.loaiOCung,
                      dungLuongGb: r.dungLuongOCungGb,
                    },
                  });
                } else {
                  await tx.oCung.create({
                    data: {
                      mayTinhId: mtId,
                      tenOCung: `${r.loaiOCung} ${r.dungLuongOCungGb}GB`,
                      loaiOCung: r.loaiOCung,
                      dungLuongGb: r.dungLuongOCungGb,
                    },
                  });
                }
              }

              // Dong bo card mang chinh khi co IP hoac MAC
              if ((r.ipChuan || r.macChuan) && tx.cardMang) {
                const nic0 = existing.mayTinh.cardMang?.[0];
                if (nic0) {
                  await tx.cardMang.update({
                    where: { id: nic0.id },
                    data: {
                      ...(r.ipChuan ? { diaChiIp: r.ipChuan } : {}),
                      ...(r.macChuan ? { diaChiMac: r.macChuan } : {}),
                      laCardChinh: true,
                    },
                  });
                } else {
                  await tx.cardMang.create({
                    data: {
                      mayTinhId: mtId,
                      tenAdapter: 'Card mạng chính',
                      diaChiIp: r.ipChuan || null,
                      diaChiMac: r.macChuan || null,
                      laCardChinh: true,
                    },
                  });
                }
              }
            }
          });
          daCapNhatGhiDe += 1;
        } else {
          await this.prisma.taiSan.create({
            data: {
              maTaiSan: r.maTaiSan,
              tenTaiSan: r.tenMay,
              nhomTaiSanId: nhomMayTinh.id,
              khoaPhongId,
              serialNumber: r.serialNumber || null,
              hangSanXuat: r.hangSanXuat || null,
              model: r.model || null,
              qrCode: r.maTaiSan,
              barcode: r.maTaiSan,
              nguoiSuDung: r.nguoiSuDung || null,
              trangThai: r.trangThai,
              mucDoQuanTrong: r.mucDoQuanTrong,
              hanBaoHanh: r.hanBaoHanhIso ? new Date(r.hanBaoHanhIso) : null,
              nguoiTaoId: user.id,
              mayTinh: {
                create: {
                  maMayTinh: r.maMayTinh,
                  tenMay: r.tenMay,
                  hostname: r.hostname,
                  loaiMay: r.loaiMay,
                  cauHinh: {
                    create: {
                      cpu: r.cpu || null,
                      gpu: null,
                      ramGb: r.ramGb,
                      heDieuHanh: r.heDieuHanh || null,
                    },
                  },
                  ...(r.dungLuongOCungGb !== null
                    ? {
                        oCung: {
                          create: [
                            {
                              tenOCung: `${r.loaiOCung} ${r.dungLuongOCungGb}GB`,
                              loaiOCung: r.loaiOCung,
                              dungLuongGb: r.dungLuongOCungGb,
                            },
                          ],
                        },
                      }
                    : {}),
                  ...(r.ipChuan || r.macChuan
                    ? {
                        cardMang: {
                          create: [
                            {
                              tenAdapter: 'Card mạng chính',
                              diaChiIp: r.ipChuan || null,
                              diaChiMac: r.macChuan || null,
                              laCardChinh: true,
                            },
                          ],
                        },
                      }
                    : {}),
                },
              },
              lichSuTrangThai: {
                create: [
                  {
                    trangThaiTruoc: null,
                    trangThaiSau: r.trangThai,
                    lyDo: 'Nhập hàng loạt từ tệp dữ liệu',
                    nguoiThucHienId: user.id,
                  },
                ],
              },
            },
          });
          daTaoMoi += 1;
        }
      } catch (err) {
        thatBai += 1;
        chiTietLoi.push({
          soDong: r.soDong,
          maTaiSan: r.maTaiSan,
          lyDo: this.thongDiepLoiDongNhap(err),
        });
      }
    }

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.tenDangNhap,
      hanhDong: 'IMPORT_EXCEL_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { tenFile: originalName, ghiDeTrungLap, daTaoMoi, daCapNhatGhiDe, boQua, thatBai },
    });

    return { daTaoMoi, daCapNhatGhiDe, boQua, thatBai, chiTietLoi };
  }

  async xuatDuLieu(
    dinhDang: 'xlsx' | 'csv',
    params: LocMayTinhParams,
    user: NguoiDungXacThuc,
    context: { ip: string | null; requestId: string | null },
  ): Promise<Buffer> {
    const nguong = await docNguongCauHinhMayTinh(this.prisma);
    const where = xayDungDieuKienLocMayTinh(params, user, nguong);
    const orderBy = params.sapXep
      ? xayDungSapXepMayTinh(params.sapXep, params.huongSapXep)
      : { taiSan: { maTaiSan: 'asc' as const } };

    const rows = await this.prisma.mayTinh.findMany({
      take: 5000,
      where,
      orderBy,
      include: {
        taiSan: { include: { khoaPhong: true } },
        cauHinh: true,
        oCung: { orderBy: { id: 'asc' } },
        cardMang: { orderBy: { laCardChinh: 'desc' }, take: 1 },
      },
    });

    const mapped = rows.map((mt) => {
      const disk0 = mt.oCung?.[0];
      const loaiMay = mt.loaiMay ?? LoaiMayTinh.MAY_BAN;
      const trangThai = mt.taiSan.trangThai ?? TrangThaiTaiSan.DANG_SU_DUNG;
      const mucDo = mt.taiSan.mucDoQuanTrong ?? MucDoQuanTrong.TRUNG_BINH;
      const hanBh =
        mt.taiSan.hanBaoHanh instanceof Date
          ? mt.taiSan.hanBaoHanh.toISOString().slice(0, 10)
          : '';

      return {
        maTaiSan: chongExcelFormulaInjection(mt.taiSan.maTaiSan),
        maMayTinh: chongExcelFormulaInjection(mt.maMayTinh ?? mt.taiSan.maTaiSan),
        tenMay: chongExcelFormulaInjection(mt.tenMay),
        hostname: chongExcelFormulaInjection(mt.hostname),
        serialNumber: chongExcelFormulaInjection(mt.taiSan.serialNumber ?? ''),
        maKhoaPhong: chongExcelFormulaInjection(mt.taiSan.khoaPhong?.maKhoaPhong ?? ''),
        tenKhoaPhong: chongExcelFormulaInjection(mt.taiSan.khoaPhong?.tenKhoaPhong ?? ''),
        loaiMay: NHAN_LOAI_MAY_TINH[loaiMay] ?? loaiMay,
        trangThai: NHAN_TRANG_THAI_TAI_SAN[trangThai] ?? trangThai,
        mucDoQuanTrong: NHAN_MUC_DO_QUAN_TRONG[mucDo] ?? mucDo,
        hangSanXuat: chongExcelFormulaInjection(mt.taiSan.hangSanXuat ?? ''),
        model: chongExcelFormulaInjection(mt.taiSan.model ?? ''),
        cpu: chongExcelFormulaInjection(mt.cauHinh?.cpu ?? ''),
        ramGb: mt.cauHinh?.ramGb ?? '',
        loaiOCung: disk0?.loaiOCung ?? '',
        dungLuongOCungGb: disk0?.dungLuongGb ?? '',
        tomTatOCung: chongExcelFormulaInjection(dinhDangTomTatOCung(mt.oCung ?? []) ?? ''),
        heDieuHanh: chongExcelFormulaInjection(mt.cauHinh?.heDieuHanh ?? ''),
        ip: chongExcelFormulaInjection(mt.cardMang?.[0]?.diaChiIp ?? ''),
        mac: chongExcelFormulaInjection(mt.cardMang?.[0]?.diaChiMac ?? ''),
        nguoiSuDung: chongExcelFormulaInjection(mt.taiSan.nguoiSuDung ?? ''),
        hanBaoHanh: hanBh,
      };
    });

    await this.auditLog.ghi({
      nguoiThucHienId: user.id,
      tenNguoiThucHien: user.tenDangNhap,
      hanhDong: 'EXPORT_DU_LIEU_MAY_TINH',
      doiTuong: 'MAY_TINH',
      diaChiIp: context.ip,
      requestId: context.requestId,
      duLieuSau: { dinhDang, soBanGhi: mapped.length },
    });

    if (dinhDang === 'csv') {
      const headers = COT_CHUAN_MAY_TINH.map((c) => c.header);
      const lines = [
        headers.map((h) => maHoaOCsv(h, true)).join(','),
        ...mapped.map((r) =>
          [
            r.maTaiSan,
            r.maMayTinh,
            r.tenMay,
            r.hostname,
            r.serialNumber,
            r.maKhoaPhong,
            r.tenKhoaPhong,
            r.loaiMay,
            r.trangThai,
            r.mucDoQuanTrong,
            r.hangSanXuat,
            r.model,
            r.cpu,
            r.ramGb,
            r.loaiOCung,
            r.dungLuongOCungGb,
            r.tomTatOCung,
            r.heDieuHanh,
            r.ip,
            r.mac,
            r.nguoiSuDung,
            r.hanBaoHanh,
          ]
            .map((cell) => maHoaOCsv(cell, true))
            .join(','),
        ),
      ];
      return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
    }

    const wb = new ExcelJS.Workbook();
    wb.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    wb.created = new Date();

    const ws = wb.addWorksheet('DanhSachMayTinh', {
      views: [{ state: 'frozen', ySplit: 4 }],
      pageSetup: {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        printTitlesRow: '4:4',
      },
    });

    const fontName = 'Arial';
    const thinBorder: Partial<ExcelJS.Borders> = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };

    ws.columns = COT_CHUAN_MAY_TINH.map((c) => ({ key: c.key, width: c.width }));
    const lastColLetter = ws.getColumn(COT_CHUAN_MAY_TINH.length).letter;

    ws.mergeCells(`A1:${lastColLetter}1`);
    const title1 = ws.getCell('A1');
    title1.value = `${TEN_BENH_VIEN} — ${DON_VI_QUAN_LY}`;
    title1.font = { name: fontName, size: 12, bold: true, color: { argb: 'FF0F172A' } };
    title1.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(1).height = 24;

    ws.mergeCells(`A2:${lastColLetter}2`);
    const title2 = ws.getCell('A2');
    const ngayXuat = new Date().toISOString().slice(0, 10);
    title2.value = `DANH SÁCH HỒ SƠ MÁY TÍNH (${mapped.length} thiết bị — Ngày xuất: ${ngayXuat})`;
    title2.font = { name: fontName, size: 15, bold: true, color: { argb: 'FF0F172A' } };
    title2.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(2).height = 28;

    ws.getRow(3).height = 8;

    const headerRow = ws.getRow(4);
    headerRow.height = 32;
    COT_CHUAN_MAY_TINH.forEach((colDef, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = colDef.header;
      cell.font = { name: fontName, size: 11.5, bold: true, color: { argb: 'FF0F172A' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: colDef.batBuoc ? 'FFDCFCE7' : 'FFEFF6FF' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = thinBorder;
    });

    mapped.forEach((item, idx) => {
      const row = ws.getRow(5 + idx);
      const values: Array<string | number> = [
        item.maTaiSan,
        item.maMayTinh,
        item.tenMay,
        item.hostname,
        item.serialNumber,
        item.maKhoaPhong,
        item.tenKhoaPhong,
        item.loaiMay,
        item.trangThai,
        item.mucDoQuanTrong,
        item.hangSanXuat,
        item.model,
        item.cpu,
        item.ramGb,
        item.loaiOCung,
        item.dungLuongOCungGb,
        item.tomTatOCung,
        item.heDieuHanh,
        item.ip,
        item.mac,
        item.nguoiSuDung,
        item.hanBaoHanh,
      ];
      values.forEach((val, cIdx) => {
        const cell = row.getCell(cIdx + 1);
        cell.value = val;
        cell.font = { name: fontName, size: 11 };
        cell.border = thinBorder;
        const isCenter = cIdx === 5 || cIdx === 13 || cIdx === 14 || cIdx === 15 || cIdx === 21;
        cell.alignment = { vertical: 'middle', horizontal: isCenter ? 'center' : 'left' };
      });
      row.height = 25;
    });

    ws.autoFilter = {
      from: { row: 4, column: 1 },
      to: { row: Math.max(4, 4 + mapped.length), column: COT_CHUAN_MAY_TINH.length },
    };

    const out = await wb.xlsx.writeBuffer();
    return Buffer.from(out);
  }
}
