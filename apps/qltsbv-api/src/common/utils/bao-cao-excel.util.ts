import { chongExcelFormulaInjection } from '@qltsbv/validation';
import type ExcelJS from 'exceljs';
import { boDauChuThuong } from './spreadsheet.util';

/* ============================================================================
 * Hệ thống tạo biểu mẫu Excel hành chính chuẩn Bệnh viện Đại học Nam Cần Thơ
 * - Font Times New Roman thống nhất, hỗ trợ đầy đủ dấu tiếng Việt
 * - Bảng màu xanh ngọc y tế (#0E6B45), khung viền rõ, tô nền trạng thái trực quan
 * - Tự tính chiều cao dòng chống cắt chữ, căn sẵn in khổ A4 ngang vừa 1 trang rộng
 * ============================================================================ */

export const TEN_BENH_VIEN_BAO_CAO = 'BỆNH VIỆN ĐẠI HỌC NAM CẦN THƠ';
export const TEN_PHONG_CNTT_BAO_CAO = 'PHÒNG CÔNG NGHỆ THÔNG TIN';
export const QUOC_HIEU_VN = 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM';
export const TIEU_NGU_VN = 'Độc lập - Tự do - Hạnh phúc';

export const FONT_BAO_CAO = 'Times New Roman';

/** Thang cỡ chữ chuẩn hành chính (Times New Roman 12pt dữ liệu) giúp đọc rõ trên màn hình lẫn bản in A4 ngang */
export const CO_CHU_EXCEL = {
  tieuDeChinh: 16,
  quocHieu: 13,
  donVi: 13,
  nhom: 13,
  tieuDeCot: 12,
  tongCong: 12,
  kyTen: 12,
  dongPhu: 12,
  duLieu: 12,
  chiTiet: 12,
  ghiChu: 12,
} as const;

export const MAU_EXCEL = {
  brandHeaderBg: 'FF0E6B45',
  brandHeaderText: 'FFFFFFFF',
  brandDarkText: 'FF0B5335',
  groupBannerBg: 'FFE6F4EC',
  groupBannerText: 'FF0B5335',
  subHeaderBg: 'FFF0F7F3',
  zebraBg: 'FFF8FAF9',
  totalBg: 'FFEEF6F1',
  kpiCardBg: 'FFF8FAFC',
  borderThin: 'FFCBD5E1',
  borderStrong: 'FF0E6B45',
  textPrimary: 'FF0F172A',
  textMuted: 'FF64748B',
  okBg: 'FFECFDF5',
  okText: 'FF065F46',
  warnBg: 'FFFFFBEB',
  warnText: 'FF92400E',
  dangerBg: 'FFFEF2F2',
  dangerText: 'FF991B1B',
  infoBg: 'FFEFF6FF',
  infoText: 'FF1D4ED8',
} as const;

export const VIEN_MONG: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
  left: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
  bottom: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
  right: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
};

export const VIEN_HEADER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: MAU_EXCEL.brandHeaderBg } },
  left: { style: 'thin', color: { argb: 'FF2E8560' } },
  bottom: { style: 'medium', color: { argb: MAU_EXCEL.brandDarkText } },
  right: { style: 'thin', color: { argb: 'FF2E8560' } },
};

export const VIEN_TONG_CONG: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: MAU_EXCEL.borderStrong } },
  left: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
  bottom: { style: 'double', color: { argb: MAU_EXCEL.borderStrong } },
  right: { style: 'thin', color: { argb: MAU_EXCEL.borderThin } },
};

export type ExcelTrangThaiTone = 'ok' | 'warn' | 'danger' | 'info' | 'muted' | 'default';

export function layNgayHomNayVnIso(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

export function dinhDangNgayVn(d: Date | string | null | undefined): string {
  if (!d) return '';
  const iso = d instanceof Date ? (Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)) : String(d).slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function tachNgayThangNamVn(iso: string): { ngay: string; thang: string; nam: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (m) return { ngay: m[3]!, thang: m[2]!, nam: m[1]! };
  const now = new Date();
  return {
    ngay: String(now.getDate()).padStart(2, '0'),
    thang: String(now.getMonth() + 1).padStart(2, '0'),
    nam: String(now.getFullYear()),
  };
}

export function giaTriExcelAnToan(raw: string | null | undefined): string {
  const s = (raw ?? '').trim();
  if (!s) return '';
  return chongExcelFormulaInjection(s);
}

/**
 * Tạo tên sheet Excel hợp lệ (<= 31 ký tự, loại bỏ ký tự cấm * ? : \ / [ ], không trùng).
 */
export function taoTenSheetAnToan(raw: string, daSuDung: Set<string>): string {
  const cleaned = raw
    .replace(/[*?:\\/[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const base = (cleaned || 'BaoCao').slice(0, 31).trim();
  const key0 = boDauChuThuong(base);
  if (!daSuDung.has(key0)) {
    daSuDung.add(key0);
    return base;
  }
  for (let i = 2; i <= 999; i += 1) {
    const suffix = ` (${i})`;
    const candidate = `${base.slice(0, Math.max(1, 31 - suffix.length)).trim()}${suffix}`;
    const k = boDauChuThuong(candidate);
    if (!daSuDung.has(k)) {
      daSuDung.add(k);
      return candidate;
    }
  }
  const fallback = `Sheet_${daSuDung.size + 1}`;
  daSuDung.add(boDauChuThuong(fallback));
  return fallback;
}

export function cauHinhInTrangA4Ngang(
  ws: ExcelJS.Worksheet,
  options?: { dongTieuDeLap?: string; dongCoDinh?: number; cotCoDinh?: number },
): void {
  ws.pageSetup = {
    paperSize: 9, // A4
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    ...(options?.dongTieuDeLap ? { printTitlesRow: options.dongTieuDeLap } : {}),
    margins: {
      left: 0.35,
      right: 0.35,
      top: 0.45,
      bottom: 0.45,
      header: 0.2,
      footer: 0.2,
    },
  };
  if (options?.dongCoDinh && options.dongCoDinh > 0) {
    ws.views = [
      {
        state: 'frozen',
        ySplit: options.dongCoDinh,
        ...(options.cotCoDinh ? { xSplit: options.cotCoDinh } : {}),
      },
    ];
  }
}

/**
 * Tạo cụm phần đầu biểu mẫu hành chính bệnh viện (6 dòng đầu: 1..6), trả về dòng tiếp theo (7).
 * - Dòng 1-2: Trái là Tên bệnh viện / Phòng CNTT | Phải là Quốc hiệu / Tiêu ngữ
 * - Dòng 3: Khoảng đệm nhỏ
 * - Dòng 4: Tiêu đề chính báo cáo (in đậm, xanh ngọc đậm, căn giữa)
 * - Dòng 5: Dòng phụ phạm vi / ngày lập / người lập (in nghiêng, căn giữa)
 * - Dòng 6: Khoảng đệm trước bảng
 */
export function taoPhanDauBieuMau(
  ws: ExcelJS.Worksheet,
  params: {
    soCot: number;
    tieuDeChinh: string;
    dongPhu: string;
    donViCon?: string;
  },
): number {
  const soCot = Math.max(4, params.soCot);
  const splitCol = Math.max(2, Math.floor(soCot / 2));

  // Dòng 1: Tên bệnh viện | Quốc hiệu
  ws.mergeCells(1, 1, 1, splitCol);
  const cBenhVien = ws.getCell(1, 1);
  cBenhVien.value = TEN_BENH_VIEN_BAO_CAO;
  cBenhVien.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.quocHieu, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
  cBenhVien.alignment = { vertical: 'middle', horizontal: 'center' };

  ws.mergeCells(1, splitCol + 1, 1, soCot);
  const cQuocHieu = ws.getCell(1, splitCol + 1);
  cQuocHieu.value = QUOC_HIEU_VN;
  cQuocHieu.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.quocHieu, bold: true, color: { argb: MAU_EXCEL.textPrimary } };
  cQuocHieu.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(1).height = 25;

  // Dòng 2: Phòng CNTT | Tiêu ngữ
  ws.mergeCells(2, 1, 2, splitCol);
  const cPhong = ws.getCell(2, 1);
  cPhong.value = params.donViCon ?? TEN_PHONG_CNTT_BAO_CAO;
  cPhong.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.donVi, bold: true, underline: true, color: { argb: MAU_EXCEL.textPrimary } };
  cPhong.alignment = { vertical: 'middle', horizontal: 'center' };

  ws.mergeCells(2, splitCol + 1, 2, soCot);
  const cTieuNgu = ws.getCell(2, splitCol + 1);
  cTieuNgu.value = TIEU_NGU_VN;
  cTieuNgu.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.donVi, bold: true, italic: true, underline: true, color: { argb: MAU_EXCEL.textPrimary } };
  cTieuNgu.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(2).height = 24;

  // Dòng 3: Khoảng nghỉ
  ws.getRow(3).height = 8;

  // Dòng 4: Tiêu đề chính báo cáo
  ws.mergeCells(4, 1, 4, soCot);
  const cTitle = ws.getCell(4, 1);
  cTitle.value = params.tieuDeChinh;
  cTitle.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.tieuDeChinh, bold: true, color: { argb: MAU_EXCEL.brandDarkText } };
  cTitle.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  ws.getRow(4).height = 32;

  // Dòng 5: Dòng phụ phạm vi, ngày lập
  ws.mergeCells(5, 1, 5, soCot);
  const cSub = ws.getCell(5, 1);
  cSub.value = params.dongPhu;
  cSub.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.dongPhu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
  cSub.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  ws.getRow(5).height = params.dongPhu.length > 95 ? 36 : 24;

  // Dòng 6: Khoảng nghỉ trước nội dung
  ws.getRow(6).height = 10;

  return 7;
}

export function dinhDangDongTieuDeBang(
  ws: ExcelJS.Worksheet,
  rowNum: number,
  headers: readonly string[],
  height = 36,
): ExcelJS.Row {
  const row = ws.getRow(rowNum);
  row.height = height;
  headers.forEach((h, idx) => {
    const cell = row.getCell(idx + 1);
    cell.value = h;
    cell.font = {
      name: FONT_BAO_CAO,
      size: CO_CHU_EXCEL.tieuDeCot,
      bold: true,
      color: { argb: MAU_EXCEL.brandHeaderText },
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: MAU_EXCEL.brandHeaderBg },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = VIEN_HEADER;
  });
  return row;
}

export function taoDongNhomBang(
  ws: ExcelJS.Worksheet,
  rowNum: number,
  soCot: number,
  nhanNhom: string,
  height = 30,
): ExcelJS.Row {
  ws.mergeCells(rowNum, 1, rowNum, soCot);
  const row = ws.getRow(rowNum);
  row.height = height;
  const firstCell = row.getCell(1);
  firstCell.value = nhanNhom;
  firstCell.font = {
    name: FONT_BAO_CAO,
    size: CO_CHU_EXCEL.nhom,
    bold: true,
    color: { argb: MAU_EXCEL.groupBannerText },
  };
  firstCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  for (let c = 1; c <= soCot; c += 1) {
    const cell = row.getCell(c);
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: MAU_EXCEL.groupBannerBg },
    };
    cell.border = VIEN_MONG;
  }
  return row;
}

export function apDungToneO(cell: ExcelJS.Cell, tone: ExcelTrangThaiTone): void {
  if (tone === 'default') return;
  if (tone === 'muted') {
    cell.font = { ...(cell.font ?? { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu }), italic: true, color: { argb: MAU_EXCEL.textMuted } };
    return;
  }
  const map: Record<Exclude<ExcelTrangThaiTone, 'default' | 'muted'>, { bg: string; text: string }> = {
    ok: { bg: MAU_EXCEL.okBg, text: MAU_EXCEL.okText },
    warn: { bg: MAU_EXCEL.warnBg, text: MAU_EXCEL.warnText },
    danger: { bg: MAU_EXCEL.dangerBg, text: MAU_EXCEL.dangerText },
    info: { bg: MAU_EXCEL.infoBg, text: MAU_EXCEL.infoText },
  };
  const style = map[tone];
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: style.bg } };
  cell.font = { ...(cell.font ?? { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.duLieu }), bold: true, color: { argb: style.text } };
}

export function tinhChieuCaoDongTuNoiDung(
  values: ReadonlyArray<string | number | null | undefined>,
  colWidths: ReadonlyArray<number>,
  minHeight = 28,
): number {
  let maxLines = 1;
  values.forEach((v, idx) => {
    if (v === null || v === undefined) return;
    const str = String(v);
    if (!str) return;
    const width = Math.max(6, Math.floor(((colWidths[idx] ?? 18) - 2) / 1.18));
    const segments = str.split('\n');
    let totalLines = 0;
    for (const seg of segments) {
      totalLines += Math.max(1, Math.ceil(seg.length / width));
    }
    if (totalLines > maxLines) maxLines = totalLines;
  });
  return Math.max(minHeight, maxLines * 19 + 9);
}

/**
 * Tạo cụm chân trang ký tên chuẩn hành chính ở cuối mỗi sheet báo cáo.
 */
export function taoPhanChanKyTen(
  ws: ExcelJS.Worksheet,
  startRow: number,
  params: {
    soCot: number;
    ngayIso: string;
    nguoiLap: string;
    nhanBenPhai?: string;
  },
): number {
  const soCot = Math.max(4, params.soCot);
  const splitCol = Math.max(2, Math.floor(soCot / 2));
  const { ngay, thang, nam } = tachNgayThangNamVn(params.ngayIso);

  const rSpacer = startRow;
  ws.getRow(rSpacer).height = 12;

  const rDate = startRow + 1;
  ws.mergeCells(rDate, splitCol + 1, rDate, soCot);
  const cDate = ws.getCell(rDate, splitCol + 1);
  cDate.value = `Cần Thơ, ngày ${ngay} tháng ${thang} năm ${nam}`;
  cDate.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.kyTen, italic: true, color: { argb: MAU_EXCEL.textPrimary } };
  cDate.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(rDate).height = 24;

  const rRole = startRow + 2;
  ws.mergeCells(rRole, 1, rRole, splitCol);
  const cLeftRole = ws.getCell(rRole, 1);
  cLeftRole.value = 'NGƯỜI LẬP BIỂU';
  cLeftRole.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.kyTen, bold: true, color: { argb: MAU_EXCEL.textPrimary } };
  cLeftRole.alignment = { vertical: 'middle', horizontal: 'center' };

  ws.mergeCells(rRole, splitCol + 1, rRole, soCot);
  const cRightRole = ws.getCell(rRole, splitCol + 1);
  cRightRole.value = params.nhanBenPhai ?? 'TRƯỞNG PHÒNG CÔNG NGHỆ THÔNG TIN';
  cRightRole.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.kyTen, bold: true, color: { argb: MAU_EXCEL.textPrimary } };
  cRightRole.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(rRole).height = 25;

  const rNote = startRow + 3;
  ws.mergeCells(rNote, 1, rNote, splitCol);
  const cLeftNote = ws.getCell(rNote, 1);
  cLeftNote.value = '(Ký và ghi rõ họ tên)';
  cLeftNote.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.ghiChu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
  cLeftNote.alignment = { vertical: 'middle', horizontal: 'center' };

  ws.mergeCells(rNote, splitCol + 1, rNote, soCot);
  const cRightNote = ws.getCell(rNote, splitCol + 1);
  cRightNote.value = '(Ký, đóng dấu và ghi rõ họ tên)';
  cRightNote.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.ghiChu, italic: true, color: { argb: MAU_EXCEL.textMuted } };
  cRightNote.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(rNote).height = 22;

  ws.getRow(startRow + 4).height = 20;
  ws.getRow(startRow + 5).height = 20;
  ws.getRow(startRow + 6).height = 20;

  const rName = startRow + 7;
  ws.mergeCells(rName, 1, rName, splitCol);
  const cLeftName = ws.getCell(rName, 1);
  cLeftName.value = giaTriExcelAnToan(params.nguoiLap);
  cLeftName.font = { name: FONT_BAO_CAO, size: CO_CHU_EXCEL.kyTen, bold: true, color: { argb: MAU_EXCEL.textPrimary } };
  cLeftName.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(rName).height = 25;

  return rName + 1;
}
