import { BadRequestException } from '@nestjs/common';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function chuanHoaChuoiQuery(
  val: unknown,
  tenThamSo = 'query',
  doDaiToiDa = 200,
): string | undefined {
  if (val === undefined || val === null) return undefined;

  let rawStr: string | undefined;
  if (typeof val === 'string') {
    rawStr = val;
  } else if (Array.isArray(val)) {
    const last = val[val.length - 1];
    if (typeof last === 'string') {
      rawStr = last;
    }
  }

  if (rawStr === undefined) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: `Tham số "${tenThamSo}" không đúng kiểu chuỗi ký tự.`,
    });
  }

  const cleaned = (rawStr.includes('\u0000') ? rawStr.split('\u0000').join('') : rawStr).trim();
  if (cleaned.length > doDaiToiDa) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: `Tham số "${tenThamSo}" vượt quá độ dài tối đa (${doDaiToiDa} ký tự).`,
    });
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

export function chuanHoaPhanTrang(
  trangRaw: unknown,
  kichThuocRaw: unknown,
  macDinhKichThuoc = 25,
  toiDaKichThuoc = 100,
): { trang: number; kichThuocTrang: number; skip: number } {
  const rawT = Array.isArray(trangRaw) ? trangRaw[trangRaw.length - 1] : trangRaw;
  const parsedTrang =
    rawT === undefined || rawT === null || rawT === '' ? 1 : Number(rawT);
  const trang = Number.isFinite(parsedTrang) ? Math.max(1, Math.trunc(parsedTrang)) : 1;

  const rawS = Array.isArray(kichThuocRaw) ? kichThuocRaw[kichThuocRaw.length - 1] : kichThuocRaw;
  const parsedSize =
    rawS === undefined || rawS === null || rawS === ''
      ? macDinhKichThuoc
      : Number(rawS);
  const kichThuocTrang = Number.isFinite(parsedSize)
    ? Math.min(toiDaKichThuoc, Math.max(1, Math.trunc(parsedSize)))
    : macDinhKichThuoc;

  return {
    trang,
    kichThuocTrang,
    skip: (trang - 1) * kichThuocTrang,
  };
}

export function chuanHoaSoNguyenTuyChon(
  val: unknown,
  tenThamSo: string,
  min = 0,
  max = 1_000_000,
): number | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  const scalar = Array.isArray(val) ? val[val.length - 1] : val;
  const n = typeof scalar === 'number' ? scalar : Number(scalar);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: `Tham số "${tenThamSo}" phải là số nguyên trong khoảng ${min}–${max}.`,
    });
  }
  return n;
}

export function kiemTraUuidTuyChon(
  val: unknown,
  tenThamSo: string,
): string | undefined {
  const trimmed = chuanHoaChuoiQuery(val, tenThamSo);
  if (!trimmed) return undefined;
  if (!UUID_REGEX.test(trimmed)) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: `Tham số "${tenThamSo}" không đúng định dạng mã định danh (UUID).`,
    });
  }
  return trimmed;
}

export function kiemTraDanhSachUuidTuyChon(
  vals: string[] | undefined | null,
  tenThamSo: string,
): string[] | undefined {
  if (!vals || vals.length === 0) return undefined;
  const ketQua: string[] = [];
  for (const raw of vals) {
    const clean = kiemTraUuidTuyChon(raw, tenThamSo);
    if (clean) ketQua.push(clean);
  }
  return ketQua.length > 0 ? [...new Set(ketQua)] : undefined;
}

export function kiemTraEnumTuyChon<T extends string>(
  val: unknown,
  tapHopHopLe: readonly T[],
  tenThamSo: string,
): T | undefined {
  const trimmed = chuanHoaChuoiQuery(val, tenThamSo);
  if (!trimmed) return undefined;
  if (!tapHopHopLe.includes(trimmed as T)) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: `Giá trị "${trimmed}" của tham số "${tenThamSo}" không hợp lệ.`,
    });
  }
  return trimmed as T;
}

export function chuanHoaKhoangNgay(
  tuNgayRaw: unknown,
  denNgayRaw: unknown,
): { tuNgay?: Date; denNgay?: Date } {
  let tuNgay: Date | undefined;
  let denNgay: Date | undefined;

  const tuStr = chuanHoaChuoiQuery(tuNgayRaw, 'tuNgay');
  if (tuStr) {
    const parsed = new Date(tuStr);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Tham số "tuNgay" không đúng định dạng ngày tháng.',
      });
    }
    tuNgay = parsed;
  }

  const denStr = chuanHoaChuoiQuery(denNgayRaw, 'denNgay');
  if (denStr) {
    const parsed = new Date(denStr);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException({
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Tham số "denNgay" không đúng định dạng ngày tháng.',
      });
    }
    denNgay = parsed;
  }

  if (tuNgay && denNgay && tuNgay.getTime() > denNgay.getTime()) {
    throw new BadRequestException({
      maLoi: 'DU_LIEU_KHONG_HOP_LE',
      thongDiep: 'Ngày bắt đầu ("tuNgay") không được lớn hơn ngày kết thúc ("denNgay").',
    });
  }

  return { tuNgay, denNgay };
}
