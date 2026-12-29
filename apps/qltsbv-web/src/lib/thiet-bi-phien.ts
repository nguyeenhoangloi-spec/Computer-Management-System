export type LoaiIconThietBiPhien = 'web' | 'android';

export const CAP_ICON_THIET_BI_PHIEN: Record<
  LoaiIconThietBiPhien,
  { readonly light: string; readonly dark: string }
> = {
  web: {
    light: '/brand/icon-phien/light/web.svg',
    dark: '/brand/icon-phien/dark/web.svg',
  },
  android: {
    light: '/brand/icon-phien/light/android.svg',
    dark: '/brand/icon-phien/dark/android.svg',
  },
};

export const DUONG_DAN_ICON_THIET_BI_PHIEN: Record<LoaiIconThietBiPhien, string> = {
  web: CAP_ICON_THIET_BI_PHIEN.web.light,
  android: CAP_ICON_THIET_BI_PHIEN.android.light,
};

export interface ThongTinThietBiPhien {
  /** Tên trình duyệt hoặc thiết bị chính (dòng 1 đậm, ví dụ: "Chrome 134", "iPhone · Safari") */
  tenThietBi: string;
  /** Ứng dụng & hệ điều hành (dòng 2, ví dụ: "QLHT-IT Web, Windows") */
  nenTang: string;
  /** Địa chỉ IP đã chuẩn hóa gọn (dòng 3 mờ, ví dụ: "127.0.0.1", "192.168.1.24") */
  ipHienThi: string;
  /** Loại icon đại diện cho thiết bị/nền tảng (Web hoặc Android) */
  loaiIcon: LoaiIconThietBiPhien;
}

/** Chuẩn hóa địa chỉ IP (bỏ tiền tố IPv6-mapped IPv4 và gom loopback ::1 về 127.0.0.1) */
export function chuanHoaIpPhien(diaChiIp: string | null | undefined): string {
  const raw = diaChiIp?.trim();
  if (!raw) return 'Không rõ IP';
  if (raw === '::1' || raw === '0:0:0:0:0:0:0:1' || raw === '::ffff:127.0.0.1') {
    return '127.0.0.1';
  }
  if (raw.toLowerCase().startsWith('::ffff:')) {
    return raw.slice(7);
  }
  return raw;
}

function tachTrinhDuyet(ua: string): string | null {
  const patterns: Array<[RegExp, string]> = [
    [/coc_coc_browser\/(\d+)/i, 'Cốc Cốc'],
    [/EdgA?\/(\d+)/i, 'Edge'],
    [/OPR\/(\d+)/i, 'Opera'],
    [/SamsungBrowser\/(\d+)/i, 'Samsung Internet'],
    [/FxiOS\/(\d+)/i, 'Firefox'],
    [/Firefox\/(\d+)/i, 'Firefox'],
    [/CriOS\/(\d+)/i, 'Chrome'],
    [/Chrome\/(\d+)/i, 'Chrome'],
    [/Version\/(\d+).*Safari/i, 'Safari'],
  ];

  for (const [regex, ten] of patterns) {
    const match = ua.match(regex);
    if (match) {
      const ver = match[1];
      return ver ? `${ten} ${ver}` : ten;
    }
  }
  if (/Safari/i.test(ua)) return 'Safari';
  return null;
}

function tachHeDieuHanh(ua: string): {
  tenHdh: string;
  tenMayMobile?: string;
  loaiIcon: LoaiIconThietBiPhien;
} {
  if (/iPad/i.test(ua)) {
    const ver = ua.match(/OS (\d+)[._](\d+)?/i);
    return {
      tenHdh: ver ? `iPadOS ${ver[1]}` : 'iPadOS',
      tenMayMobile: 'iPad',
      loaiIcon: 'web',
    };
  }

  if (/iPhone|iPod/i.test(ua)) {
    const ver = ua.match(/OS (\d+)[._](\d+)?/i);
    return {
      tenHdh: ver ? `iOS ${ver[1]}` : 'iOS',
      tenMayMobile: 'iPhone',
      loaiIcon: 'web',
    };
  }

  if (/Android/i.test(ua)) {
    const ver = ua.match(/Android\s+(\d+(?:\.\d+)?)/i);
    const modelMatch = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|[;)])/i);
    const modelRaw = modelMatch?.[1]?.trim();
    const tenMayMobile =
      modelRaw && modelRaw.toUpperCase() !== 'K' && modelRaw.length >= 2 && modelRaw.length <= 36
        ? modelRaw
        : undefined;
    return {
      tenHdh: ver ? `Android ${ver[1]}` : 'Android',
      tenMayMobile,
      loaiIcon: 'android',
    };
  }

  if (/Windows NT/i.test(ua)) {
    return { tenHdh: 'Windows', loaiIcon: 'web' };
  }

  if (/Mac OS X|Macintosh/i.test(ua)) {
    return { tenHdh: 'macOS', loaiIcon: 'web' };
  }

  if (/CrOS/i.test(ua)) {
    return { tenHdh: 'ChromeOS', loaiIcon: 'web' };
  }

  if (/Linux/i.test(ua)) {
    return { tenHdh: 'Linux', loaiIcon: 'web' };
  }

  return { tenHdh: 'Trình duyệt', loaiIcon: 'web' };
}

/**
 * Phân tích chuỗi `userAgent` & IP phiên đăng nhập thành thông tin hiển thị
 * theo bố cục Phiên đăng nhập đang hoạt động (Active Sessions) bằng dữ liệu có sẵn từ API.
 */
export function phanTichThietBiPhien(
  userAgent: string | null | undefined,
  diaChiIp: string | null | undefined,
  laPhienHienTai = false,
): ThongTinThietBiPhien {
  const ipHienThi = chuanHoaIpPhien(diaChiIp);
  const ua = userAgent?.trim() ?? '';

  if (!ua) {
    return {
      tenThietBi: laPhienHienTai ? 'Trình duyệt hiện tại' : 'Trình duyệt web',
      nenTang: 'QLHT-IT Web',
      ipHienThi,
      loaiIcon: 'web',
    };
  }

  const trinhDuyet = tachTrinhDuyet(ua);
  const { tenHdh, tenMayMobile, loaiIcon } = tachHeDieuHanh(ua);

  const tenThietBi =
    tenMayMobile && trinhDuyet
      ? `${tenMayMobile} · ${trinhDuyet}`
      : tenMayMobile ?? trinhDuyet ?? (laPhienHienTai ? 'Trình duyệt hiện tại' : 'Trình duyệt web');

  const nenTang = tenHdh === 'Trình duyệt' ? 'QLHT-IT Web' : `QLHT-IT Web, ${tenHdh}`;

  return {
    tenThietBi,
    nenTang,
    ipHienThi,
    loaiIcon,
  };
}

const THU_NGAN_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

/** Định dạng thời điểm hoạt động gần nhất thật gọn ở mép phải hàng phiên (09:53 / Hôm qua / T2–CN / 18/12) */
export function dinhDangThoiGianPhien(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000);

  if (diffDays <= 0) {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  }
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays < 7) return THU_NGAN_VI[date.getDay()] ?? '—';

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  if (date.getFullYear() === now.getFullYear()) {
    return `${dd}/${mm}`;
  }
  return `${dd}/${mm}/${date.getFullYear()}`;
}
