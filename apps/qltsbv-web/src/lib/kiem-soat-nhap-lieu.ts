import type * as React from 'react';

export type KieuNhapLieu =
  | 'tu-do'
  | 'so-nguyen-duong'
  | 'so-nguyen'
  | 'chu-so'
  | 'so-thap-phan'
  | 'ten-dang-nhap'
  | 'ma-snake-case'
  | 'ma-dinh-danh'
  | 'hostname'
  | 'dia-chi-ipv4'
  | 'dia-chi-mac'
  | 'email';

export interface ThuocTinhMacDinhKieuNhap {
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  pattern?: string;
  autoCapitalize?: string;
  autoCorrect?: string;
  spellCheck?: boolean;
  classNameThem?: string;
  boMinMaxStep?: boolean;
}

const KIEU_HO_TRO_CON_TRO = new Set(['text', 'search', 'url', 'tel', 'password']);

export function hoTroConTroVungChon(el: HTMLInputElement): boolean {
  return KIEU_HO_TRO_CON_TRO.has(el.type);
}

/**
 * Cac kieu truong thuan so khong bao gio can to hop dau tieng Viet (IME),
 * nen can loc ngay ca khi bo go dang mo composition de tranh ky tu la nhu `` ` `` hoac chu cai.
 */
export function laKieuNhapChiSo(kieu: KieuNhapLieu): boolean {
  return (
    kieu === 'chu-so' ||
    kieu === 'so-nguyen' ||
    kieu === 'so-nguyen-duong' ||
    kieu === 'so-thap-phan' ||
    kieu === 'dia-chi-ipv4'
  );
}

/**
 * Suy dien kieu nhap nghiem ngat tu thuoc tinh HTML san co (type="number", type="tel", type="email", inputMode)
 * khi khong truyen prop kieuNhap tuong minh.
 */
export function suyDienKieuNhapTuThuocTinh(props: {
  kieuNhap?: KieuNhapLieu;
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  min?: number | string;
  step?: number | string;
}): KieuNhapLieu {
  if (props.kieuNhap) return props.kieuNhap;

  if (props.type === 'number') {
    const stepStr = props.step !== undefined ? String(props.step).trim().toLowerCase() : '';
    const laThapPhan =
      stepStr === 'any' ||
      (stepStr !== '' && !Number.isInteger(Number(stepStr)) && Number.isFinite(Number(stepStr)));
    if (laThapPhan) return 'so-thap-phan';

    if (props.min !== undefined && props.min !== '') {
      const minNum = Number(props.min);
      if (Number.isFinite(minNum) && minNum >= 1) return 'so-nguyen-duong';
    }
    return 'so-nguyen';
  }

  if (props.type === 'tel') return 'chu-so';
  if (props.type === 'email') return 'email';
  if (props.inputMode === 'numeric') return 'chu-so';
  if (props.inputMode === 'decimal') return 'so-thap-phan';

  return 'tu-do';
}

export function layThuocTinhMacDinhTheoKieuNhap(
  kieu: KieuNhapLieu,
  typeGoc?: React.HTMLInputTypeAttribute,
): ThuocTinhMacDinhKieuNhap {
  switch (kieu) {
    case 'so-nguyen-duong':
    case 'so-nguyen':
    case 'chu-so':
      return {
        type: 'text',
        inputMode: 'numeric',
        pattern: '[0-9]*',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
        classNameThem: 'tabular-nums',
        boMinMaxStep: true,
      };
    case 'so-thap-phan':
      return {
        type: 'text',
        inputMode: 'decimal',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
        classNameThem: 'tabular-nums',
        boMinMaxStep: true,
      };
    case 'dia-chi-ipv4':
      return {
        type: 'text',
        inputMode: 'decimal',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
        classNameThem: 'tabular-nums',
      };
    case 'dia-chi-mac':
    case 'ma-dinh-danh':
      return {
        type: 'text',
        autoCapitalize: 'characters',
        autoCorrect: 'off',
        spellCheck: false,
      };
    case 'ten-dang-nhap':
    case 'ma-snake-case':
    case 'hostname':
      return {
        type: 'text',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
      };
    case 'email':
      return {
        type: typeGoc ?? 'email',
        inputMode: 'email',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
      };
    case 'tu-do':
    default:
      return {};
  }
}

/**
 * Loc chuoi nhap theo dung tap ky tu & quy tac bat buoc cua tung kieu truong.
 * La nguon quy tac duy nhat cho keydown, paste, change va compositionend.
 */
export function locGiaTriNhap(giaTri: string, kieu: KieuNhapLieu): string {
  if (kieu === 'tu-do' || giaTri.length === 0) return giaTri;

  switch (kieu) {
    case 'so-nguyen-duong':
      return giaTri.replace(/\D+/g, '').replace(/^0+/, '');

    case 'so-nguyen':
      return giaTri.replace(/\D+/g, '').replace(/^0+(?=\d)/, '');

    case 'chu-so':
      return giaTri.replace(/\D+/g, '');

    case 'so-thap-phan': {
      const chiSoVaCham = giaTri.replace(/,/g, '.').replace(/[^0-9.]+/g, '');
      const dauChamDau = chiSoVaCham.indexOf('.');
      const motDauCham =
        dauChamDau === -1
          ? chiSoVaCham
          : `${chiSoVaCham.slice(0, dauChamDau + 1)}${chiSoVaCham.slice(dauChamDau + 1).replace(/\./g, '')}`;
      if (motDauCham.startsWith('.')) return `0${motDauCham}`;
      return motDauCham.replace(/^0+(?=\d)/, '');
    }

    case 'ten-dang-nhap':
    case 'hostname':
      return giaTri.replace(/[^a-zA-Z0-9._-]+/g, '');

    case 'ma-snake-case':
      return giaTri.toLowerCase().replace(/[^a-z0-9_]+/g, '');

    case 'ma-dinh-danh':
      return giaTri.toUpperCase().replace(/[^A-Z0-9._/-]+/g, '');

    case 'dia-chi-ipv4': {
      const sach = giaTri.replace(/[^0-9.]+/g, '');
      let ketQua = '';
      let soDauCham = 0;
      let soChuSoOctet = 0;
      for (const ch of sach) {
        if (ch === '.') {
          if (ketQua.length === 0 || ketQua.endsWith('.') || soDauCham >= 3) continue;
          soDauCham += 1;
          soChuSoOctet = 0;
          ketQua += '.';
        } else {
          if (soChuSoOctet >= 3) continue;
          soChuSoOctet += 1;
          ketQua += ch;
        }
      }
      return ketQua;
    }

    case 'dia-chi-mac':
      return giaTri.toUpperCase().replace(/[^0-9A-F:.-]+/g, '');

    case 'email': {
      const sach = giaTri.replace(/[^a-zA-Z0-9._%+\-@]+/g, '');
      const viTriAt = sach.indexOf('@');
      if (viTriAt === -1) return sach;
      return `${sach.slice(0, viTriAt + 1)}${sach.slice(viTriAt + 1).replace(/@/g, '')}`;
    }

    default:
      return giaTri;
  }
}

export function coTheNhapKyTu(params: {
  key: string;
  kieu: KieuNhapLieu;
  giaTriHienTai: string;
  selStart: number | null;
  selEnd: number | null;
  maxLength?: number;
}): boolean {
  const { key, kieu, giaTriHienTai, selStart, selEnd, maxLength } = params;
  if (kieu === 'tu-do') return true;

  if (selStart === null || selEnd === null) {
    if (locGiaTriNhap(key, kieu).length === 0) return false;
    if (kieu === 'email' && key === '@' && giaTriHienTai.includes('@')) return false;
    return true;
  }

  const truoc = giaTriHienTai.slice(0, selStart);
  const sau = giaTriHienTai.slice(selEnd);
  const khongCoPhim = locGiaTriNhap(`${truoc}${sau}`, kieu);
  const coPhim = locGiaTriNhap(`${truoc}${key}${sau}`, kieu);

  if (coPhim === khongCoPhim) return false;
  if (maxLength !== undefined && maxLength > 0 && coPhim.length > maxLength) return false;
  return true;
}

export function tinhViTriConTroSauKhiLoc(
  giaTriTho: string,
  conTroTho: number | null,
  kieu: KieuNhapLieu,
  giaTriDaLoc: string,
): number | null {
  if (conTroTho === null) return null;
  const tienToDaLoc = locGiaTriNhap(giaTriTho.slice(0, conTroTho), kieu);
  return Math.min(tienToDaLoc.length, giaTriDaLoc.length);
}
