const TIMEZONE = 'Asia/Ho_Chi_Minh';

// Khởi tạo 1 lần ở cấp module để tránh tạo mới Intl.*Format hàng trăm lần mỗi nhịp render bảng / sơ đồ
const NUMBER_FORMATTER = new Intl.NumberFormat('vi-VN');
const VND_FORMATTER = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});
const DATE_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const TIME_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
});
const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function dinhDangSo(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return NUMBER_FORMATTER.format(value);
}

export function dinhDangTienVnd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return VND_FORMATTER.format(value);
}

export function dinhDangNgay(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) return '—';
  return DATE_FORMATTER.format(date);
}

export function dinhDangGio(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) return '—';
  return TIME_FORMATTER.format(date);
}

export function dinhDangNgayGio(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) return '—';
  return DATE_TIME_FORMATTER.format(date);
}

/**
 * Strip parenthesized note segments `(...)` from displayed entity/floor labels.
 * Falls back to the trimmed original string if stripping removes all content.
 */
export function boGhiChuNgoac(value: string | null | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  let cleaned = trimmed;
  for (let i = 0; i < 5 && /\([^()]*\)/.test(cleaned); i += 1) {
    cleaned = cleaned.replace(/\s*\([^()]*\)\s*/g, ' ');
  }
  cleaned = cleaned
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || trimmed;
}

/**
 * Chuẩn hóa khoảng trắng và chữ hoa cho đơn vị dung lượng lưu trữ (`256GB` → `256 GB`, `1tb` → `1 TB`).
 */
export function chuanHoaDonViDungLuong(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed
    .replace(/(\d+(?:[.,]\d+)?)\s*(TB|GB|MB|KB)\b/gi, (_, so: string, donVi: string) => {
      return `${so} ${donVi.toUpperCase()}`;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Định dạng chuỗi tóm tắt RAM và ổ cứng chuẩn: `8 GB │ 256 GB SSD Lexar`.
 */
export function dinhDangRamVaOCung(
  ramGb: number | null | undefined,
  tomTatOCung: string | null | undefined,
  tongDungLuongLuuTruGb?: number | null,
): string {
  const ramHienThi = ramGb ? `${dinhDangSo(ramGb)} GB` : null;
  const oCungHienThi =
    chuanHoaDonViDungLuong(tomTatOCung) ??
    (tongDungLuongLuuTruGb ? `${dinhDangSo(tongDungLuongLuuTruGb)} GB` : null);

  return [ramHienThi, oCungHienThi].filter(Boolean).join(' │ ') || '—';
}
