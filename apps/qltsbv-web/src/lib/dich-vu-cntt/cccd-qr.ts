import {
  layDichVuNhanVienThuocHopDong,
  type DinhNghiaDichVu,
  type HopDongDichVu,
  type NhanVienDichVu,
} from './types';

export interface KetQuaPhanTichQrCccd {
  soCccd: string;
  soCmndCu?: string;
  hoTen?: string;
  /** Ngày sinh định dạng hiển thị DD/MM/YYYY */
  ngaySinh?: string;
  /** Ngày sinh định dạng chuẩn ISO YYYY-MM-DD để điền trực tiếp vào form */
  ngaySinhIso?: string;
  gioiTinh?: string;
  diaChi?: string;
  ngayCap?: string;
  laChuanCccd: boolean;
  chuoiGoc: string;
}

export function boDauTiengViet(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function tachNgayTuCccd(
  ddmmyyyy: string | undefined,
): { hienThi: string; iso: string } | undefined {
  if (!ddmmyyyy) return undefined;
  const digits = ddmmyyyy.replace(/\D/g, '');
  if (digits.length !== 8) return undefined;
  const dd = digits.slice(0, 2);
  const mm = digits.slice(2, 4);
  const yyyy = digits.slice(4, 8);
  const y = Number(yyyy);
  const m = Number(mm);
  const d = Number(dd);
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return undefined;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return undefined;
  }
  return {
    hienThi: `${dd}/${mm}/${yyyy}`,
    iso: `${yyyy}-${mm}-${dd}`,
  };
}

/**
 * Phân tích chuỗi QR trên CCCD gắn chip Việt Nam:
 * `soCccd|soCmndCu|hoTen|ngaySinh(DDMMYYYY)|gioiTinh|diaChi|ngayCap(DDMMYYYY)`
 * Cũng hỗ trợ chuỗi chỉ chứa 12 chữ số CCCD.
 */
export function phanTichChuoiQrCccd(raw: string): KetQuaPhanTichQrCccd | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  if (cleaned.includes('|')) {
    const parts = cleaned.split('|').map((p) => p.trim());
    const cccdPart = (parts[0] ?? '').replace(/\D/g, '');
    if (/^\d{12}$/.test(cccdPart)) {
      const ngaySinhParsed = tachNgayTuCccd(parts[3]);
      const ngayCapParsed = tachNgayTuCccd(parts[6]);
      return {
        soCccd: cccdPart,
        soCmndCu: parts[1] || undefined,
        hoTen: parts[2] || undefined,
        ngaySinh: ngaySinhParsed?.hienThi,
        ngaySinhIso: ngaySinhParsed?.iso,
        gioiTinh: parts[4] || undefined,
        diaChi: parts[5] || undefined,
        ngayCap: ngayCapParsed?.hienThi,
        laChuanCccd: true,
        chuoiGoc: cleaned,
      };
    }
  }

  const cccdMatch = cleaned.match(/\b(\d{12})\b/);
  if (cccdMatch?.[1]) {
    return {
      soCccd: cccdMatch[1],
      laChuanCccd: false,
      chuoiGoc: cleaned,
    };
  }

  return null;
}

export function cheBotSoCccd(soCccd: string): string {
  const digits = soCccd.replace(/\D/g, '');
  if (digits.length < 8) return soCccd;
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`;
}

export type NguonKhopTimKiem =
  | 'QR_CCCD'
  | 'MA_NV'
  | 'CCCD'
  | 'HO_TEN'
  | 'KHOA_PHONG'
  | 'DICH_VU'
  | 'HOP_DONG';

export interface TuyChonTimKiemNhanVien {
  danhMucMap?: ReadonlyMap<string, Pick<DinhNghiaDichVu, 'tenDichVu' | 'maKhoa'>>;
  hopDongKhop?: ReadonlyArray<Pick<HopDongDichVu, 'id' | 'trangThai' | 'dichVuLienQuanIds'>>;
}

export interface KetQuaKhopTimKiemNhanVien {
  khop: boolean;
  nguonKhop?: NguonKhopTimKiem;
  /** Các danh mục dịch vụ của nhân viên khớp trực tiếp với từ khóa dịch vụ / hợp đồng */
  dichVuIdsKhop?: string[];
}

function khopTenHoacMaDichVu(vanBan: string, qNorm: string): boolean {
  if (qNorm.length < 2) return false;
  const norm = boDauTiengViet(vanBan);
  if (!norm) return false;
  const words = norm.split(/[^a-z0-9]+/).filter(Boolean);
  if (qNorm.length === 2) {
    return words.some((w) => w.startsWith(qNorm));
  }
  if (norm.includes(qNorm)) return true;
  const qTokens = qNorm.split(/\s+/).filter(Boolean);
  if (qTokens.length > 1) {
    return qTokens.every((tk) =>
      tk.length <= 2 ? words.some((w) => w.startsWith(tk)) : norm.includes(tk),
    );
  }
  return false;
}

export function khopTimKiemNhanVien(
  nv: NhanVienDichVu,
  rawQuery: string,
  options?: TuyChonTimKiemNhanVien,
): KetQuaKhopTimKiemNhanVien {
  const trimmed = rawQuery.trim();
  if (!trimmed) return { khop: true };

  // Tự nhận diện nếu người dùng dán chuỗi QR CCCD hoặc quét bằng súng QR cầm tay USB
  const parsedQr = phanTichChuoiQrCccd(trimmed);
  if (parsedQr?.laChuanCccd) {
    if (nv.soCccd === parsedQr.soCccd) {
      return { khop: true, nguonKhop: 'QR_CCCD' };
    }
    if (parsedQr.hoTen && boDauTiengViet(nv.hoTen) === boDauTiengViet(parsedQr.hoTen)) {
      return { khop: true, nguonKhop: 'QR_CCCD' };
    }
    return { khop: false };
  }

  const qNorm = boDauTiengViet(trimmed);
  const qDigits = trimmed.replace(/\D/g, '');

  let nguonCaNhan: NguonKhopTimKiem | undefined;
  if (boDauTiengViet(nv.maNhanVien).includes(qNorm)) {
    nguonCaNhan = 'MA_NV';
  } else if (qDigits.length >= 3 && nv.soCccd.includes(qDigits)) {
    nguonCaNhan = 'CCCD';
  } else if (boDauTiengViet(nv.hoTen).includes(qNorm)) {
    nguonCaNhan = 'HO_TEN';
  } else if (
    boDauTiengViet(nv.khoaPhong).includes(qNorm) ||
    boDauTiengViet(nv.chucDanh ?? '').includes(qNorm)
  ) {
    nguonCaNhan = 'KHOA_PHONG';
  }

  const dichVuKhopSet = new Set<string>();
  let coKhopDichVu = false;
  let coKhopHopDong = false;

  if (qNorm.length >= 2) {
    for (const [dvKey, dv] of Object.entries(nv.dichVu)) {
      if (!dv.daCap || dv.tinhTrangThuHoi === 'DA_THU_HOI') continue;
      const danhMucId = dv.danhMucDichVuId || dvKey;
      const dm = options?.danhMucMap?.get(danhMucId);

      const khopTenDv = Boolean(
        dm &&
          (khopTenHoacMaDichVu(dm.tenDichVu, qNorm) ||
            khopTenHoacMaDichVu(dm.maKhoa.replace(/_/g, ' '), qNorm)),
      );

      const khopThongTinDv =
        qNorm.length >= 3 &&
        (boDauTiengViet(dv.thongTinQuanLy).includes(qNorm) ||
          Boolean(dv.chiTietPhu && boDauTiengViet(dv.chiTietPhu).includes(qNorm)) ||
          Boolean(dv.nguoiPhuTrach && boDauTiengViet(dv.nguoiPhuTrach).includes(qNorm)) ||
          Object.values(dv.giaTriTruong ?? {}).some((val) => boDauTiengViet(val).includes(qNorm)));

      if (khopTenDv || khopThongTinDv) {
        dichVuKhopSet.add(danhMucId);
        coKhopDichVu = true;
      }
    }

    if (options?.hopDongKhop && options.hopDongKhop.length > 0) {
      for (const hd of options.hopDongKhop) {
        const dsKhopHd = layDichVuNhanVienThuocHopDong(nv, hd);
        if (dsKhopHd.length > 0) {
          coKhopHopDong = true;
          for (const item of dsKhopHd) {
            dichVuKhopSet.add(item.dichVuId);
          }
        }
      }
    }
  }

  const dichVuIdsKhop = dichVuKhopSet.size > 0 ? Array.from(dichVuKhopSet) : undefined;

  if (nguonCaNhan) {
    return { khop: true, nguonKhop: nguonCaNhan, dichVuIdsKhop };
  }
  if (coKhopDichVu) {
    return { khop: true, nguonKhop: 'DICH_VU', dichVuIdsKhop };
  }
  if (coKhopHopDong) {
    return { khop: true, nguonKhop: 'HOP_DONG', dichVuIdsKhop };
  }

  return { khop: false };
}
