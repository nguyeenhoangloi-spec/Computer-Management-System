import type { MacSuggestOption } from '@/components/ui/mac-suggest-input';
import type { MayTinhGoiYDto } from '@/lib/dich-vu-cntt/api';
import { boDauTiengViet } from '@/lib/dich-vu-cntt/cccd-qr';
import type { DichVuHeThong, DinhNghiaDichVu, NhanVienDichVu } from '@/lib/dich-vu-cntt/types';

function chuanHoaKhoa(text: string): string {
  return boDauTiengViet(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Tach gia tri vi du tu chuoi placeholder (VD: "VD: Office 365 A3 for students use benefit").
 * Chi tra ve mang goi y sach khi placeholder la mot/vai vi du cu the, bo qua huong dan chung.
 */
export function trichViDuTuPlaceholder(placeholder?: string | null): string[] {
  if (!placeholder) return [];
  const match = /^(?:vd|ví\s*dụ|vi\s*du)\s*:\s*(.+)$/i.exec(placeholder.trim());
  if (!match?.[1]) return [];
  const raw = match[1].trim().replace(/\.+$/, '').trim();
  if (!raw || raw.length < 3) return [];
  // Neu co dau phay ngan giua cac vi du ngan (VD: "Office 365 A3, Microsoft 365 Business")
  if (raw.includes(',') && raw.length <= 90) {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);
  }
  return [raw];
}

/**
 * Dem tan suat cac gia tri xuat hien nhieu, tra ve danh sach MacSuggestOption da xep giam dan.
 */
export function xepHangGoiYTheoTanSuat(
  cacGiaTri: ReadonlyArray<string | null | undefined>,
  boSungMacDinh: ReadonlyArray<{ value: string; label?: string; meta?: string }> = [],
  gioiHan = 10,
): MacSuggestOption[] {
  const counts = new Map<string, { value: string; count: number }>();

  for (const raw of cacGiaTri) {
    if (!raw) continue;
    const sach = raw.trim();
    if (!sach) continue;
    const key = chuanHoaKhoa(sach);
    if (!key) continue;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { value: sach, count: 1 });
    }
  }

  const ranked = Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, 'vi'))
    .map<MacSuggestOption>((entry) => ({
      value: entry.value,
      meta: entry.count >= 2 ? `${entry.count} lần` : undefined,
    }));

  const seen = new Set(ranked.map((item) => chuanHoaKhoa(item.value)));
  for (const extra of boSungMacDinh) {
    const sach = extra.value.trim();
    if (!sach) continue;
    const key = chuanHoaKhoa(sach);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    ranked.push({
      value: sach,
      label: extra.label,
      meta: extra.meta,
    });
  }

  return ranked.slice(0, gioiHan);
}

/**
 * Tao goi y gia tri thuong dung cho mot truong dong (VD: goiBanQuyen, mayDangNhap, nhomQuyen...).
 */
export function taoGoiYTruongDongDichVu(params: {
  maTruong: string;
  placeholder?: string | null;
  danhMucId?: string;
  laOffice?: boolean;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
  mayTinhGoiY?: ReadonlyArray<MayTinhGoiYDto>;
}): MacSuggestOption[] {
  const {
    maTruong,
    placeholder,
    danhMucId,
    laOffice = false,
    dichVuHeThongList = [],
    danhSachNhanVien = [],
    mayTinhGoiY = [],
  } = params;

  // Truong May dang nhap: uu tien danh sach may tinh trong khoa/phong + cac may tung dung
  if (maTruong === 'mayDangNhap') {
    const seen = new Set<string>();
    const out: MacSuggestOption[] = [];

    // 1. May tinh trong khoa dang chon (tu API /may-tinh)
    for (const mt of mayTinhGoiY) {
      const value = (mt.tenMay || mt.maMayTinh || '').trim();
      if (!value) continue;
      const key = chuanHoaKhoa(value);
      if (seen.has(key)) continue;
      seen.add(key);
      const metaParts = [mt.maMayTinh !== value ? mt.maMayTinh : null, mt.hostname].filter(Boolean);
      out.push({
        value,
        meta: metaParts.length > 0 ? metaParts.join(' · ') : undefined,
      });
    }

    // 2. Cac ten may da tung nhap o dich vu he thong
    const rawValues: string[] = [];
    for (const ht of dichVuHeThongList) {
      if (danhMucId && ht.danhMucDichVuId !== danhMucId && ht.dichVuId !== danhMucId) continue;
      const v = ht.giaTriTruong?.mayDangNhap || ht.chiTietPhu;
      if (v) rawValues.push(v);
    }
    for (const opt of xepHangGoiYTheoTanSuat(rawValues, [], 12)) {
      const key = chuanHoaKhoa(opt.value);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(opt);
    }
    return out.slice(0, 14);
  }

  const rawValues: string[] = [];
  const tachThanhPhanGoi: string[] = [];

  for (const ht of dichVuHeThongList) {
    if (danhMucId && ht.danhMucDichVuId !== danhMucId && ht.dichVuId !== danhMucId) continue;
    const v = ht.giaTriTruong?.[maTruong];
    if (v && v.trim()) {
      rawValues.push(v);
      if (maTruong === 'goiBanQuyen' && v.includes(',')) {
        for (const part of v.split(',')) {
          const p = part.trim();
          if (p.length >= 6) tachThanhPhanGoi.push(p);
        }
      }
    }
  }

  for (const nv of danhSachNhanVien) {
    if (danhMucId) {
      const dv = nv.dichVu[danhMucId];
      const v = dv?.giaTriTruong?.[maTruong];
      if (v && v.trim()) rawValues.push(v);
    } else {
      for (const dv of Object.values(nv.dichVu)) {
        const v = dv?.giaTriTruong?.[maTruong];
        if (v && v.trim()) rawValues.push(v);
      }
    }
  }

  const extras: Array<{ value: string; meta?: string }> = [];
  if (laOffice && maTruong === 'goiBanQuyen') {
    // Tach goi Office thanh phan pho bien (VD: "Office 365 A3 for students use benefit")
    const partCounts = new Map<string, { value: string; count: number }>();
    for (const p of tachThanhPhanGoi) {
      const key = chuanHoaKhoa(p);
      const cur = partCounts.get(key);
      if (cur) cur.count += 1;
      else partCounts.set(key, { value: p, count: 1 });
    }
    const officeParts = Array.from(partCounts.values())
      .filter((x) => /office|microsoft\s*365/i.test(x.value))
      .sort((a, b) => b.count - a.count);
    for (const part of officeParts) {
      extras.push({ value: part.value, meta: 'Gói gọn' });
    }
    extras.push(
      { value: 'Office 365 A3 for students use benefit', meta: 'Gợi ý' },
      { value: 'Microsoft 365 Business Standard', meta: 'Gợi ý' },
    );
  } else {
    for (const ex of trichViDuTuPlaceholder(placeholder)) {
      extras.push({ value: ex, meta: 'Ví dụ' });
    }
  }

  return xepHangGoiYTheoTanSuat(rawValues, extras, 10);
}

/**
 * Tao goi y ten he thong / doi tuong ap dung (theo tan suat + ten dich vu & khoa dang chon).
 */
export function taoGoiYTenDoiTuong(params: {
  dinhNghia?: DinhNghiaDichVu;
  tenDonViDangChon?: string | null;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
}): MacSuggestOption[] {
  const { dinhNghia, tenDonViDangChon, dichVuHeThongList = [] } = params;
  const rawValues: string[] = [];
  for (const ht of dichVuHeThongList) {
    if (dinhNghia && ht.danhMucDichVuId !== dinhNghia.id && ht.dichVuId !== dinhNghia.id) continue;
    if (ht.tenDoiTuong.trim()) rawValues.push(ht.tenDoiTuong);
  }

  const extras: Array<{ value: string; meta?: string }> = [];
  if (dinhNghia && tenDonViDangChon && tenDonViDangChon !== 'Toàn bệnh viện') {
    extras.push({
      value: `${dinhNghia.tenDichVu} - ${tenDonViDangChon}`,
      meta: 'Theo khoa',
    });
  }
  return xepHangGoiYTheoTanSuat(rawValues, extras, 8);
}

/**
 * Tao goi y nguoi phu trach thuong dung.
 */
export function taoGoiYNguoiPhuTrach(params: {
  dinhNghia?: DinhNghiaDichVu;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
}): MacSuggestOption[] {
  const { dinhNghia, dichVuHeThongList = [], danhSachNhanVien = [] } = params;
  const rawValues: string[] = [];
  for (const ht of dichVuHeThongList) {
    if (ht.nguoiPhuTrach?.trim()) rawValues.push(ht.nguoiPhuTrach);
  }
  for (const nv of danhSachNhanVien) {
    for (const dv of Object.values(nv.dichVu)) {
      if (dv?.nguoiPhuTrach?.trim()) rawValues.push(dv.nguoiPhuTrach);
    }
  }
  const extras: Array<{ value: string; meta?: string }> = [];
  if (dinhNghia?.nguoiPhuTrachMacDinh?.trim()) {
    extras.push({ value: dinhNghia.nguoiPhuTrachMacDinh.trim(), meta: 'Mặc định' });
  }
  return xepHangGoiYTheoTanSuat(rawValues, extras, 8);
}

/**
 * Tao goi y email nhan nhac han thuong dung.
 */
export function taoGoiYEmailNhacHan(params: {
  gmailDuocCap?: string | null;
  dinhNghia?: DinhNghiaDichVu;
  emailNhacHanMacDinh?: ReadonlyArray<string>;
  dichVuHeThongList?: ReadonlyArray<DichVuHeThong>;
  danhSachNhanVien?: ReadonlyArray<NhanVienDichVu>;
}): MacSuggestOption[] {
  const {
    gmailDuocCap,
    dinhNghia,
    emailNhacHanMacDinh = [],
    dichVuHeThongList = [],
    danhSachNhanVien = [],
  } = params;
  const rawValues: string[] = [];
  for (const ht of dichVuHeThongList) {
    for (const em of ht.emailThongBao ?? []) {
      if (em.trim()) rawValues.push(em.trim());
    }
  }
  for (const nv of danhSachNhanVien) {
    for (const dv of Object.values(nv.dichVu)) {
      for (const em of dv?.emailThongBao ?? []) {
        if (em.trim()) rawValues.push(em.trim());
      }
    }
  }
  const extras: Array<{ value: string; meta?: string }> = [];
  for (const em of emailNhacHanMacDinh) {
    if (em.trim()) extras.push({ value: em.trim(), meta: 'Mặc định' });
  }
  for (const em of dinhNghia?.emailThongBaoMacDinh ?? []) {
    if (em.trim()) extras.push({ value: em.trim(), meta: 'Danh mục' });
  }
  const ranked = xepHangGoiYTheoTanSuat(rawValues, extras, 8);
  const gmailSach = gmailDuocCap?.trim();
  if (!gmailSach) return ranked;
  const gmailKey = chuanHoaKhoa(gmailSach);
  return [
    { value: gmailSach, meta: 'Gmail được cấp' },
    ...ranked.filter((opt) => chuanHoaKhoa(opt.value) !== gmailKey),
  ].slice(0, 8);
}

/**
 * Tao goi y chuc danh nhan vien thuong dung.
 */
export function taoGoiYChucDanh(danhSachNhanVien: ReadonlyArray<NhanVienDichVu>): MacSuggestOption[] {
  return xepHangGoiYTheoTanSuat(
    danhSachNhanVien.map((nv) => nv.chucDanh),
    [
      { value: 'Bác sĩ điều trị', meta: 'Gợi ý' },
      { value: 'Điều dưỡng viên', meta: 'Gợi ý' },
      { value: 'Kỹ thuật viên y học', meta: 'Gợi ý' },
      { value: 'Chuyên viên CNTT', meta: 'Gợi ý' },
    ],
    8,
  );
}
