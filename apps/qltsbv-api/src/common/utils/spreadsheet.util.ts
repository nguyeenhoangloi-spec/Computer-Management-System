import { BadRequestException } from '@nestjs/common';
import { chongExcelFormulaInjection } from '@qltsbv/validation';
import type ExcelJS from 'exceljs';

export const EXCEL_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const CSV_MIME_TYPE = 'text/csv; charset=utf-8';

/**
 * Kiem tra magic bytes ZIP (PK\x03\x04) cua tep .xlsx hop le.
 */
export function laBufferZipXlsx(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

/**
 * Bo dau tieng Viet, chuyen chu thuong va gom gon khoang trang de so khop ten cot / nhan enum linh hoat.
 */
export function boDauChuThuong(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Chuan hoa tieu de cot ve chuoi khoa khong dau, bo ghi chu bat buoc (*) hoac ky tu dac biet.
 * Vi du: "Mã tài sản (*)" -> "mataisan", "maTaiSan" -> "mataisan", "RAM (GB)" -> "ramgb".
 */
export function chuanHoaKhoaCot(header: string): string {
  const clean = goBoTienToCongThuc(xoaNullByte(header)).trim();
  return boDauChuThuong(clean).replace(/[^a-z0-9]+/g, '');
}

export function xoaNullByte(val: string): string {
  return val.includes('\u0000') ? val.split('\u0000').join('') : val;
}

/**
 * Hoan tac tien to nhay don (') do chongExcelFormulaInjection them vao khi xuat file,
 * giup vong lap Xuat -> Nhap lai (round-trip) khong bi nhan doi dau nhay don ('-200G -> ''-200G).
 */
export function goBoTienToCongThuc(val: string): string {
  if (val.length >= 2 && val[0] === "'") {
    const rest = val.slice(1);
    const trimmedLeading = rest.replace(/^[\s]+/, '');
    if (/^[=+\-@\t\r]/.test(rest) || /^[=+\-@]/.test(trimmedLeading)) {
      return rest;
    }
  }
  return val;
}

/**
 * Giai ma Buffer van ban CSV/TSV: ho tro UTF-8 BOM, UTF-16LE BOM (Excel Unicode Text),
 * UTF-16BE BOM va chan tep nhi phan (.xlsx, .pdf, .exe) doi duoi thanh .csv.
 */
export function giaiMaBufferCsv(buffer: Buffer): string {
  if (!buffer || buffer.length === 0) {
    throw new BadRequestException({
      maLoi: 'TEP_RONG',
      thongDiep: 'Tệp tải lên đang rỗng (0 byte). Vui lòng chọn tệp có dữ liệu.',
    });
  }

  // Chan tep .xlsx / ZIP hoac PDF doi duoi thanh .csv
  if (
    laBufferZipXlsx(buffer) ||
    (buffer.length >= 4 &&
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46)
  ) {
    throw new BadRequestException({
      maLoi: 'DINH_DANG_TEP_KHONG_KHOP',
      thongDiep:
        'Nội dung tệp không phải văn bản CSV hợp lệ (phát hiện tệp nhị phân đổi đuôi). Vui lòng kiểm tra lại định dạng tệp.',
    });
  }

  let text: string;
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    text = buffer.subarray(3).toString('utf8');
  } else if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    text = buffer.subarray(2).toString('utf16le');
  } else if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    const swapped = Buffer.allocUnsafe(buffer.length - 2);
    for (let i = 2; i + 1 < buffer.length; i += 2) {
      swapped[i - 2] = buffer[i + 1]!;
      swapped[i - 1] = buffer[i]!;
    }
    text = swapped.toString('utf16le');
  } else {
    // Kiem tra ky tu nhi phan la (ngoai tab, LF, CR)
    let suspiciousBinary = 0;
    const sampleLen = Math.min(buffer.length, 512);
    for (let i = 0; i < sampleLen; i += 1) {
      const b = buffer[i]!;
      if (b === 0x00 || (b < 0x09 && b !== 0x00) || (b > 0x0d && b < 0x20)) {
        suspiciousBinary += 1;
      }
    }
    if (suspiciousBinary > 4) {
      throw new BadRequestException({
        maLoi: 'TEP_CSV_KHONG_HOP_LE',
        thongDiep:
          'Tệp CSV chứa dữ liệu nhị phân hoặc bảng mã không hợp lệ. Vui lòng lưu tệp ở định dạng CSV UTF-8 hoặc Excel (.xlsx).',
      });
    }
    text = buffer.toString('utf8');
  }

  if (text.includes('\uFFFD')) {
    throw new BadRequestException({
      maLoi: 'BANG_MA_CSV_KHONG_HOP_LE',
      thongDiep:
        'Tệp CSV không đúng bảng mã UTF-8 nên dấu tiếng Việt bị lỗi. Vui lòng lưu dưới dạng "CSV UTF-8 (Comma delimited)" hoặc ".xlsx".',
    });
  }

  return xoaNullByte(text).replace(/^\uFEFF/, '');
}

function phatHienDauPhanCachCsv(cleanedText: string): {
  delimiter: ',' | ';' | '\t';
  bodyText: string;
} {
  const bodyText = cleanedText;
  const firstBreak = bodyText.search(/\r?\n/);
  const firstLine = (firstBreak >= 0 ? bodyText.slice(0, firstBreak) : bodyText).trim();
  const sepMatch = /^"?sep=([,;\t])"?$/i.exec(firstLine);
  if (sepMatch) {
    const rest = firstBreak >= 0 ? bodyText.slice(firstBreak).replace(/^\r?\n/, '') : '';
    return { delimiter: sepMatch[1] as ',' | ';' | '\t', bodyText: rest };
  }

  // Quet toi da 10 dong dau khong rong (ngoai chuoi ngoac kep) de dem dau phan cach
  const counts: Record<',' | ';' | '\t', number> = { ',': 0, ';': 0, '\t': 0 };
  let inQuotes = false;
  let nonEmptyLines = 0;

  for (let i = 0; i < bodyText.length && nonEmptyLines < 10; i += 1) {
    const ch = bodyText[i]!;
    if (ch === '"') {
      if (inQuotes && bodyText[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes) {
      if (ch === ',' || ch === ';' || ch === '\t') {
        counts[ch] += 1;
      } else if (ch === '\n') {
        nonEmptyLines += 1;
      }
    }
  }

  if (counts['\t'] > counts[','] && counts['\t'] >= counts[';']) {
    return { delimiter: '\t', bodyText };
  }
  if (counts[';'] > counts[',']) {
    return { delimiter: ';', bodyText };
  }
  return { delimiter: ',', bodyText };
}

/**
 * Phan tich CSV/TSV theo RFC 4180, tu nhan dien dau phay (,), cham phay (;) cua Excel tieng Viet,
 * hoac Tab (\t), dong thoi hoan tac tien to Formula Injection de ho tro round-trip.
 */
export function phanTichCsvDaBien(rawText: string): string[][] {
  const cleaned = xoaNullByte(rawText).replace(/^\uFEFF/, '');
  const { delimiter, bodyText } = phatHienDauPhanCachCsv(cleaned);

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;
  let cellWasQuoted = false;
  let afterClosingQuote = false;

  const pushCell = () => {
    const rawVal = cellWasQuoted ? currentCell : currentCell.trim();
    currentRow.push(goBoTienToCongThuc(rawVal.replace(/\r\n/g, '\n').replace(/\r/g, '\n')));
    currentCell = '';
    cellWasQuoted = false;
    afterClosingQuote = false;
  };

  for (let i = 0; i < bodyText.length; i += 1) {
    const ch = bodyText[i]!;
    const next = bodyText[i + 1];

    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          currentCell += '"';
          i += 1;
        } else {
          inQuotes = false;
          afterClosingQuote = true;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (afterClosingQuote) {
      if (ch === ' ') {
        continue;
      }
      if (ch !== delimiter && ch !== '\r' && ch !== '\n') {
        throw new BadRequestException({
          maLoi: 'TEP_CSV_KHONG_HOP_LE',
          thongDiep:
            'Tệp CSV sai cú pháp dấu ngoặc kép (") theo chuẩn RFC 4180 (cần nhân đôi "" nếu trong ô có dấu ngoặc kép).',
        });
      }
    }

    if (ch === '"' && currentCell.trim().length === 0 && !cellWasQuoted) {
      inQuotes = true;
      cellWasQuoted = true;
      currentCell = '';
    } else if (ch === delimiter) {
      pushCell();
    } else if (ch === '\r') {
      if (next === '\n') i += 1;
      pushCell();
      rows.push(currentRow);
      currentRow = [];
    } else if (ch === '\n') {
      pushCell();
      rows.push(currentRow);
      currentRow = [];
    } else {
      currentCell += ch;
    }
  }

  if (inQuotes) {
    throw new BadRequestException({
      maLoi: 'TEP_CSV_KHONG_HOP_LE',
      thongDiep:
        'Tệp CSV có dấu ngoặc kép (") chưa được đóng đúng quy chuẩn RFC 4180. Vui lòng kiểm tra lại tệp.',
    });
  }

  if (currentCell.length > 0 || currentRow.length > 0 || cellWasQuoted) {
    pushCell();
    rows.push(currentRow);
  }

  return rows;
}

export const LOI_CONG_THUC_EXCEL_TOKEN = '__EXCEL_FORMULA_ERROR__';

/**
 * Doc gia tri o ExcelJS an toan tren moi kieu du lieu: chuoi, so, ngay, RichText,
 * Hyperlink, Formula (bao gom bat loi #REF!, #VALUE!, #N/A), va hoan tac nhay don cong thuc.
 */
export function docGiaTriOExcelChuan(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    return goBoTienToCongThuc(xoaNullByte(value).replace(/\r\n/g, '\n').replace(/\r/g, '\n')).trim();
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : LOI_CONG_THUC_EXCEL_TOKEN;
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? LOI_CONG_THUC_EXCEL_TOKEN : value.toISOString().slice(0, 10);
  }
  if (typeof value === 'object') {
    if ('error' in value && value.error) {
      return LOI_CONG_THUC_EXCEL_TOKEN;
    }
    if ('richText' in value && Array.isArray(value.richText)) {
      const joined = value.richText.map((part) => part.text ?? '').join('');
      return goBoTienToCongThuc(xoaNullByte(joined).replace(/\r\n/g, '\n').replace(/\r/g, '\n')).trim();
    }
    if ('result' in value) {
      const res = value.result as unknown;
      if (res === null || res === undefined) return '';
      if (typeof res === 'object' && res !== null && 'error' in res) {
        return LOI_CONG_THUC_EXCEL_TOKEN;
      }
      if (res instanceof Date) {
        return Number.isNaN(res.getTime()) ? LOI_CONG_THUC_EXCEL_TOKEN : res.toISOString().slice(0, 10);
      }
      return goBoTienToCongThuc(xoaNullByte(String(res)).replace(/\r\n/g, '\n').replace(/\r/g, '\n')).trim();
    }
    if ('text' in value && typeof value.text === 'string') {
      return goBoTienToCongThuc(xoaNullByte(value.text).replace(/\r\n/g, '\n').replace(/\r/g, '\n')).trim();
    }
  }
  return '';
}

/**
 * Ma hoa o CSV an toan: chong Formula Injection va boc ngoac kep RFC 4180.
 */
export function maHoaOCsv(value: string | number | null | undefined, luonBocNgoacKep = false): string {
  if (value === null || value === undefined) return luonBocNgoacKep ? '""' : '';
  const safe =
    typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : chongExcelFormulaInjection(xoaNullByte(String(value)));
  if (luonBocNgoacKep || /[",;\t\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function kiemTraNgayLichTonTai(nam: number, thang: number, ngay: number): string | null {
  if (!Number.isInteger(nam) || !Number.isInteger(thang) || !Number.isInteger(ngay)) return null;
  if (nam < 1990 || nam > 2100) return null;
  if (thang < 1 || thang > 12 || ngay < 1 || ngay > 31) return null;
  const d = new Date(Date.UTC(nam, thang - 1, ngay));
  if (
    d.getUTCFullYear() !== nam ||
    d.getUTCMonth() !== thang - 1 ||
    d.getUTCDate() !== ngay
  ) {
    return null;
  }
  return `${String(nam).padStart(4, '0')}-${String(thang).padStart(2, '0')}-${String(ngay).padStart(2, '0')}`;
}

/**
 * Phan tich ngay thang chuan tu Excel/CSV:
 * - YYYY-MM-DD hoac YYYY/MM/DD
 * - DD/MM/YYYY hoac DD-MM-YYYY (chuan tieng Viet vi-VN)
 * - So serial ngay cua Excel (vi du 47482 -> 2029-12-30)
 * Chan triet de ngay lich khong ton tai nhu 31/02/2026 hoac nam ngoai 1990..2100.
 */
export function phanTichNgayThangChuan(
  raw: string,
  tenTruong = 'Ngày tháng',
): { hopLe: true; isoDate: string | null } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, isoDate: null };
  if (trimmed === LOI_CONG_THUC_EXCEL_TOKEN) {
    return { hopLe: false, lyDo: `${tenTruong} chứa lỗi công thức Excel` };
  }

  // 1. YYYY-MM-DD hoac YYYY/MM/DD (cho phep kem T00:00:00Z neu la chuoi ISO)
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z?)?$/.exec(
    trimmed,
  );
  if (isoMatch) {
    const iso = kiemTraNgayLichTonTai(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      Number(isoMatch[3]),
    );
    if (!iso) {
      return {
        hopLe: false,
        lyDo: `${tenTruong} "${trimmed}" không phải ngày lịch hợp lệ (1990–2100)`,
      };
    }
    return { hopLe: true, isoDate: iso };
  }

  // 2. DD/MM/YYYY hoac DD-MM-YYYY
  const vnMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (vnMatch) {
    const iso = kiemTraNgayLichTonTai(
      Number(vnMatch[3]),
      Number(vnMatch[2]),
      Number(vnMatch[1]),
    );
    if (!iso) {
      return {
        hopLe: false,
        lyDo: `${tenTruong} "${trimmed}" không phải ngày lịch hợp lệ (DD/MM/YYYY)`,
      };
    }
    return { hopLe: true, isoDate: iso };
  }

  // 3. Excel serial date number (25569 = 1970-01-01, 32874 = 1990-01-01, 73415 = 2100-12-31)
  if (/^\d{5}(?:\.\d+)?$/.test(trimmed)) {
    const serial = Math.floor(Number(trimmed));
    if (serial >= 32874 && serial <= 73415) {
      const utcMs = (serial - 25569) * 86_400_000;
      const d = new Date(utcMs);
      if (!Number.isNaN(d.getTime())) {
        return { hopLe: true, isoDate: d.toISOString().slice(0, 10) };
      }
    }
  }

  return {
    hopLe: false,
    lyDo: `${tenTruong} "${trimmed}" sai định dạng ngày (dùng YYYY-MM-DD hoặc DD/MM/YYYY)`,
  };
}

/**
 * Phan tich dung luong RAM / O cung (GB): chap nhan "16", "16 GB", "512GB", "1 TB" (1024 GB),
 * va tu choi so am, 0, so le hoac vuot nguong maxGb.
 */
export function phanTichDungLuongGbChuan(
  raw: string,
  tenTruong: string,
  maxGb: number,
): { hopLe: true; giaTri: number | null } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: null };
  if (trimmed === LOI_CONG_THUC_EXCEL_TOKEN) {
    return { hopLe: false, lyDo: `${tenTruong} chứa lỗi công thức Excel` };
  }

  const m = /^([+-]?\d+(?:[.,]\d+)?)\s*(gb|g|tb|t)?$/i.exec(trimmed);
  if (!m) {
    return {
      hopLe: false,
      lyDo: `${tenTruong} "${trimmed}" không hợp lệ (nhập số nguyên GB từ 1 đến ${maxGb})`,
    };
  }
  const num = Number(m[1]!.replace(',', '.'));
  const unit = (m[2] ?? 'gb').toLowerCase();
  const gb = unit === 'tb' || unit === 't' ? num * 1024 : num;
  if (!Number.isFinite(gb) || !Number.isInteger(gb) || gb < 1 || gb > maxGb) {
    return {
      hopLe: false,
      lyDo: `${tenTruong} phải là số nguyên từ 1 đến ${maxGb} GB`,
    };
  }
  return { hopLe: true, giaTri: gb };
}

/**
 * Phan tich so nguyen khong am co kiem tra nghiem ngat (khong am tham bien "abc" thanh 0/1).
 */
export function phanTichSoNguyenNghiengNgat(
  raw: string,
  tenTruong: string,
  min: number,
  max: number,
): { hopLe: true; giaTri: number | null } | { hopLe: false; lyDo: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { hopLe: true, giaTri: null };
  if (trimmed === LOI_CONG_THUC_EXCEL_TOKEN) {
    return { hopLe: false, lyDo: `${tenTruong} chứa lỗi công thức Excel` };
  }
  // Ho tro dinh dang nghin kieu vi-VN nhu "1.200" chi khi khop dung nhom 3 chu so, hoac so nguyen thuan
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(trimmed)
    ? trimmed.replace(/\./g, '')
    : trimmed;
  if (!/^[+-]?\d+$/.test(normalized)) {
    return {
      hopLe: false,
      lyDo: `${tenTruong} "${trimmed}" phải là số nguyên (${min}–${max})`,
    };
  }
  const parsed = Number(normalized);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return {
      hopLe: false,
      lyDo: `${tenTruong} phải nằm trong khoảng ${min}–${max}`,
    };
  }
  return { hopLe: true, giaTri: parsed };
}

/**
 * Tao gia tri header Content-Disposition chuan RFC 5987, chong Header Injection.
 */
export function taoContentDisposition(tenFile: string): string {
  const clean = xoaNullByte(tenFile).replace(/[\r\n"]/g, '').trim() || 'du-lieu-qltsbv.xlsx';
  const asciiFallback = boDauChuThuong(clean).replace(/[^a-z0-9._-]+/g, '-');
  const encoded = encodeURIComponent(clean);
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
