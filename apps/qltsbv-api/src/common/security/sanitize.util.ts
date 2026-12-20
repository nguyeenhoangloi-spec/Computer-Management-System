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
  'csrftoken',
  'licensekey',
  'khoabanquyen',
  'khoabanquyenmahoa',
  'mfabimat',
  'mfabimatmahoa',
  'secretthucong',
  'otpauthurl',
  'secret',
  'cookie',
  'authorization',
  'apppassword',
  'matkhauungdung',
  'smtppassword',
  'smtpapppassword',
  'smtpapppasswordenc',
  'bimat',
  'apitoken',
  'zabbixapitoken',
  'zabbixtoken',
  'zabbixpassword',
  'zabbixsecretenc',
]);

const DO_SAU_TOI_DA = 12;

function lamSachNoiBo(
  input: unknown,
  daDuyet: WeakSet<object>,
  doSau: number,
): unknown {
  if (input === null || input === undefined) return input;
  if (typeof input === 'bigint') {
    return input.toString();
  }
  if (typeof input === 'string') {
    return input.includes('\u0000') ? input.split('\u0000').join('') : input;
  }
  if (typeof input === 'function' || typeof input === 'symbol') {
    return undefined;
  }
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input.toISOString();
  }
  if (input instanceof Error) {
    return { name: input.name, message: input.message };
  }
  if (typeof input !== 'object') {
    return input;
  }

  if (daDuyet.has(input)) {
    return '[THAM_CHIEU_VONG]';
  }
  if (doSau >= DO_SAU_TOI_DA) {
    return '[GIOI_HAN_DO_SAU]';
  }

  if (
    !Array.isArray(input) &&
    typeof (input as { toJSON?: unknown }).toJSON === 'function'
  ) {
    try {
      const jsonVal = (input as { toJSON: () => unknown }).toJSON();
      if (jsonVal !== input) {
        return lamSachNoiBo(jsonVal, daDuyet, doSau + 1);
      }
    } catch {
      return '[LOI_CHUYEN_DOI_JSON]';
    }
  }

  daDuyet.add(input);
  try {
    if (Array.isArray(input)) {
      return input.map((item) => lamSachNoiBo(item, daDuyet, doSau + 1));
    }

    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      const normalizedKey = key.toLowerCase().replace(/[_-]/g, '');
      if (KHOA_NHAY_CAM.has(normalizedKey)) {
        continue;
      }
      const cleaned = lamSachNoiBo(val, daDuyet, doSau + 1);
      if (cleaned !== undefined) {
        out[key] = cleaned;
      }
    }
    return out;
  } finally {
    daDuyet.delete(input);
  }
}

export function loaiBoDuLieuNhayCam(input: unknown): unknown {
  return lamSachNoiBo(input, new WeakSet<object>(), 0);
}
