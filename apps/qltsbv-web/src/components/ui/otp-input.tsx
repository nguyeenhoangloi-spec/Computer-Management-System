'use client';

import * as React from 'react';
import { locGiaTriNhap } from '@/lib/kiem-soat-nhap-lieu';
import { cn } from '@/lib/utils';

export interface OtpInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Số lượng ô chữ số (mặc định 6 cho mã TOTP) */
  soO?: number;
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

function datVungChonAnToan(el: HTMLInputElement, start: number, end: number) {
  try {
    el.setSelectionRange(start, end);
  } catch {
    // Một số trình duyệt giới hạn setSelectionRange khi input chưa focus hoàn toàn
  }
}

function chuanHoaMaOtp(giaTri: unknown, soO: number): string {
  if (typeof giaTri !== 'string' && typeof giaTri !== 'number') return '';
  return locGiaTriNhap(String(giaTri), 'chu-so').slice(0, soO);
}

/**
 * Ô nhập mã OTP tách thành từng ô chữ số (mặc định 6 ô chia nhịp 3–3 giống ứng dụng Authenticator).
 * Dùng 1 phần tử <input> thật trong suốt phủ lên lưới hiển thị để giữ trọn vẹn:
 * - Tương thích react-hook-form (register / reset / focus lỗi)
 * - Tự động điền SMS & Authenticator (autoComplete="one-time-code")
 * - Dán mã có khoảng trắng ("123 456"), chọn toàn bộ (Ctrl+A), phím mũi tên, Backspace, click trực tiếp từng ô
 */
export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(
  (
    {
      soO = 6,
      className,
      value,
      defaultValue,
      disabled,
      readOnly,
      autoComplete = 'one-time-code',
      onChange,
      onBlur,
      onFocus,
      onClick,
      onPointerDown,
      onKeyDown,
      onKeyUp,
      onSelect,
      onPaste,
      onCompositionStart,
      onCompositionEnd,
      'aria-invalid': ariaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const laControlled = value !== undefined;
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const slotRefs = React.useRef<Array<HTMLDivElement | null>>([]);
    const dangGoImeRef = React.useRef(false);
    const oVuaBamRef = React.useRef<number | null>(null);

    const [giaTriNoiBo, setGiaTriNoiBo] = React.useState<string>(() =>
      chuanHoaMaOtp(laControlled ? value : defaultValue, soO),
    );
    const [dangFocus, setDangFocus] = React.useState(false);
    const [vungChon, setVungChon] = React.useState<{ start: number; end: number }>({
      start: 0,
      end: 0,
    });

    const giaTriHienThi = laControlled ? chuanHoaMaOtp(value, soO) : giaTriNoiBo;
    const coLoi = ariaInvalid === true || ariaInvalid === 'true';

    const ganRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const dongBoVungChon = React.useCallback(
      (el: HTMLInputElement | null) => {
        if (!el) return;
        const len = el.value.length;
        const start = el.selectionStart ?? len;
        const end = el.selectionEnd ?? start;
        setVungChon((prev) =>
          prev.start === start && prev.end === end ? prev : { start, end },
        );
      },
      [],
    );

    // Đồng bộ giá trị ban đầu & sự kiện reset của form (HTMLFormElement.reset)
    React.useEffect(() => {
      const el = inputRef.current;
      if (!el) return;

      if (!laControlled) {
        const khoiTao = chuanHoaMaOtp(el.value, soO);
        setGiaTriNoiBo((prev) => (prev === khoiTao ? prev : khoiTao));
      }

      const form = el.form;
      if (!form) return;

      const xuLyFormReset = () => {
        requestAnimationFrame(() => {
          const current = inputRef.current;
          if (!current) return;
          const sauReset = chuanHoaMaOtp(current.value, soO);
          if (!laControlled) setGiaTriNoiBo(sauReset);
          setVungChon({ start: sauReset.length, end: sauReset.length });
        });
      };

      form.addEventListener('reset', xuLyFormReset);
      return () => form.removeEventListener('reset', xuLyFormReset);
    }, [laControlled, soO]);

    const timChiSoOTheoToaDo = (clientX: number): number => {
      let ganNhat = 0;
      let khoangCachNhoNhat = Number.POSITIVE_INFINITY;
      for (let i = 0; i < soO; i += 1) {
        const rect = slotRefs.current[i]?.getBoundingClientRect();
        if (!rect) continue;
        if (clientX >= rect.left && clientX <= rect.right) {
          return i;
        }
        const tam = rect.left + rect.width / 2;
        const khoangCach = Math.abs(clientX - tam);
        if (khoangCach < khoangCachNhoNhat) {
          khoangCachNhoNhat = khoangCach;
          ganNhat = i;
        }
      }
      return ganNhat;
    };

    const xuLyPointerDown: React.PointerEventHandler<HTMLInputElement> = (e) => {
      onPointerDown?.(e);
      if (e.defaultPrevented || disabled || readOnly) return;
      oVuaBamRef.current = timChiSoOTheoToaDo(e.clientX);
    };

    const apDungChonTheoO = (el: HTMLInputElement, chiSoO: number) => {
      const len = el.value.length;
      if (chiSoO < len) {
        datVungChonAnToan(el, chiSoO, chiSoO + 1);
        setVungChon({ start: chiSoO, end: chiSoO + 1 });
      } else {
        datVungChonAnToan(el, len, len);
        setVungChon({ start: len, end: len });
      }
    };

    const xuLyClick: React.MouseEventHandler<HTMLInputElement> = (e) => {
      onClick?.(e);
      if (e.defaultPrevented || disabled || readOnly) return;
      const el = e.currentTarget;
      const chiSoTuPointer = oVuaBamRef.current;
      oVuaBamRef.current = null;
      if (chiSoTuPointer !== null) {
        apDungChonTheoO(el, chiSoTuPointer);
        return;
      }
      if (e.detail > 0 && (e.clientX !== 0 || e.clientY !== 0)) {
        apDungChonTheoO(el, timChiSoOTheoToaDo(e.clientX));
        return;
      }
      const len = el.value.length;
      datVungChonAnToan(el, len, len);
      setVungChon({ start: len, end: len });
    };

    const xuLyDoubleClick: React.MouseEventHandler<HTMLInputElement> = (e) => {
      if (disabled || readOnly) return;
      const el = e.currentTarget;
      const len = el.value.length;
      if (len > 0) {
        datVungChonAnToan(el, 0, len);
        setVungChon({ start: 0, end: len });
      }
    };

    const xuLyFocus: React.FocusEventHandler<HTMLInputElement> = (e) => {
      setDangFocus(true);
      const el = e.currentTarget;
      if (!laControlled) {
        const hienTai = chuanHoaMaOtp(el.value, soO);
        setGiaTriNoiBo((prev) => (prev === hienTai ? prev : hienTai));
      }
      const chiSoO = oVuaBamRef.current;
      requestAnimationFrame(() => {
        if (document.activeElement !== el) return;
        if (chiSoO !== null) {
          oVuaBamRef.current = null;
          apDungChonTheoO(el, chiSoO);
        } else {
          const len = el.value.length;
          datVungChonAnToan(el, len, len);
          setVungChon({ start: len, end: len });
        }
      });
      onFocus?.(e);
    };

    const xuLyBlur: React.FocusEventHandler<HTMLInputElement> = (e) => {
      oVuaBamRef.current = null;
      setDangFocus(false);
      onBlur?.(e);
    };

    const xuLyKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || disabled || readOnly) return;
      if (typeof e.key !== 'string') return;
      if (dangGoImeRef.current || e.nativeEvent.isComposing || e.key === 'Process') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      if (!/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        return;
      }

      // Khi đã đủ số và con trỏ đứng trên 1 ô (không bôi đen), cho phép gõ đè trực tiếp ô đó rồi nhảy tiếp
      const el = e.currentTarget;
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? start;
      if (start === end && el.value.length >= soO) {
        e.preventDefault();
        const viTriGhiDe = Math.min(start, soO - 1);
        const moi = `${el.value.slice(0, viTriGhiDe)}${e.key}${el.value.slice(viTriGhiDe + 1)}`.slice(
          0,
          soO,
        );
        const viTriTiep = Math.min(viTriGhiDe + 1, soO);
        if (moi !== el.value) {
          ganGiaTriVaPhatSuKienInput(el, moi);
        }
        datVungChonAnToan(el, viTriTiep, viTriTiep);
        setVungChon({ start: viTriTiep, end: viTriTiep });
      }
    };

    const xuLyPaste: React.ClipboardEventHandler<HTMLInputElement> = (e) => {
      onPaste?.(e);
      if (e.defaultPrevented || disabled || readOnly) return;

      const el = e.currentTarget;
      const duLieuDan = e.clipboardData.getData('text');
      const chuSoDan = locGiaTriNhap(duLieuDan, 'chu-so');

      e.preventDefault();
      if (!chuSoDan) return;

      let ketQua: string;
      let viTriConTro: number;

      if (chuSoDan.length >= soO) {
        ketQua = chuSoDan.slice(0, soO);
        viTriConTro = ketQua.length;
      } else {
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        const truoc = el.value.slice(0, start);
        const sau = el.value.slice(end);
        ketQua = locGiaTriNhap(`${truoc}${chuSoDan}${sau}`, 'chu-so').slice(0, soO);
        viTriConTro = Math.min(truoc.length + chuSoDan.length, ketQua.length);
      }

      if (ketQua === el.value) {
        datVungChonAnToan(el, viTriConTro, viTriConTro);
        setVungChon({ start: viTriConTro, end: viTriConTro });
        return;
      }

      ganGiaTriVaPhatSuKienInput(el, ketQua);
      datVungChonAnToan(el, viTriConTro, viTriConTro);
      setVungChon({ start: viTriConTro, end: viTriConTro });
      requestAnimationFrame(() => {
        if (document.activeElement === el) {
          datVungChonAnToan(el, viTriConTro, viTriConTro);
        }
      });
    };

    const xuLyChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      const el = e.currentTarget;
      if (!dangGoImeRef.current) {
        const daLoc = chuanHoaMaOtp(el.value, soO);
        if (daLoc !== el.value) {
          el.value = daLoc;
          if (e.target && e.target !== el) {
            e.target.value = daLoc;
          }
          const cuoi = daLoc.length;
          datVungChonAnToan(el, cuoi, cuoi);
        }
        if (!laControlled) {
          setGiaTriNoiBo(daLoc);
        }
        dongBoVungChon(el);
      }
      onChange?.(e);
    };

    const xuLyCompositionStart: React.CompositionEventHandler<HTMLInputElement> = (e) => {
      dangGoImeRef.current = true;
      onCompositionStart?.(e);
    };

    const xuLyCompositionEnd: React.CompositionEventHandler<HTMLInputElement> = (e) => {
      dangGoImeRef.current = false;
      onCompositionEnd?.(e);
      const el = e.currentTarget;
      const daLoc = chuanHoaMaOtp(el.value, soO);
      if (daLoc !== el.value) {
        ganGiaTriVaPhatSuKienInput(el, daLoc);
        datVungChonAnToan(el, daLoc.length, daLoc.length);
      }
      if (!laControlled) setGiaTriNoiBo(daLoc);
      dongBoVungChon(el);
    };

    const xuLyKeyUp: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
      dongBoVungChon(e.currentTarget);
      onKeyUp?.(e);
    };

    const xuLySelect: React.ReactEventHandler<HTMLInputElement> = (e) => {
      dongBoVungChon(e.currentTarget);
      onSelect?.(e);
    };

    const coBoiDen = vungChon.end > vungChon.start;
    const oConTroHienTai = Math.min(vungChon.start, soO - 1);

    const veO = (chiSo: number) => {
      const kyTu = giaTriHienThi[chiSo] ?? '';
      const dangChonO =
        dangFocus &&
        !disabled &&
        (coBoiDen
          ? chiSo >= vungChon.start && chiSo < vungChon.end
          : chiSo === oConTroHienTai);
      const hienConTro = dangFocus && !disabled && !readOnly && !coBoiDen && chiSo === oConTroHienTai && !kyTu;

      return (
        <div
          key={chiSo}
          ref={(node) => {
            slotRefs.current[chiSo] = node;
          }}
          data-active={dangChonO ? 'true' : undefined}
          data-filled={kyTu ? 'true' : undefined}
          className={cn(
            'relative flex h-[var(--control-h-field)] items-center justify-center rounded-[var(--radius-otp)] font-mono text-[length:var(--text-otp)] font-medium tabular-nums text-[var(--text-primary)] select-none transition-[box-shadow,background-color] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none',
            disabled || readOnly
              ? 'border-[1.5px] border-dashed border-[var(--border-control-disabled)] bg-[var(--bg-control-disabled)] shadow-none opacity-75'
              : cn(
                  dangChonO && coBoiDen ? 'bg-[var(--primary-soft)]' : 'bg-[var(--bg-input)]',
                  coLoi
                    ? dangChonO
                      ? 'shadow-[var(--shadow-input-error-focus)]'
                      : 'shadow-[var(--shadow-input-error)]'
                    : dangChonO
                      ? 'shadow-[var(--shadow-input-focus)]'
                      : 'shadow-[var(--shadow-input-rest)]',
                ),
          )}
        >
          {kyTu ? (
            <span key={`${chiSo}-${kyTu}`} className="mac-otp-digit-in leading-none">
              {kyTu}
            </span>
          ) : hienConTro ? (
            <span
              aria-hidden="true"
              className="mac-otp-caret h-5 w-[1.5px] rounded-full bg-[var(--primary)]"
            />
          ) : null}
        </div>
      );
    };

    const danhSachChiSo = Array.from({ length: soO }, (_, i) => i);

    return (
      <div className={cn('relative w-full', className)}>
        <input
          {...props}
          ref={ganRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={soO}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={ariaInvalid}
          onPointerDown={xuLyPointerDown}
          onClick={xuLyClick}
          onDoubleClick={xuLyDoubleClick}
          onFocus={xuLyFocus}
          onBlur={xuLyBlur}
          onKeyDown={xuLyKeyDown}
          onKeyUp={xuLyKeyUp}
          onSelect={xuLySelect}
          onPaste={xuLyPaste}
          onChange={xuLyChange}
          onCompositionStart={xuLyCompositionStart}
          onCompositionEnd={xuLyCompositionEnd}
          className={cn(
            'absolute inset-0 z-10 h-full w-full rounded-[var(--radius-otp)] border-0 bg-transparent text-transparent caret-transparent opacity-0 outline-none select-none',
            disabled ? 'cursor-not-allowed' : readOnly ? 'cursor-default' : 'cursor-text',
          )}
        />

        {soO === 6 ? (
          <div aria-hidden="true" className="pointer-events-none flex w-full items-center gap-2.5">
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {danhSachChiSo.slice(0, 3).map(veO)}
            </div>
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {danhSachChiSo.slice(3, 6).map(veO)}
            </div>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none grid w-full gap-1.5"
            style={{ gridTemplateColumns: `repeat(${soO}, minmax(0, 1fr))` }}
          >
            {danhSachChiSo.map(veO)}
          </div>
        )}
      </div>
    );
  },
);
OtpInput.displayName = 'OtpInput';
