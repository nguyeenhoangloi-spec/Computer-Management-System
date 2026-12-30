import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  MA_VAI_TRO,
  PHAM_VI_DU_LIEU,
  type DongKiemTraNhapDichVuHeThongDto,
  type KetQuaKiemTraNhapDichVuHeThongDto,
  type KetQuaThucHienNhapDichVuHeThongDto,
} from '@qltsbv/types';
import { chongExcelFormulaInjection } from '@qltsbv/validation';
import ExcelJS from 'exceljs';
import { AuditLogService } from '../../common/audit/audit-log.service';
import type { NguoiDungXacThuc } from '../../common/decorators/auth.decorators';
import { kiemTraQuyenTruyCapKhoaPhong } from '../../common/guards/khoa-phong-scope.helper';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CO_CHU_EXCEL,
  FONT_BAO_CAO,
  MAU_EXCEL,
  VIEN_MONG,
  VIEN_TONG_CONG,
  apDungToneO,
  cauHinhInTrangA4Ngang,
  dinhDangDongTieuDeBang,
  dinhDangNgayVn,
  taoPhanChanKyTen,
  taoPhanDauBieuMau,
  tinhChieuCaoDongTuNoiDung,
} from '../../common/utils/bao-cao-excel.util';
import {
  LOI_CONG_THUC_EXCEL_TOKEN,
  boDauChuThuong,
  chuanHoaKhoaCot,
  docGiaTriOExcelChuan,
  giaiMaBufferCsv,
  laBufferZipXlsx,
  phanTichCsvDaBien,
  phanTichNgayThangChuan,
} from '../../common/utils/spreadsheet.util';
import type { RequestAuditContext } from './dich-vu-cntt.service';

const GIOI_HAN_DONG_NHAP = 1000;

interface KhoaPhongRef {
  id: string;
  coSoId: string | null;
  maKhoaPhong: string;
  tenKhoaPhong: string;
  normTen: string;
  normMa: string;
}

interface CotAnhXa {
  displayName?: number;
  username?: number;
  tenDoiTuong?: number;
  licenses?: number;
  mayDangNhap?: number;
  trangThai?: number;
  ngayHetHan?: number;
  ghiChu?: number;
  coCotMatKhau: boolean;
}

interface DongTho {
  soDong: number;
  cells: string[];
  toMauNoiBat: boolean;
}

const ALIAS_COT = {
  displayName: new Set([
    'displayname',
    'khoaphong',
    'tenkhoaphong',
    'donvi',
    'donvisudung',
    'khoa',
    'phong',
    'department',
    'bophan',
  ]),
  username: new Set([
    'username',
    'taikhoan',
    'email',
    'userprincipalname',
    'upn',
    'thongtinquanly',
    'tenmien',
    'account',
    'taikhoanoffice',
    'mabanquyen',
  ]),
  tenDoiTuong: new Set(['tendoituong', 'tenhethong', 'doituong', 'tenhienthi']),
  licenses: new Set([
    'licenses',
    'license',
    'goibanquyen',
    'banquyen',
    'goi',
    'goidichvu',
    'loaibanquyen',
  ]),
  mayDangNhap: new Set([
    'maydangnhap',
    'maytinh',
    'tenmay',
    'mamay',
    'mamaytinh',
    'thietbi',
    'device',
    'computer',
    'pc',
    'hostname',
  ]),
  trangThai: new Set(['trangthai', 'tinhtrang', 'kichhoat', 'dakichhoat', 'status']),
  ngayHetHan: new Set(['ngayhethan', 'hethan', 'hansudung', 'expiry', 'expirationdate']),
  ghiChu: new Set(['ghichu', 'note', 'notes', 'mota', 'comment']),
  password: new Set(['password', 'matkhau', 'pass', 'pwd', 'mk']),
} as const;

const TU_DIEN_TEN_KHOA_VIET_TAT: ReadonlyArray<{ alias: string; keywords: string[] }> = [
  { alias: '3ck', keywords: ['mat', 'tai mui hong', 'rang ham mat'] },
  { alias: 'lien chuyen khoa', keywords: ['mat', 'tai mui hong'] },
  { alias: 'khoa ksnk', keywords: ['kiem soat nhiem khuan'] },
  { alias: 'ksnk', keywords: ['kiem soat nhiem khuan'] },
  { alias: 'khoa noi', keywords: ['noi tong hop'] },
  { alias: 'khoa ngoai', keywords: ['ngoai tong hop'] },
  { alias: 'khoa san', keywords: ['san phu khoa'] },
  { alias: 'khoa cap cuu', keywords: ['cap cuu'] },
  { alias: 'khoa kham benh', keywords: ['kham benh'] },
  { alias: 'khoa tim mach', keywords: ['tim mach'] },
  { alias: 'khoa y hoc co truyen', keywords: ['y hoc co truyen'] },
  { alias: 'khoa ung buou', keywords: ['ung buou'] },
  { alias: 'khoa phau thuat - gay me hoi suc', keywords: ['phau thuat', 'gay me'] },
  { alias: 'don nguyen than nhan tao', keywords: ['than nhan tao'] },
  { alias: 'trung tam tiem chung', keywords: ['tiem chung'] },
  { alias: 'trung tam tham my', keywords: ['tham my'] },
];

function chuanHoaKhoangTrang(raw: string): string {
  return boDauChuThuong(raw)
    .replace(/[^a-z0-9\s-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function laMauToNoiBat(fill: ExcelJS.Fill | undefined): boolean {
  if (!fill || fill.type !== 'pattern' || fill.pattern === 'none') return false;
  const fg = fill.fgColor;
  if (!fg) return false;
  if (typeof fg.argb === 'string') {
    const hex = fg.argb.trim().toUpperCase();
    const rgb = hex.length === 8 ? hex.slice(2) : hex;
    // Bo qua trang, trong suot hoac den mac dinh
    if (!rgb || rgb === 'FFFFFF' || rgb === '000000') return false;
    // Bo qua xam rat nhat (nen xen ke bang thong thuong)
    if (rgb === 'F2F2F2' || rgb === 'F5F5F5' || rgb === 'FAFAFA') return false;
    return true;
  }
  if (typeof fg.theme === 'number') {
    // Theme 0 = trang, 1 = den
    return fg.theme >= 2;
  }
  return false;
}

function kiemTraDongToMauNoiBat(row: ExcelJS.Row, soCot: number): boolean {
  const limit = Math.max(1, Math.min(soCot, 12));
  let soOToMau = 0;
  for (let c = 1; c <= limit; c += 1) {
    const cell = row.getCell(c);
    if (laMauToNoiBat(cell.fill)) {
      soOToMau += 1;
      if (soOToMau >= 2) return true;
    }
  }
  return false;
}

function khopKhoaPhong(tenGoc: string, dsKhoa: ReadonlyArray<KhoaPhongRef>): KhoaPhongRef | null {
  const norm = chuanHoaKhoangTrang(tenGoc);
  if (!norm) return null;

  // 1. Khop chinh xac ten hoac ma khoa phong
  for (const kp of dsKhoa) {
    if (kp.normTen === norm || kp.normMa === norm) return kp;
  }

  // 2. Khop bang tu dien viet tat pho bien cua benh vien
  for (const entry of TU_DIEN_TEN_KHOA_VIET_TAT) {
    if (norm === entry.alias) {
      const matched = dsKhoa.find((kp) =>
        entry.keywords.every((kw) => kp.normTen.includes(kw)),
      );
      if (matched) return matched;
    }
  }

  // 3. Khop mot phan duy nhat (tranh nham lan khi co nhieu khoa trung tu)
  const khopSubstring = dsKhoa.filter(
    (kp) => kp.normTen.includes(norm) || norm.includes(kp.normTen),
  );
  if (khopSubstring.length === 1) {
    return khopSubstring[0] ?? null;
  }

  return null;
}

function phanTichTrangThaiVaGhiChu(params: {
  trangThaiRaw: string;
  ghiChuRaw: string;
  mayDangNhap: string | null;
  toMauNoiBat: boolean;
}): { daKichHoat: boolean; ghiChuSach: string | null } {
  const ghiChuTrim = params.ghiChuRaw.trim();
  const ghiChuNorm = chuanHoaKhoangTrang(ghiChuTrim);
  const trangThaiNorm = chuanHoaKhoangTrang(params.trangThaiRaw);

  const laChuTrong =
    ghiChuNorm === 'trong' ||
    ghiChuNorm === 'chua dung' ||
    ghiChuNorm === 'chua su dung' ||
    ghiChuNorm === 'chua cap' ||
    ghiChuNorm === 'chua kich hoat';

  // Lam sach ky tu tick "x" o dau ghi chu (giu nguyen phan thong tin phia sau nhu "KSP 05", "(Kim Hen)", "Quay02")
  let ghiChuSach: string | null = ghiChuTrim || null;
  if (ghiChuTrim) {
    if (/^x$/i.test(ghiChuTrim) || laChuTrong) {
      ghiChuSach = null;
    } else if (/^x[\s\-:]+(.+)$/i.test(ghiChuTrim)) {
      ghiChuSach = ghiChuTrim.replace(/^x[\s\-:]+/i, '').trim() || null;
    }
  }

  if (trangThaiNorm) {
    if (
      trangThaiNorm.includes('dang dung') ||
      trangThaiNorm.includes('dang su dung') ||
      trangThaiNorm.includes('dang hoat dong') ||
      trangThaiNorm.includes('da kich hoat') ||
      trangThaiNorm === 'active' ||
      trangThaiNorm === 'true' ||
      trangThaiNorm === '1' ||
      trangThaiNorm === 'x'
    ) {
      return { daKichHoat: true, ghiChuSach };
    }
    if (
      trangThaiNorm.includes('trong') ||
      trangThaiNorm.includes('chua') ||
      trangThaiNorm === 'inactive' ||
      trangThaiNorm === 'false' ||
      trangThaiNorm === '0'
    ) {
      return { daKichHoat: false, ghiChuSach };
    }
  }

  if (laChuTrong) {
    return { daKichHoat: false, ghiChuSach };
  }

  const daKichHoat = Boolean(params.toMauNoiBat || params.mayDangNhap || ghiChuTrim);
  return { daKichHoat, ghiChuSach };
}

function taoTenDoiTuongTuDong(username: string, mayDangNhap: string | null): string {
  const localPart = username.includes('@') ? username.split('@')[0]?.trim() || username : username;
  if (mayDangNhap) {
    return `${localPart} · ${mayDangNhap}`.slice(0, 240);
  }
  return localPart.slice(0, 240);
}

function parseGiaTriTruongJson(raw: Prisma.JsonValue | null | undefined): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim()) {
      out[k] = v.trim();
    }
  }
  return out;
}

function dateToIso(d: Date | null | undefined): string | null {
  if (!d || Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function dinhDangNgayXuatExcel(d: Date | null | undefined): string {
  const iso = dateToIso(d);
  if (!iso) return '';
  const [nam, thang, ngay] = iso.split('-');
  return nam && thang && ngay ? `${ngay}/${thang}/${nam}` : iso;
}

function layNgayHomNayVietnamIso(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}

function taoSlugTepAnToan(raw: string): string {
  return (
    boDauChuThuong(raw)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'dich-vu-khoa'
  );
}

interface BanGhiHeThongHienCo {
  id: string;
  khoaPhongId: string | null;
  donViSuDung: string;
  ngayBatDau: Date | null;
  ngayHetHan: Date | null;
  giaTriTruong: Prisma.JsonValue;
  khoaPhong: { id: string; coSoId: string | null; tenKhoaPhong: string } | null;
}

function kiemTraQuyenGhiDeBanGhiHienCo(
  actor: NguoiDungXacThuc,
  toanVien: boolean,
  existing: BanGhiHeThongHienCo,
): string | null {
  if (toanVien) return null;
  if (!existing.khoaPhongId) {
    return 'Bạn không có quyền ghi đè tài khoản dịch vụ thuộc phạm vi Toàn bệnh viện.';
  }
  try {
    kiemTraQuyenTruyCapKhoaPhong(
      actor,
      existing.khoaPhongId,
      existing.khoaPhong?.coSoId ?? null,
      existing.khoaPhong?.tenKhoaPhong ?? existing.donViSuDung,
    );
    return null;
  } catch (err) {
    return err instanceof ForbiddenException
      ? err.message
      : `Tài khoản đã tồn tại ở đơn vị ngoài phạm vi phụ trách (${existing.khoaPhong?.tenKhoaPhong ?? existing.donViSuDung}).`;
  }
}

function laDongChanTrangDichVu(cells: string[]): boolean {
  const nonEmpty = cells.map((c) => c.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return true;
  const firstNorm = boDauChuThuong(nonEmpty[0]!);
  return (
    firstNorm.startsWith('tong cong') ||
    firstNorm.startsWith('can tho, ngay') ||
    firstNorm.startsWith('nguoi lap') ||
    firstNorm.startsWith('truong phong') ||
    firstNorm.startsWith('(ky ')
  );
}

@Injectable()
export class DichVuHeThongExcelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private laRootHoacToanVien(actor: NguoiDungXacThuc): boolean {
    return (
      actor.vaiTro.some((v) => v.maVaiTro === MA_VAI_TRO.ROOT) ||
      actor.phamViDuLieu === PHAM_VI_DU_LIEU.TOAN_BENH_VIEN
    );
  }

  private async layDanhMucDichVu(danhMucDichVuId?: string, choPhepTamNgung = false) {
    if (danhMucDichVuId) {
      const dm = await this.prisma.danhMucDichVuCntt.findFirst({
        where: { id: danhMucDichVuId, ngayLuuTru: null },
      });
      if (!dm) {
        throw new NotFoundException('Không tìm thấy loại dịch vụ đã chọn.');
      }
      if (!choPhepTamNgung && dm.dangSuDung === false) {
        throw new BadRequestException('Loại dịch vụ đã chọn hiện đang tạm ngưng sử dụng.');
      }
      return dm;
    }

    const office = await this.prisma.danhMucDichVuCntt.findFirst({
      where: {
        maKhoa: 'MICROSOFT_OFFICE',
        ngayLuuTru: null,
        ...(choPhepTamNgung ? {} : { dangSuDung: true }),
      },
    });
    if (office) return office;

    const first = await this.prisma.danhMucDichVuCntt.findFirst({
      where: { ngayLuuTru: null, ...(choPhepTamNgung ? {} : { dangSuDung: true }) },
      orderBy: [{ thuTu: 'asc' }, { ngayTao: 'asc' }],
    });
    if (!first) {
      throw new NotFoundException('Chưa có danh mục dịch vụ CNTT nào trong hệ thống.');
    }
    return first;
  }

  private async docBangTinh(
    buffer: Buffer,
    fileName: string,
  ): Promise<{ cot: CotAnhXa; dongList: DongTho[] }> {
    const isCsv = fileName.toLowerCase().endsWith('.csv');
    const rawRows: DongTho[] = [];

    if (isCsv) {
      const text = giaiMaBufferCsv(buffer);
      const matrix = phanTichCsvDaBien(text);
      matrix.forEach((cells, idx) => {
        if (cells.some((c) => c.trim().length > 0)) {
          rawRows.push({ soDong: idx + 1, cells, toMauNoiBat: false });
        }
      });
    } else {
      if (!laBufferZipXlsx(buffer)) {
        throw new BadRequestException(
          'Tệp không phải định dạng Excel (.xlsx) hợp lệ. Vui lòng kiểm tra lại tệp tải lên.',
        );
      }
      const workbook = new ExcelJS.Workbook();
      try {
        await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]);
      } catch {
        throw new BadRequestException(
          'Không thể đọc nội dung tệp Excel (.xlsx). Vui lòng lưu lại bằng Excel chuẩn và thử lại.',
        );
      }
      const sheet = workbook.worksheets[0];
      if (!sheet) {
        throw new BadRequestException('Tệp Excel không có trang tính (sheet) nào.');
      }

      const maxCols = Math.min(Math.max(sheet.columnCount, 12), 40);
      sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        const cells: string[] = [];
        for (let c = 1; c <= maxCols; c += 1) {
          cells.push(docGiaTriOExcelChuan(row.getCell(c).value));
        }
        if (cells.some((val) => val.trim().length > 0)) {
          rawRows.push({
            soDong: rowNumber,
            cells,
            toMauNoiBat: kiemTraDongToMauNoiBat(row, maxCols),
          });
        }
      });
    }

    if (rawRows.length < 2) {
      throw new BadRequestException('Tệp cần có ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu.');
    }

    // Tim dong tieu de trong 10 dong dau (ho tro file co tieu de benh vien o dong 1-3)
    let headerRowIdx = -1;
    let cot: CotAnhXa = { coCotMatKhau: false };

    const scanLimit = Math.min(rawRows.length, 10);
    for (let i = 0; i < scanLimit; i += 1) {
      const candidate = rawRows[i]!;
      const mapped: CotAnhXa = { coCotMatKhau: false };
      candidate.cells.forEach((rawHeader, colIdx) => {
        const key = chuanHoaKhoaCot(rawHeader);
        if (!key) return;
        if (ALIAS_COT.password.has(key)) {
          // Tuyet doi bo qua cot mat khau — khong luu chi so cot de doc gia tri
          mapped.coCotMatKhau = true;
          return;
        }
        if (mapped.displayName === undefined && ALIAS_COT.displayName.has(key)) {
          mapped.displayName = colIdx;
        } else if (mapped.username === undefined && ALIAS_COT.username.has(key)) {
          mapped.username = colIdx;
        } else if (mapped.tenDoiTuong === undefined && ALIAS_COT.tenDoiTuong.has(key)) {
          mapped.tenDoiTuong = colIdx;
        } else if (mapped.licenses === undefined && ALIAS_COT.licenses.has(key)) {
          mapped.licenses = colIdx;
        } else if (mapped.mayDangNhap === undefined && ALIAS_COT.mayDangNhap.has(key)) {
          mapped.mayDangNhap = colIdx;
        } else if (mapped.trangThai === undefined && ALIAS_COT.trangThai.has(key)) {
          mapped.trangThai = colIdx;
        } else if (mapped.ngayHetHan === undefined && ALIAS_COT.ngayHetHan.has(key)) {
          mapped.ngayHetHan = colIdx;
        } else if (mapped.ghiChu === undefined && ALIAS_COT.ghiChu.has(key)) {
          mapped.ghiChu = colIdx;
        }
      });

      if (mapped.username !== undefined) {
        headerRowIdx = i;
        cot = mapped;
        break;
      }
    }

    if (headerRowIdx === -1 || cot.username === undefined) {
      throw new BadRequestException(
        'Không tìm thấy cột Tài khoản / Username trong 10 dòng đầu. Hãy dùng tệp mẫu hoặc đặt tiêu đề cột là "Username" / "Tài khoản".',
      );
    }

    const headerRow = rawRows[headerRowIdx]!;
    const passwordColIndices = new Set<number>();
    headerRow.cells.forEach((rawHeader, colIdx) => {
      if (ALIAS_COT.password.has(chuanHoaKhoaCot(rawHeader))) {
        passwordColIndices.add(colIdx);
      }
    });

    const dongList = rawRows.slice(headerRowIdx + 1).map((row) =>
      passwordColIndices.size === 0
        ? row
        : {
            ...row,
            cells: row.cells.map((val, idx) => (passwordColIndices.has(idx) ? '' : val)),
          },
    );
    if (dongList.length === 0) {
      throw new BadRequestException('Không có dòng dữ liệu nào phía dưới dòng tiêu đề.');
    }
    if (dongList.length > GIOI_HAN_DONG_NHAP) {
      throw new BadRequestException(
        `Tệp vượt quá giới hạn ${GIOI_HAN_DONG_NHAP.toLocaleString('vi-VN')} dòng mỗi lần nhập. Vui lòng tách nhỏ tệp.`,
      );
    }

    return { cot, dongList };
  }

  private async phanTichDuLieuNhap(
    buffer: Buffer,
    fileName: string,
    danhMucDichVuId: string | undefined,
    actor: NguoiDungXacThuc,
  ): Promise<{
    danhMuc: { id: string; tenDichVu: string; maKhoa: string; nguoiPhuTrachMacDinh: string | null; emailThongBaoMacDinh: string[] };
    ketQua: KetQuaKiemTraNhapDichVuHeThongDto;
  }> {
    const danhMuc = await this.layDanhMucDichVu(danhMucDichVuId);
    const { cot, dongList } = await this.docBangTinh(buffer, fileName);

    const [khoaPhongRows, hienCoRows] = await Promise.all([
      this.prisma.khoaPhong.findMany({
        where: { ngayLuuTru: null },
        select: { id: true, coSoId: true, maKhoaPhong: true, tenKhoaPhong: true },
      }),
      this.prisma.dichVuHeThongCntt.findMany({
        where: { danhMucDichVuId: danhMuc.id, ngayLuuTru: null },
        select: {
          id: true,
          thongTinQuanLy: true,
          khoaPhongId: true,
          donViSuDung: true,
          ngayBatDau: true,
          ngayHetHan: true,
          giaTriTruong: true,
          khoaPhong: {
            select: { id: true, coSoId: true, tenKhoaPhong: true },
          },
        },
      }),
    ]);

    const dsKhoa: KhoaPhongRef[] = khoaPhongRows.map((k) => ({
      id: k.id,
      coSoId: k.coSoId,
      maKhoaPhong: k.maKhoaPhong,
      tenKhoaPhong: k.tenKhoaPhong,
      normTen: chuanHoaKhoangTrang(k.tenKhoaPhong),
      normMa: chuanHoaKhoangTrang(k.maKhoaPhong),
    }));

    const hienCoByKey = new Map<string, BanGhiHeThongHienCo>();
    for (const row of hienCoRows) {
      const k = row.thongTinQuanLy.trim().toLowerCase();
      if (k && !hienCoByKey.has(k)) {
        hienCoByKey.set(k, {
          id: row.id,
          khoaPhongId: row.khoaPhongId,
          donViSuDung: row.donViSuDung,
          ngayBatDau: row.ngayBatDau ?? null,
          ngayHetHan: row.ngayHetHan ?? null,
          giaTriTruong: row.giaTriTruong,
          khoaPhong: row.khoaPhong ?? null,
        });
      }
    }

    const seenInFile = new Map<string, number>();
    const danhSachXemTruoc: DongKiemTraNhapDichVuHeThongDto[] = [];
    let soTaoMoi = 0;
    let soCapNhat = 0;
    let soLoi = 0;
    let soChuaKhopKhoa = 0;
    const toanVien = this.laRootHoacToanVien(actor);

    const layO = (cells: string[], idx: number | undefined): string => {
      if (idx === undefined) return '';
      return (cells[idx] ?? '').trim();
    };

    for (const dong of dongList) {
      if (laDongChanTrangDichVu(dong.cells)) {
        break;
      }
      const loi: string[] = [];
      const canhBao: string[] = [];

      const layOSach = (raw: string): string =>
        raw === LOI_CONG_THUC_EXCEL_TOKEN ? '' : raw;

      const tenKhoaTho = layO(dong.cells, cot.displayName);
      const usernameTho = layO(dong.cells, cot.username);
      const tenDoiTuongTho = layO(dong.cells, cot.tenDoiTuong);
      const licensesTho = layO(dong.cells, cot.licenses);
      const mayDangNhapTho = layO(dong.cells, cot.mayDangNhap);
      const trangThaiTho = layO(dong.cells, cot.trangThai);
      const ngayHetHanTho = layO(dong.cells, cot.ngayHetHan);
      const ghiChuTho = layO(dong.cells, cot.ghiChu);

      if (
        [
          tenKhoaTho,
          usernameTho,
          tenDoiTuongTho,
          licensesTho,
          mayDangNhapTho,
          trangThaiTho,
          ngayHetHanTho,
          ghiChuTho,
        ].some((val) => val === LOI_CONG_THUC_EXCEL_TOKEN)
      ) {
        loi.push('Dòng chứa lỗi công thức Excel (#REF!, #DIV/0!, #VALUE!, #N/A).');
      }

      const tenKhoaGoc = layOSach(tenKhoaTho);
      const usernameRaw = layOSach(usernameTho);
      const tenDoiTuongRaw = layOSach(tenDoiTuongTho);
      const licensesRaw = layOSach(licensesTho);
      const mayDangNhapRaw = layOSach(mayDangNhapTho);
      const trangThaiRaw = layOSach(trangThaiTho);
      const ngayHetHanRaw = layOSach(ngayHetHanTho);
      const ghiChuRaw = layOSach(ghiChuTho);

      if (!usernameRaw) {
        loi.push('Thiếu tài khoản / thông tin quản lý (Username).');
      } else if (usernameRaw.length > 400) {
        loi.push('Tài khoản vượt quá 400 ký tự.');
      }

      const mayDangNhap = mayDangNhapRaw ? mayDangNhapRaw.slice(0, 400) : null;
      const goiBanQuyen = licensesRaw ? licensesRaw.slice(0, 400) : null;

      let ngayHetHan: string | null = null;
      if (ngayHetHanRaw) {
        const parsedDate = phanTichNgayThangChuan(ngayHetHanRaw, 'Ngày hết hạn');
        if (!parsedDate.hopLe) {
          loi.push(parsedDate.lyDo);
        } else {
          ngayHetHan = parsedDate.isoDate;
        }
      }

      const { daKichHoat, ghiChuSach } = phanTichTrangThaiVaGhiChu({
        trangThaiRaw,
        ghiChuRaw,
        mayDangNhap,
        toMauNoiBat: dong.toMauNoiBat,
      });

      const khoaKhop = tenKhoaGoc ? khopKhoaPhong(tenKhoaGoc, dsKhoa) : null;
      let khoaPhongId: string | null = null;
      let donViSuDung = (tenKhoaGoc || 'Toàn bệnh viện').slice(0, 200);
      let daKhopKhoa = false;

      if (khoaKhop) {
        khoaPhongId = khoaKhop.id;
        donViSuDung = khoaKhop.tenKhoaPhong;
        daKhopKhoa = true;
        try {
          kiemTraQuyenTruyCapKhoaPhong(actor, khoaKhop.id, khoaKhop.coSoId, khoaKhop.tenKhoaPhong);
        } catch (err) {
          loi.push(
            err instanceof ForbiddenException
              ? err.message
              : `Bạn không có quyền ghi dữ liệu cho ${khoaKhop.tenKhoaPhong}.`,
          );
        }
      } else {
        soChuaKhopKhoa += 1;
        if (tenKhoaGoc) {
          canhBao.push(`Chưa khớp danh mục khoa phòng (“${tenKhoaGoc}”), sẽ lưu theo tên đơn vị gốc.`);
        }
        if (!toanVien) {
          loi.push('Tài khoản phạm vi khoa phòng chỉ được nhập cho khoa đã khớp trong quyền phụ trách.');
        }
      }

      const usernameKey = usernameRaw.toLowerCase();
      if (usernameKey) {
        const prevRow = seenInFile.get(usernameKey);
        if (prevRow !== undefined) {
          loi.push(`Trùng tài khoản với dòng ${prevRow} trong cùng tệp.`);
        } else {
          seenInFile.set(usernameKey, dong.soDong);
        }
      }

      const banGhiHienCo = usernameKey ? hienCoByKey.get(usernameKey) : undefined;
      if (banGhiHienCo) {
        const loiQuyenHienCo = kiemTraQuyenGhiDeBanGhiHienCo(actor, toanVien, banGhiHienCo);
        if (loiQuyenHienCo) {
          loi.push(loiQuyenHienCo);
        }
        const existingBatDauIso = dateToIso(banGhiHienCo.ngayBatDau);
        if (existingBatDauIso && ngayHetHan && ngayHetHan < existingBatDauIso) {
          loi.push(
            `Ngày hết hạn (${ngayHetHan}) phải sau hoặc bằng ngày bắt đầu hiện tại (${existingBatDauIso}).`,
          );
        }
      }

      const tenDoiTuong = (
        tenDoiTuongRaw ||
        (usernameRaw ? taoTenDoiTuongTuDong(usernameRaw, mayDangNhap) : `Dòng ${dong.soDong}`)
      ).slice(0, 240);

      const trangThai =
        loi.length > 0 ? 'LOI' : banGhiHienCo ? 'CAP_NHAT' : 'TAO_MOI';

      if (trangThai === 'LOI') soLoi += 1;
      else if (trangThai === 'CAP_NHAT') soCapNhat += 1;
      else soTaoMoi += 1;

      danhSachXemTruoc.push({
        soDong: dong.soDong,
        tenKhoaGoc,
        khoaPhongId,
        donViSuDung,
        daKhopKhoa,
        tenDoiTuong,
        thongTinQuanLy: usernameRaw,
        goiBanQuyen,
        mayDangNhap,
        daKichHoat,
        ngayHetHan,
        ghiChu: ghiChuSach ? ghiChuSach.slice(0, 2000) : null,
        trangThai,
        canhBao,
        loi,
        banGhiHienCoId: banGhiHienCo?.id ?? null,
      });
    }

    return {
      danhMuc,
      ketQua: {
        danhMucDichVuId: danhMuc.id,
        tenDichVu: danhMuc.tenDichVu,
        tongDong: danhSachXemTruoc.length,
        soTaoMoi,
        soCapNhat,
        soLoi,
        soChuaKhopKhoa,
        daBoQuaCotMatKhau: cot.coCotMatKhau,
        danhSachXemTruoc,
      },
    };
  }

  async kiemTraNhapExcel(
    buffer: Buffer,
    fileName: string,
    danhMucDichVuId: string | undefined,
    actor: NguoiDungXacThuc,
  ): Promise<KetQuaKiemTraNhapDichVuHeThongDto> {
    const { ketQua } = await this.phanTichDuLieuNhap(buffer, fileName, danhMucDichVuId, actor);
    return ketQua;
  }

  async thucHienNhapExcel(
    buffer: Buffer,
    fileName: string,
    danhMucDichVuId: string | undefined,
    ghiDeTrungLap: boolean,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<KetQuaThucHienNhapDichVuHeThongDto> {
    const { danhMuc, ketQua } = await this.phanTichDuLieuNhap(
      buffer,
      fileName,
      danhMucDichVuId,
      actor,
    );

    const hopLeList = ketQua.danhSachXemTruoc.filter((d) => d.trangThai !== 'LOI');
    const loiBanDau = ketQua.danhSachXemTruoc
      .filter((d) => d.trangThai === 'LOI')
      .map((d) => ({
        soDong: d.soDong,
        thongTinQuanLy: d.thongTinQuanLy || `Dòng ${d.soDong}`,
        lyDo: d.loi.join(' '),
      }));

    let daTaoMoi = 0;
    let daCapNhat = 0;
    let boQua = 0;

    if (hopLeList.length > 0) {
      const existingIds = hopLeList
        .map((d) => d.banGhiHienCoId)
        .filter((id): id is string => Boolean(id));
      const existingRows =
        existingIds.length > 0
          ? await this.prisma.dichVuHeThongCntt.findMany({
              where: { id: { in: existingIds } },
              select: {
                id: true,
                khoaPhongId: true,
                donViSuDung: true,
                ngayBatDau: true,
                ngayHetHan: true,
                giaTriTruong: true,
                khoaPhong: {
                  select: { id: true, coSoId: true, tenKhoaPhong: true },
                },
              },
            })
          : [];
      const existingRowMap = new Map<string, BanGhiHeThongHienCo>(
        existingRows.map((r) => [
          r.id,
          {
            id: r.id,
            khoaPhongId: r.khoaPhongId,
            donViSuDung: r.donViSuDung,
            ngayBatDau: r.ngayBatDau ?? null,
            ngayHetHan: r.ngayHetHan ?? null,
            giaTriTruong: r.giaTriTruong,
            khoaPhong: r.khoaPhong ?? null,
          },
        ]),
      );
      const toanVien = this.laRootHoacToanVien(actor);
      const todayDate = new Date(`${layNgayHomNayVietnamIso()}T00:00:00.000Z`);

      await this.prisma.$transaction(async (tx) => {
        for (const item of hopLeList) {
          if (item.trangThai === 'CAP_NHAT' && item.banGhiHienCoId) {
            if (!ghiDeTrungLap) {
              boQua += 1;
              continue;
            }
            const existingRow = existingRowMap.get(item.banGhiHienCoId);
            if (!existingRow) {
              boQua += 1;
              continue;
            }
            // Chốt chặn TOCTOU lớp 2 ngay trong giao dịch ghi CSDL
            const loiQuyen = kiemTraQuyenGhiDeBanGhiHienCo(actor, toanVien, existingRow);
            if (loiQuyen) {
              loiBanDau.push({
                soDong: item.soDong,
                thongTinQuanLy: item.thongTinQuanLy,
                lyDo: loiQuyen,
              });
              continue;
            }
            const existingBatDauIso = dateToIso(existingRow.ngayBatDau);
            if (existingBatDauIso && item.ngayHetHan && item.ngayHetHan < existingBatDauIso) {
              loiBanDau.push({
                soDong: item.soDong,
                thongTinQuanLy: item.thongTinQuanLy,
                lyDo: `Ngày hết hạn (${item.ngayHetHan}) phải sau hoặc bằng ngày bắt đầu hiện tại (${existingBatDauIso}).`,
              });
              continue;
            }

            const nextTruong: Record<string, string> = {
              ...parseGiaTriTruongJson(existingRow.giaTriTruong),
            };
            if (item.goiBanQuyen) nextTruong['goiBanQuyen'] = item.goiBanQuyen;
            if (item.mayDangNhap) nextTruong['mayDangNhap'] = item.mayDangNhap;
            else delete nextTruong['mayDangNhap'];

            const oldHanIso = dateToIso(existingRow.ngayHetHan);
            const nextHanDate = item.ngayHetHan
              ? new Date(`${item.ngayHetHan}T00:00:00.000Z`)
              : null;
            if (oldHanIso && item.ngayHetHan && item.ngayHetHan > oldHanIso && nextHanDate) {
              await tx.lichSuGiaHanDichVu.create({
                data: {
                  dichVuHeThongId: item.banGhiHienCoId,
                  ngayGiaHan: todayDate,
                  hanCu: existingRow.ngayHetHan,
                  hanMoi: nextHanDate,
                  nguoiThucHien: actor.hoTen,
                  nguoiThucHienId: actor.id,
                  ghiChu: 'Cập nhật gia hạn từ tệp nhập Excel.',
                },
              });
            }

            await tx.dichVuHeThongCntt.update({
              where: { id: item.banGhiHienCoId },
              data: {
                khoaPhongId: item.khoaPhongId,
                donViSuDung: item.donViSuDung,
                tenDoiTuong: item.tenDoiTuong,
                chiTietPhu: item.mayDangNhap,
                daKichHoat: item.daKichHoat,
                ...(nextHanDate ? { ngayHetHan: nextHanDate } : {}),
                giaTriTruong: nextTruong as unknown as Prisma.InputJsonValue,
                ghiChu: item.ghiChu,
              },
            });
            daCapNhat += 1;
          } else {
            const giaTriTruong: Record<string, string> = {};
            if (item.goiBanQuyen) giaTriTruong['goiBanQuyen'] = item.goiBanQuyen;
            if (item.mayDangNhap) giaTriTruong['mayDangNhap'] = item.mayDangNhap;

            await tx.dichVuHeThongCntt.create({
              data: {
                danhMucDichVuId: danhMuc.id,
                khoaPhongId: item.khoaPhongId,
                donViSuDung: item.donViSuDung,
                tenDoiTuong: item.tenDoiTuong,
                thongTinQuanLy: item.thongTinQuanLy,
                chiTietPhu: item.mayDangNhap,
                daKichHoat: item.daKichHoat,
                ngayHetHan: item.ngayHetHan ? new Date(`${item.ngayHetHan}T00:00:00.000Z`) : null,
                nguoiPhuTrach: danhMuc.nguoiPhuTrachMacDinh ?? '',
                emailThongBao: danhMuc.emailThongBaoMacDinh ?? [],
                giaTriTruong: giaTriTruong as unknown as Prisma.InputJsonValue,
                ghiChu: item.ghiChu,
              },
            });
            daTaoMoi += 1;
          }
        }
      });
    }

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'NHAP_EXCEL_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      doiTuongId: danhMuc.id,
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        tenDichVu: danhMuc.tenDichVu,
        daTaoMoi,
        daCapNhat,
        boQua,
        thatBai: loiBanDau.length,
        daBoQuaCotMatKhau: ketQua.daBoQuaCotMatKhau,
      },
    });

    return {
      danhMucDichVuId: danhMuc.id,
      tenDichVu: danhMuc.tenDichVu,
      daTaoMoi,
      daCapNhat,
      boQua,
      thatBai: loiBanDau.length,
      daBoQuaCotMatKhau: ketQua.daBoQuaCotMatKhau,
      chiTietLoi: loiBanDau,
    };
  }

  async xuatExcel(
    danhMucDichVuId: string | undefined,
    actor: NguoiDungXacThuc,
    ctx: RequestAuditContext,
  ): Promise<{ buffer: Buffer; fileName: string }> {
    const danhMuc = danhMucDichVuId
      ? await this.layDanhMucDichVu(danhMucDichVuId, true)
      : null;
    const toanVien = this.laRootHoacToanVien(actor);

    const scopeWhere: Prisma.DichVuHeThongCnttWhereInput = toanVien
      ? {}
      : actor.phamViDuLieu === PHAM_VI_DU_LIEU.THEO_CO_SO
        ? { khoaPhong: { coSoId: { in: actor.coSoIds } } }
        : { khoaPhongId: { in: actor.khoaPhongIds } };

    const rows = await this.prisma.dichVuHeThongCntt.findMany({
      where: {
        ...(danhMuc
          ? { danhMucDichVuId: danhMuc.id }
          : { danhMucDichVu: { ngayLuuTru: null } }),
        ngayLuuTru: null,
        ...scopeWhere,
      },
      include: {
        khoaPhong: {
          select: { id: true, coSoId: true, tenKhoaPhong: true },
        },
        danhMucDichVu: {
          select: { tenDichVu: true },
        },
      },
      orderBy: [{ donViSuDung: 'asc' }, { thongTinQuanLy: 'asc' }],
    });

    const ngayIso = layNgayHomNayVietnamIso();
    const tenMoTa = danhMuc ? danhMuc.tenDichVu : 'Tất cả dịch vụ khoa phòng';
    const slug = danhMuc ? taoSlugTepAnToan(danhMuc.tenDichVu) : 'tat-ca';
    const fileName = `dich-vu-khoa-${slug}-${ngayIso}.xlsx`;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    workbook.created = new Date();

    const cols = [
      { header: 'STT', width: 7, align: 'center' as const },
      ...(danhMuc ? [] : [{ header: 'Loại dịch vụ', width: 25, align: 'left' as const }]),
      { header: 'Display name', width: 32, align: 'left' as const },
      { header: 'Username', width: 36, align: 'left' as const },
      { header: 'Tên đối tượng', width: 27, align: 'left' as const },
      { header: 'Licenses', width: 36, align: 'left' as const },
      { header: 'Trạng thái', width: 16, align: 'center' as const },
      { header: 'Máy đăng nhập', width: 18, align: 'center' as const },
      { header: 'Ngày hết hạn', width: 16, align: 'center' as const },
      { header: 'Ghi chú', width: 27, align: 'left' as const },
    ];
    const colWidths = cols.map((c) => c.width);
    const soCot = cols.length;
    const statusColNum = danhMuc ? 6 : 7;

    const ws = workbook.addWorksheet('Tai khoan khoa phong');
    ws.columns = cols.map((c) => ({ width: c.width }));

    const nguoiLap = actor.hoTen?.trim() || actor.tenDangNhap;
    const soDangDung = rows.filter((r) => r.daKichHoat).length;
    const headerRowNum = taoPhanDauBieuMau(ws, {
      soCot,
      tieuDeChinh: danhMuc
        ? `DANH SÁCH TÀI KHOẢN DÙNG CHUNG KHOA / PHÒNG — ${danhMuc.tenDichVu.toUpperCase()}`
        : 'DANH SÁCH TÀI KHOẢN VÀ DỊCH VỤ DÙNG CHUNG KHOA / PHÒNG',
      dongPhu: `Tổng số: ${rows.length} tài khoản (${soDangDung} đang dùng · ${rows.length - soDangDung} còn trống)  |  Ngày lập: ${dinhDangNgayVn(ngayIso)}  |  Người lập: ${nguoiLap}`,
    });

    dinhDangDongTieuDeBang(ws, headerRowNum, cols.map((c) => c.header), 36);

    let r = headerRowNum + 1;
    rows.forEach((row, idx) => {
      const truong = parseGiaTriTruongJson(row.giaTriTruong);
      const tenKhoa = row.khoaPhong?.tenKhoaPhong ?? row.donViSuDung;
      const mayDangNhap = truong['mayDangNhap'] ?? row.chiTietPhu ?? '';
      const goiBanQuyen = truong['goiBanQuyen'] ?? '';
      const tenLoaiDv =
        (row as { danhMucDichVu?: { tenDichVu?: string } | null }).danhMucDichVu?.tenDichVu ?? '';

      const values: Array<string | number> = [
        idx + 1,
        ...(danhMuc ? [] : [chongExcelFormulaInjection(tenLoaiDv)]),
        chongExcelFormulaInjection(tenKhoa),
        chongExcelFormulaInjection(row.thongTinQuanLy),
        chongExcelFormulaInjection(row.tenDoiTuong ?? ''),
        chongExcelFormulaInjection(goiBanQuyen),
        row.daKichHoat ? 'Đang dùng' : 'Còn trống',
        chongExcelFormulaInjection(mayDangNhap),
        chongExcelFormulaInjection(dinhDangNgayXuatExcel(row.ngayHetHan)),
        chongExcelFormulaInjection(row.ghiChu ?? ''),
      ];

      const excelRow = ws.getRow(r);
      const isAlt = idx % 2 === 1;
      values.forEach((val, cIdx) => {
        const cell = excelRow.getCell(cIdx + 1);
        cell.value = val;
        cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu, color: { argb: MAU_EXCEL.textPrimary } };
        cell.alignment = { vertical: 'middle', horizontal: cols[cIdx]!.align, wrapText: true };
        cell.border = VIEN_MONG;
        if (isAlt) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.zebraBg } };
        }
      });
      apDungToneO(excelRow.getCell(statusColNum), row.daKichHoat ? 'ok' : 'warn');
      excelRow.height = tinhChieuCaoDongTuNoiDung(values, colWidths, 28);
      r += 1;
    });

    // Dòng TỔNG CỘNG + khung ký tên chuẩn hành chính (tự động bỏ qua khi nhập ngược lại)
    ws.mergeCells(r, 1, r, Math.min(4, soCot));
    const totalRow = ws.getRow(r);
    totalRow.getCell(1).value = `TỔNG CỘNG: ${rows.length} tài khoản (${soDangDung} đang dùng · ${rows.length - soDangDung} còn trống)`;
    totalRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    for (let c = 1; c <= soCot; c += 1) {
      const cell = totalRow.getCell(c);
      cell.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tongCong, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAU_EXCEL.totalBg } };
      cell.border = VIEN_TONG_CONG;
    }
    totalRow.height = 31;
    r += 1;

    taoPhanChanKyTen(ws, r, { soCot, ngayIso, nguoiLap });
    cauHinhInTrangA4Ngang(ws, {
      dongTieuDeLap: `${headerRowNum}:${headerRowNum}`,
      dongCoDinh: headerRowNum,
    });

    await this.auditLog.ghi({
      nguoiThucHienId: actor.id,
      tenNguoiThucHien: actor.hoTen,
      hanhDong: 'XUAT_EXCEL_DICH_VU_HE_THONG',
      doiTuong: 'DICH_VU_HE_THONG_CNTT',
      ...(danhMuc ? { doiTuongId: danhMuc.id } : {}),
      diaChiIp: ctx.ip,
      requestId: ctx.requestId,
      duLieuSau: {
        tenDichVu: tenMoTa,
        soBanGhi: rows.length,
        filename: fileName,
      },
    });

    const arrBuf = await workbook.xlsx.writeBuffer();
    return { buffer: Buffer.from(arrBuf), fileName };
  }

  async taoFileMau(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'QLHT-IT - Phòng Công nghệ thông tin';
    workbook.created = new Date();

    const ws = workbook.addWorksheet('Tai khoan khoa phong');
    ws.columns = [
      { header: 'Display name', key: 'displayName', width: 28 },
      { header: 'Username', key: 'username', width: 34 },
      { header: 'Licenses', key: 'licenses', width: 42 },
      { header: 'Trạng thái', key: 'trangThai', width: 16 },
      { header: 'Máy đăng nhập', key: 'mayDangNhap', width: 18 },
      { header: 'Ngày hết hạn', key: 'ngayHetHan', width: 16 },
      { header: 'Ghi chú', key: 'ghiChu', width: 26 },
    ];

    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0E6B45' },
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
    headerRow.height = 24;

    const samples = [
      {
        displayName: 'Khoa Khám bệnh',
        username: 'khoakhambenh01@donvi.vn',
        licenses: 'Office 365 A3 for students use benefit',
        trangThai: 'Đang dùng',
        mayDangNhap: 'P36',
        ngayHetHan: '',
        ghiChu: 'Phòng khám 36',
      },
      {
        displayName: 'Khoa Dược',
        username: 'khoaduoc01@donvi.vn',
        licenses: 'Office 365 A3 for students use benefit',
        trangThai: 'Còn trống',
        mayDangNhap: '',
        ngayHetHan: '',
        ghiChu: '',
      },
    ];

    for (const s of samples) {
      ws.addRow({
        displayName: chongExcelFormulaInjection(s.displayName),
        username: chongExcelFormulaInjection(s.username),
        licenses: chongExcelFormulaInjection(s.licenses),
        trangThai: chongExcelFormulaInjection(s.trangThai),
        mayDangNhap: chongExcelFormulaInjection(s.mayDangNhap),
        ngayHetHan: chongExcelFormulaInjection(s.ngayHetHan),
        ghiChu: chongExcelFormulaInjection(s.ghiChu),
      });
    }

    const noteSheet = workbook.addWorksheet('Huong dan');
    noteSheet.columns = [{ header: 'Hướng dẫn nhập tệp Excel tài khoản / dịch vụ khoa phòng', width: 92 }];
    noteSheet.getRow(1).font = { bold: true };
    noteSheet.addRow(['1. Hệ thống chấp nhận trực tiếp file xuất từ Microsoft 365 (Display name, Username, Licenses, ghi chu, máy đăng nhập) hoặc tệp theo mẫu này.']);
    noteSheet.addRow(['2. Nếu tệp có cột Password / Mật khẩu, hệ thống sẽ TỰ ĐỘNG BỎ QUA và không lưu mật khẩu vào cơ sở dữ liệu.']);
    noteSheet.addRow(['3. Trạng thái Đang dùng / Còn trống có thể nhập ở cột Trạng thái hoặc tự nhận diện từ dòng tô màu vàng và cột ghi chú / máy đăng nhập.']);
    noteSheet.addRow(['4. Nhập lại tệp cùng Username sẽ tự cập nhật thông tin thay vì tạo bản ghi trùng lặp (khi bật tùy chọn Cập nhật tài khoản đã tồn tại).']);

    const arrBuf = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrBuf);
  }
}
