/**
 * Quy ước đặt mã máy tính chuẩn QLHT-IT dùng cho seed & chuyển đổi CSDL: `[LOẠI]-[KHOA]-[STT]`
 * Đồng bộ 1:1 với `apps/qltsbv-web/src/lib/ma-may-tinh.ts`.
 */

export const TIEN_TO_LOAI_MAY_TINH: Record<string, string> = {
  MAY_BAN: 'PC',
  LAPTOP: 'LT',
  ALL_IN_ONE: 'AIO',
  MAY_TRAM: 'WS',
  MINI_PC: 'MP',
};

export const MA_NGAN_KHOA_PHONG: Record<string, string> = {
  // Khối CNTT & Hành chính
  PCNTT: 'IT',
  PHCQT: 'TC',
  PTCKT: 'TCKT',
  PKHTH: 'KHTH',
  PQTTB: 'VTYT',
  PQLCL: 'QLCL',
  PCSKH: 'CSKH',
  PKHDV: 'PTDV',
  PTT: 'TT',
  PTTR: 'TTR',
  PDD: 'DD',
  PBGD: 'BGD',
  BQTTN: 'BQT',
  CTY: 'CTY',
  BTLCC: 'TLCC',

  // Khối Lâm sàng & Cận lâm sàng
  KCC: 'CC',
  KKB: 'KB',
  KK2: 'KK2',
  KK3: 'KK3',
  CDHA: 'CDHA',
  KNS: 'NS',
  KXN: 'XN',
  KDU: 'DUOC',
  KSN: 'SAN',
  KGM: 'GMHS',
  KKS: 'KSNK',
  KNT: 'NOI',
  KTM: 'TIM',
  KNH: 'NHI',
  KUB: 'UB',
  KNK: 'NGOAI',
  KPH: 'PHCN',
  KMH: 'TMH',
  KRH: 'NHA',
  QTM: 'THM',
  TTTC: 'TTTC',
  DNTNT: 'TNT',
  TDD: 'TDD',

  // Các Quầy tầng 1
  QHD: 'QHD',
  QTHU: 'QTHU',
  QDK: 'QDK',
  QTN: 'QTN',
  QPT: 'QPT',
};

export function layTienToLoaiMay(loaiMay?: string | null): string {
  if (!loaiMay) return 'PC';
  return TIEN_TO_LOAI_MAY_TINH[loaiMay.trim().toUpperCase()] ?? 'PC';
}

export function layMaNganKhoaPhong(maKhoaPhong?: string | null): string {
  const chuan = (maKhoaPhong ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'D')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '');

  if (!chuan) return 'BV';
  const mapped = MA_NGAN_KHOA_PHONG[chuan];
  if (mapped) return mapped;
  return chuan.slice(0, 6);
}

export function taoMaMayTinh(
  loaiMay: string | null | undefined,
  maKhoaPhong: string | null | undefined,
  soThuTu: number,
): string {
  const tienTo = layTienToLoaiMay(loaiMay);
  const maKhoa = layMaNganKhoaPhong(maKhoaPhong);
  const stt = String(Math.max(1, Math.floor(soThuTu))).padStart(2, '0');
  return `${tienTo}-${maKhoa}-${stt}`;
}
