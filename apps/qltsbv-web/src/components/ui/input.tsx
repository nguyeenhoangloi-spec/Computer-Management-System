'use client';

import * as React from 'react';
import {
  coTheNhapKyTu,
  hoTroConTroVungChon,
  laKieuNhapChiSo,
  layThuocTinhMacDinhTheoKieuNhap,
  locGiaTriNhap,
  suyDienKieuNhapTuThuocTinh,
  tinhViTriConTroSauKhiLoc,
  type KieuNhapLieu,
} from '@/lib/kiem-soat-nhap-lieu';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Rang buoc tap ky tu va dinh dang duoc phep nhap (toan cuc) */
  kieuNhap?: KieuNhapLieu;
}

function ganGiaTriVaPhatSuKienInput(el: HTMLInputElement, giaTriMoi: string) {
  const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (nativeSetter) {
    nativeSetter.call(el, giaTriMoi);
  } else {
    el.value = giaTriMoi;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function datConTroAnToan(el: HTMLInputElement, viTri: number | null) {
  if (viTri === null || !hoTroConTroVungChon(el)) return;
  try {
    el.setSelectionRange(viTri, viTri);
  } catch {
    // Mot so trinh duyet khong ho tro setSelectionRange tren mot vai kieu input
  }
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      kieuNhap,
      inputMode,
      pattern,
      autoCapitalize,
      autoCorrect,
      spellCheck,
      maxLength,
      min,
      max,
      step,
      onKeyDown,
      onBeforeInput,
      onPaste,
      onChange,
      onBlur,
      onCompositionStart,
      onCompositionEnd,
      ...props
    },
    ref,
  ) => {
    const dangGoImeRef = React.useRef(false);

    const kieuThucTe = suyDienKieuNhapTuThuocTinh({ kieuNhap, type, inputMode, min, step });
    const macDinh = layThuocTinhMacDinhTheoKieuNhap(kieuThucTe, type);
    const typeThucTe = macDinh.type ?? type;
    const coRangBuoc = kieuThucTe !== 'tu-do';
    const locNgayTrongIme = laKieuNhapChiSo(kieuThucTe);

    const xuLyKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || !coRangBuoc) return;
      if (typeof e.key !== 'string') return;
      if (e.key === 'Dead') {
        e.preventDefault();
        return;
      }
      if (dangGoImeRef.current || e.nativeEvent.isComposing || e.key === 'Process') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      const el = e.currentTarget;
      const hoTro = hoTroConTroVungChon(el);
      const choPhep = coTheNhapKyTu({
        key: e.key,
        kieu: kieuThucTe,
        giaTriHienTai: el.value,
        selStart: hoTro ? el.selectionStart : null,
        selEnd: hoTro ? el.selectionEnd : null,
        maxLength,
      });

      if (!choPhep) {
        e.preventDefault();
      }
    };

    const xuLyBeforeInput: React.InputEventHandler<HTMLInputElement> = (e) => {
      onBeforeInput?.(e);
      if (e.defaultPrevented || !coRangBuoc) return;
      if (dangGoImeRef.current && !locNgayTrongIme) return;

      const native = e.nativeEvent as InputEvent;
      const inputType = native.inputType ?? '';
      const rawData = typeof e.data === 'string' ? e.data : native.data;
      if (
        (inputType && inputType !== 'insertText' && inputType !== 'insertReplacementText') ||
        typeof rawData !== 'string' ||
        rawData.length === 0
      ) {
        return;
      }

      const el = e.currentTarget;
      const hoTro = hoTroConTroVungChon(el);
      const selStart = hoTro ? el.selectionStart : null;
      const selEnd = hoTro ? el.selectionEnd : null;

      if (selStart !== null && selEnd !== null) {
        const truoc = el.value.slice(0, selStart);
        const sau = el.value.slice(selEnd);
        const khongCo = locGiaTriNhap(`${truoc}${sau}`, kieuThucTe);
        const coNhap = locGiaTriNhap(`${truoc}${rawData}${sau}`, kieuThucTe);
        if (
          coNhap === khongCo ||
          (maxLength !== undefined && maxLength > 0 && coNhap.length > maxLength)
        ) {
          e.preventDefault();
        }
      } else if (locGiaTriNhap(rawData, kieuThucTe).length === 0) {
        e.preventDefault();
      }
    };

    const xuLyPaste: React.ClipboardEventHandler<HTMLInputElement> = (e) => {
      onPaste?.(e);
      if (e.defaultPrevented || !coRangBuoc) return;

      const el = e.currentTarget;
      if (!hoTroConTroVungChon(el)) return;

      const selStart = el.selectionStart;
      const selEnd = el.selectionEnd;
      if (selStart === null || selEnd === null) return;

      const noiDungDan = e.clipboardData.getData('text');
      const truoc = el.value.slice(0, selStart);
      const sau = el.value.slice(selEnd);
      const khongCoDan = locGiaTriNhap(`${truoc}${sau}`, kieuThucTe);
      const thoKetHop = `${truoc}${noiDungDan}${sau}`;
      let daLoc = locGiaTriNhap(thoKetHop, kieuThucTe);

      e.preventDefault();

      // Neu chuoi dan khong chua ky tu hop le nao thi giu nguyen gia tri dang co
      if (noiDungDan.length > 0 && daLoc === khongCoDan) return;

      if (maxLength !== undefined && maxLength > 0 && daLoc.length > maxLength) {
        daLoc = daLoc.slice(0, maxLength);
      }

      if (daLoc === el.value) return;

      const viTriConTro = tinhViTriConTroSauKhiLoc(
        thoKetHop,
        truoc.length + noiDungDan.length,
        kieuThucTe,
        daLoc,
      );

      ganGiaTriVaPhatSuKienInput(el, daLoc);
      datConTroAnToan(el, viTriConTro);
      requestAnimationFrame(() => {
        if (document.activeElement === el) {
          datConTroAnToan(el, viTriConTro);
        }
      });
    };

    const xuLyChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      if (coRangBuoc && (!dangGoImeRef.current || locNgayTrongIme)) {
        const el = e.currentTarget;
        const giaTriTho = el.value;
        const conTroTho = hoTroConTroVungChon(el) ? el.selectionStart : null;
        let daLoc = locGiaTriNhap(giaTriTho, kieuThucTe);

        if (maxLength !== undefined && maxLength > 0 && daLoc.length > maxLength) {
          daLoc = daLoc.slice(0, maxLength);
        }

        if (daLoc !== giaTriTho) {
          const viTriConTro = tinhViTriConTroSauKhiLoc(giaTriTho, conTroTho, kieuThucTe, daLoc);
          el.value = daLoc;
          if (e.target && e.target !== el) {
            e.target.value = daLoc;
          }
          datConTroAnToan(el, viTriConTro);
          requestAnimationFrame(() => {
            if (document.activeElement === el) {
              datConTroAnToan(el, viTriConTro);
            }
          });
        }
      }

      onChange?.(e);
    };

    const xuLyBlur: React.FocusEventHandler<HTMLInputElement> = (e) => {
      dangGoImeRef.current = false;
      if (coRangBuoc) {
        const el = e.currentTarget;
        const giaTriTho = el.value;
        let daLoc = locGiaTriNhap(giaTriTho, kieuThucTe);

        if (maxLength !== undefined && maxLength > 0 && daLoc.length > maxLength) {
          daLoc = daLoc.slice(0, maxLength);
        }

        if (daLoc !== giaTriTho) {
          ganGiaTriVaPhatSuKienInput(el, daLoc);
        }
      }
      onBlur?.(e);
    };

    const xuLyCompositionStart: React.CompositionEventHandler<HTMLInputElement> = (e) => {
      dangGoImeRef.current = true;
      onCompositionStart?.(e);
    };

    const xuLyCompositionEnd: React.CompositionEventHandler<HTMLInputElement> = (e) => {
      dangGoImeRef.current = false;
      onCompositionEnd?.(e);
      if (!coRangBuoc) return;

      const el = e.currentTarget;
      const giaTriTho = el.value;
      const conTroTho = hoTroConTroVungChon(el) ? el.selectionStart : null;
      let daLoc = locGiaTriNhap(giaTriTho, kieuThucTe);

      if (maxLength !== undefined && maxLength > 0 && daLoc.length > maxLength) {
        daLoc = daLoc.slice(0, maxLength);
      }

      if (daLoc !== giaTriTho) {
        const viTriConTro = tinhViTriConTroSauKhiLoc(giaTriTho, conTroTho, kieuThucTe, daLoc);
        ganGiaTriVaPhatSuKienInput(el, daLoc);
        datConTroAnToan(el, viTriConTro);
        requestAnimationFrame(() => {
          if (document.activeElement === el) {
            datConTroAnToan(el, viTriConTro);
          }
        });
      }
    };

    return (
      <input
        ref={ref}
        type={typeThucTe}
        inputMode={inputMode ?? macDinh.inputMode}
        pattern={pattern ?? macDinh.pattern}
        autoCapitalize={autoCapitalize ?? macDinh.autoCapitalize}
        autoCorrect={autoCorrect ?? macDinh.autoCorrect}
        spellCheck={spellCheck ?? macDinh.spellCheck}
        maxLength={maxLength}
        min={macDinh.boMinMaxStep ? undefined : min}
        max={macDinh.boMinMaxStep ? undefined : max}
        step={macDinh.boMinMaxStep ? undefined : step}
        onKeyDown={xuLyKeyDown}
        onBeforeInput={xuLyBeforeInput}
        onPaste={xuLyPaste}
        onChange={xuLyChange}
        onBlur={xuLyBlur}
        onCompositionStart={xuLyCompositionStart}
        onCompositionEnd={xuLyCompositionEnd}
        className={cn(
          'flex h-[var(--control-h-field)] min-h-[var(--control-h-field)] w-full overflow-hidden rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-4 py-0 text-[length:var(--text-field)] leading-normal text-ellipsis text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 read-only:cursor-default read-only:border-[1.5px] read-only:border-dashed read-only:border-[var(--border-control-disabled)] read-only:bg-[var(--bg-control-disabled)] read-only:shadow-none read-only:hover:bg-[var(--bg-control-disabled)] read-only:opacity-80 aria-[invalid=true]:shadow-[var(--shadow-input-error)] aria-[invalid=true]:focus-visible:shadow-[var(--shadow-input-error-focus)]',
          macDinh.classNameThem,
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';
