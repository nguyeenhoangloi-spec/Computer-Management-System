const KHOA_NHAY_CAM = new Set([
  'matkhau',
  'matkhauhash',
  'matkhauhientai',
  'matkhaumoi',
  'matkhaukhoitao',
  'matkhaumacdinh',
  'password',
  'token',
  'accesstoken',
  'refreshtoken',
  'refreshtokenhash',
  'licensekey',
  'khoabanquyen',
  'khoabanquyenmahoa',
  'mfabimat',
  'mfabimatmahoa',
  'secret',
  'cookie',
  'authorization',
]);

export function loaiBoDuLieuNhayCam(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => loaiBoDuLieuNhayCam(item));
  }
  if (input instanceof Date) {
    return input.toISOString();
  }
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      const normalizedKey = key.toLowerCase().replace(/[_-]/g, '');
      if (KHOA_NHAY_CAM.has(normalizedKey)) {
        continue;
      }
      out[key] = loaiBoDuLieuNhayCam(val);
    }
    return out;
  }
  return input;
}
