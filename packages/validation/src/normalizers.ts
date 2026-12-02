function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^(?:0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
}

function isValidIpv6(ip: string): boolean {
  if (!ip || ip.includes(':::')) return false;
  const zoneIdx = ip.indexOf('%');
  const addr = zoneIdx >= 0 ? ip.slice(0, zoneIdx) : ip;
  if (zoneIdx >= 0 && ip.slice(zoneIdx + 1).length === 0) return false;

  const halves = addr.split('::');
  if (halves.length > 2) return false;

  const parseGroups = (segment: string): string[] | null => {
    if (segment === '') return [];
    const groups = segment.split(':');
    for (const g of groups) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
    }
    return groups;
  };

  if (halves.length === 1) {
    const groups = parseGroups(halves[0]!);
    return groups !== null && groups.length === 8;
  }

  const left = parseGroups(halves[0]!);
  const right = parseGroups(halves[1]!);
  if (!left || !right) return false;
  return left.length + right.length < 8;
}

function kiemTraIpChuan(value: string): boolean {
  return isValidIpv4(value) || isValidIpv6(value);
}

/**
 * Chuan hoa ma tai san / ma may tinh: cat khoang trang, chuyen chu hoa.
 */
export function chuanHoaMaTaiSan(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '-');
}

/**
 * Chuan hoa Serial Number: cat khoang trang, chuyen chu hoa.
 */
export function chuanHoaSerial(value?: string | null): string | null {
  if (!value) return null;
  const cleaned = value.trim().toUpperCase();
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Chuan hoa dia chi MAC ve dinh dang AA:BB:CC:DD:EE:FF.
 * Tra ve null neu chuoi rong, nem loi neu sai dinh dang.
 */
export function chuanHoaMacAddress(value?: string | null): string | null {
  if (!value) return null;
  const stripped = value.trim().replace(/[:\-.\s]/g, '').toUpperCase();
  if (stripped.length === 0) return null;
  if (!/^[0-9A-F]{12}$/.test(stripped)) {
    throw new Error('Địa chỉ MAC không hợp lệ (cần đúng 12 ký tự hex, ví dụ A4:5E:60:C1:8B:22)');
  }
  return stripped.match(/.{2}/g)!.join(':');
}

export function kiemTraMacHopLe(value?: string | null): boolean {
  if (!value || value.trim() === '') return true;
  try {
    chuanHoaMacAddress(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Chuan hoa va kiem tra dia chi IPv4/IPv6 hop le (tuong thich ca Node va Browser).
 */
export function chuanHoaIpAddress(value?: string | null): string | null {
  if (!value) return null;
  const cleaned = value.trim();
  if (cleaned.length === 0) return null;
  if (!kiemTraIpChuan(cleaned)) {
    throw new Error('Địa chỉ IP không đúng chuẩn IPv4 hoặc IPv6');
  }
  return cleaned;
}

export function kiemTraIpHopLe(value?: string | null): boolean {
  if (!value || value.trim() === '') return true;
  return kiemTraIpChuan(value.trim());
}

/**
 * Phong chong CSV / Excel Formula Injection (CWE-1236).
 * Them tien to nhay don (') cho chuoi bat dau bang =, +, -, @, tab hoac CR.
 */
export function chongExcelFormulaInjection(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (text.length === 0) return '';
  const trimmedLeading = text.replace(/^[\u0000-\u001F\s]+/, '');
  if (/^[=+\-@\t\r]/.test(text) || /^[=+\-@]/.test(trimmedLeading)) {
    return `'${text}`;
  }
  return text;
}
