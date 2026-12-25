/**
 * Quy ước đặt mã máy tính chuẩn QLHT-IT: `[LOẠI]-[KHOA]-[STT]`
 * Ví dụ: `PC-IT-01`, `PC-TC-01`, `PC-KK2-01`, `LT-BGD-01`, `WS-CDHA-01`.
 *
 * Lưu ý bảo toàn hợp đồng: giữ nguyên `maKhoaPhong` gốc trong CSDL (`PCNTT`, `PHCQT`, `KCC`...)
 * cho mô hình 3D, bản vẽ CAD và icon; chỉ ánh xạ sang mã ngắn khi sinh mã máy tính.
 */

export const TIEN_TO_LOAI_MAY_TINH: Record<string, string> = {
  MAY_BAN: 'PC',
  LAPTOP: 'LT',
  ALL_IN_ONE: 'AIO',
  MAY_TRAM: 'WS',
  MINI_PC: 'MP',
};

/** Bảng ánh xạ 43 đơn vị thực tế BVĐHNCT sang mã ngắn 2–5 ký tự (100% duy nhất, không trùng) */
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

export function goiYMaMayTinhTiepTheo(
  loaiMay: string | null | undefined,
  maKhoaPhong: string | null | undefined,
  danhSachMaHienCo: Iterable<string | null | undefined>,
): string {
  const tienTo = layTienToLoaiMay(loaiMay);
  const maKhoa = layMaNganKhoaPhong(maKhoaPhong);
  const dauMa = `${tienTo}-${maKhoa}-`;

  const tapMa = new Set<string>();
  let soLonNhat = 0;

  for (const raw of danhSachMaHienCo) {
    if (!raw) continue;
    const chuan = raw.trim().toUpperCase();
    if (!chuan) continue;
    tapMa.add(chuan);
    if (chuan.startsWith(dauMa)) {
      const phanDuoi = chuan.slice(dauMa.length);
      if (/^\d+$/.test(phanDuoi)) {
        const num = Number.parseInt(phanDuoi, 10);
        if (Number.isFinite(num) && num > soLonNhat) {
          soLonNhat = num;
        }
      }
    }
  }

  let stt = soLonNhat + 1;
  let ketQua = taoMaMayTinh(loaiMay, maKhoaPhong, stt);
  while (tapMa.has(ketQua)) {
    stt += 1;
    ketQua = taoMaMayTinh(loaiMay, maKhoaPhong, stt);
  }
  return ketQua;
}
