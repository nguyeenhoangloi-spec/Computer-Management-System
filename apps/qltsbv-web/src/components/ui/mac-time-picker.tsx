'use client';

import * as React from 'react';
import { ChevronDown, Clock } from '@/components/icons/qltsbv-icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const DANH_SACH_GIO = Array.from({ length: 24 }, (_, idx) => idx);
const DANH_SACH_PHUT = Array.from({ length: 60 }, (_, idx) => idx);

interface GioParts {
  hour: number;
  minute: number;
}

function tachGioHhmm(raw: string | undefined | null): GioParts | null {
  if (!raw || !/^([01]\d|2[0-3]):[0-5]\d$/.test(raw.trim())) return null;
  const [hStr, mStr] = raw.trim().split(':');
  return { hour: Number(hStr), minute: Number(mStr) };
}

function ghepGioHhmm(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  const m = ((minute % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function layGioHienTaiLocal(): GioParts {
  const now = new Date();
  return { hour: now.getHours(), minute: now.getMinutes() };
}

function cuonGiuaKhung(list: HTMLElement | null, item: HTMLElement | null, smooth: boolean) {
  if (!list || !item) return;
  const targetTop = Math.max(0, item.offsetTop - Math.round((list.clientHeight - item.offsetHeight) / 2));
  if (!smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    list.scrollTop = targetTop;
  } else {
    list.scrollTo({ top: targetTop, behavior: 'smooth' });
  }
}

export interface MacTimePickerProps {
  id?: string;
  value: string;
  onChange: (nextHhmm: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  align?: 'start' | 'center' | 'end';
  /** Kiểu hiển thị nút chọn: 'default' (ô nhập đầy đủ) hoặc 'compact' (nút gọn trong hàng cài đặt) */
  bienThe?: 'default' | 'compact';
  ariaLabel?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  className?: string;
  contentClassName?: string;
}

interface TimePickerBodyProps {
  value: string;
  allowClear: boolean;
  onSelectTime: (hhmm: string) => void;
  onClose: () => void;
  onClear: () => void;
  keyDownHandlerRef: React.MutableRefObject<((e: React.KeyboardEvent) => void) | null>;
}

function MacTimePickerBody({
  value,
  allowClear,
  onSelectTime,
  onClose,
  onClear,
  keyDownHandlerRef,
}: TimePickerBodyProps) {
  const parsed = React.useMemo(() => tachGioHhmm(value), [value]);
  const selectedHour = parsed?.hour ?? null;
  const selectedMinute = parsed?.minute ?? null;

  const hourListRef = React.useRef<HTMLDivElement | null>(null);
  const minuteListRef = React.useRef<HTMLDivElement | null>(null);
  const hourBtnRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const minuteBtnRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  // Căn giữa ngay giá trị giờ/phút đang chọn trước khi vẽ (0 giật, 0 cuộn thừa)
  React.useLayoutEffect(() => {
    const anchorH = selectedHour ?? 8;
    const anchorM = selectedMinute ?? 0;
    cuonGiuaKhung(hourListRef.current, hourBtnRefs.current[anchorH] ?? null, false);
    cuonGiuaKhung(minuteListRef.current, minuteBtnRefs.current[anchorM] ?? null, false);
    // Chỉ căn giữa 1 lần lúc mới mở phiên picker (key={sessionKey} reset mỗi lần mở)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chonGio = React.useCallback(
    (nextHour: number, shouldFocus = false) => {
      const m = selectedMinute ?? 0;
      onSelectTime(ghepGioHhmm(nextHour, m));
      const el = hourBtnRefs.current[nextHour] ?? null;
      if (shouldFocus) el?.focus({ preventScroll: true });
      cuonGiuaKhung(hourListRef.current, el, true);
    },
    [onSelectTime, selectedMinute],
  );

  const chonPhut = React.useCallback(
    (nextMinute: number, shouldFocus = false) => {
      const h = selectedHour ?? 8;
      onSelectTime(ghepGioHhmm(h, nextMinute));
      const el = minuteBtnRefs.current[nextMinute] ?? null;
      if (shouldFocus) el?.focus({ preventScroll: true });
      cuonGiuaKhung(minuteListRef.current, el, true);
    },
    [onSelectTime, selectedHour],
  );

  const handleHourKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, hour: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      chonGio((hour + 1) % 24, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      chonGio((hour + 23) % 24, true);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      chonGio(Math.min(23, hour + 4), true);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      chonGio(Math.max(0, hour - 4), true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      chonGio(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      chonGio(23, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const targetM = selectedMinute ?? 0;
      const el = minuteBtnRefs.current[targetM] ?? null;
      el?.focus({ preventScroll: true });
      cuonGiuaKhung(minuteListRef.current, el, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onClose();
    }
  };

  const handleMinuteKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, minute: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      chonPhut((minute + 1) % 60, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      chonPhut((minute + 59) % 60, true);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      chonPhut(Math.min(59, minute + 5), true);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      chonPhut(Math.max(0, minute - 5), true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      chonPhut(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      chonPhut(59, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const targetH = selectedHour ?? 8;
      const el = hourBtnRefs.current[targetH] ?? null;
      el?.focus({ preventScroll: true });
      cuonGiuaKhung(hourListRef.current, el, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onClose();
    }
  };

  // Điều hướng trực tiếp bằng phím mũi tên ngay khi popover vừa mở (trước khi focus vào cột cụ thể)
  React.useEffect(() => {
    keyDownHandlerRef.current = (e: React.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.getAttribute('role') === 'option') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const curH = selectedHour ?? 8;
        const nextH = e.key === 'ArrowDown' ? (curH + 1) % 24 : (curH + 23) % 24;
        chonGio(nextH, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const targetM = selectedMinute ?? 0;
        const el = minuteBtnRefs.current[targetM] ?? null;
        el?.focus({ preventScroll: true });
        cuonGiuaKhung(minuteListRef.current, el, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const targetH = selectedHour ?? 8;
        const el = hourBtnRefs.current[targetH] ?? null;
        el?.focus({ preventScroll: true });
        cuonGiuaKhung(hourListRef.current, el, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    return () => {
      keyDownHandlerRef.current = null;
    };
  }, [chonGio, keyDownHandlerRef, onClose, selectedHour, selectedMinute]);

  const chonHienTai = () => {
    const now = layGioHienTaiLocal();
    onSelectTime(ghepGioHhmm(now.hour, now.minute));
    cuonGiuaKhung(hourListRef.current, hourBtnRefs.current[now.hour] ?? null, true);
    cuonGiuaKhung(minuteListRef.current, minuteBtnRefs.current[now.minute] ?? null, true);
  };

  const tabAnchorHour = selectedHour ?? 8;
  const tabAnchorMinute = selectedMinute ?? 0;

  return (
    <div className="select-none">
      {/* Tiêu đề 2 cột 24 giờ */}
      <div className="grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] items-center gap-x-1.5 pb-1.5">
        <span className="text-center text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
          Giờ
        </span>
        <span aria-hidden="true" />
        <span className="text-center text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] opacity-70">
          Phút
        </span>
      </div>

      {/* 2 cột cuộn độc lập Giờ (00–23) và Phút (00–59) */}
      <div className="grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] gap-x-1.5">
        <div
          ref={hourListRef}
          role="listbox"
          aria-label="Chọn giờ (00 đến 23)"
          className="mac-scroll-clean relative h-[var(--timepicker-list-h-mobile)] md:h-[var(--timepicker-list-h)] space-y-0.5 overflow-y-auto overscroll-contain"
        >
          {DANH_SACH_GIO.map((hour) => {
            const isSelected = selectedHour === hour;
            const label = String(hour).padStart(2, '0');
            return (
              <button
                key={hour}
                ref={(el) => {
                  hourBtnRefs.current[hour] = el;
                }}
                type="button"
                role="option"
                tabIndex={hour === tabAnchorHour ? 0 : -1}
                aria-selected={isSelected}
                aria-label={`${label} giờ`}
                onClick={() => chonGio(hour)}
                onKeyDown={(e) => handleHourKeyDown(e, hour)}
                className={cn(
                  'flex min-h-[var(--control-h-touch)] md:min-h-[32px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[length:var(--text-control)] tabular-nums transition-[background-color,color] duration-[var(--duration-item)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] motion-reduce:transition-none',
                  isSelected
                    ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                    : 'bg-transparent font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div aria-hidden="true" className="my-1 w-px bg-[var(--border)]" />

        <div
          ref={minuteListRef}
          role="listbox"
          aria-label="Chọn phút (00 đến 59)"
          className="mac-scroll-clean relative h-[var(--timepicker-list-h-mobile)] md:h-[var(--timepicker-list-h)] space-y-0.5 overflow-y-auto overscroll-contain"
        >
          {DANH_SACH_PHUT.map((minute) => {
            const isSelected = selectedMinute === minute;
            const label = String(minute).padStart(2, '0');
            return (
              <button
                key={minute}
                ref={(el) => {
                  minuteBtnRefs.current[minute] = el;
                }}
                type="button"
                role="option"
                tabIndex={minute === tabAnchorMinute ? 0 : -1}
                aria-selected={isSelected}
                aria-label={`${label} phút`}
                onClick={() => chonPhut(minute)}
                onKeyDown={(e) => handleMinuteKeyDown(e, minute)}
                className={cn(
                  'flex min-h-[var(--control-h-touch)] md:min-h-[32px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[length:var(--text-control)] tabular-nums transition-[background-color,color] duration-[var(--duration-item)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)] motion-reduce:transition-none',
                  isSelected
                    ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-soft-hover)]'
                    : 'bg-transparent font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Thanh chân gọn đồng bộ với MacDatePicker: Hiện tại / Xóa giờ ở trái, Xong ở phải */}
      <div className="mt-1.5 flex items-center justify-between gap-1.5 border-t border-[var(--border)] pt-1.5 md:mt-2 md:pt-2">
        {allowClear && value ? (
          <button
            type="button"
            data-ripple-tone="error"
            onClick={onClear}
            className="group inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] cursor-pointer items-center rounded-[var(--radius-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <span className="inline-flex h-8 md:h-[30px] items-center rounded-[var(--radius-pill)] px-2.5 text-[length:var(--text-label)] font-medium text-[var(--error)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--error-soft)]">
              Xóa giờ
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={chonHienTai}
            className="group inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] cursor-pointer items-center rounded-[var(--radius-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <span className="inline-flex h-8 md:h-[30px] items-center rounded-[var(--radius-pill)] px-2.5 text-[length:var(--text-label)] font-medium text-[var(--primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--primary-soft)]">
              Hiện tại
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="group inline-flex min-h-[var(--control-h-touch)] md:min-h-[30px] shrink-0 cursor-pointer items-center rounded-[var(--radius-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <span className="inline-flex h-8 md:h-[30px] items-center rounded-[var(--radius-pill)] bg-[var(--primary-soft)] px-3 text-[length:var(--text-label)] font-semibold text-[var(--primary)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[var(--primary-soft-hover)]">
            Xong
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * Bộ chọn giờ 24 giờ (`HH:mm`) chuẩn hệ thống QLHT-IT (đồng bộ 1:1 với MacDatePicker & MacSelect).
 * Thay thế hoàn toàn `<input type="time">` gốc của trình duyệt, hỗ trợ bàn phím, cảm ứng, Sáng & Tối.
 */
export const MacTimePicker = React.forwardRef<HTMLButtonElement, MacTimePickerProps>(
  function MacTimePicker(
    {
      id,
      value,
      onChange,
      onBlur,
      placeholder = 'Chọn giờ',
      allowClear = false,
      disabled = false,
      align = 'start',
      bienThe = 'default',
      ariaLabel,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      className,
      contentClassName,
    },
    ref,
  ) {
    const [open, setOpen] = React.useState(false);
    const [sessionKey, setSessionKey] = React.useState(0);
    const dialogId = React.useId();
    const keyDownHandlerRef = React.useRef<((e: React.KeyboardEvent) => void) | null>(null);

    const parsed = tachGioHhmm(value);
    const hienThi = parsed ? ghepGioHhmm(parsed.hour, parsed.minute) : '';
    const laCompact = bienThe === 'compact';

    const handleOpenChange = (nextOpen: boolean) => {
      if (disabled) return;
      if (nextOpen) {
        setSessionKey((k) => k + 1);
      } else if (open) {
        onBlur?.();
      }
      setOpen(nextOpen);
    };

    const handleClear = () => {
      onChange('');
      setOpen(false);
    };

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            ref={ref}
            id={id}
            type="button"
            role="combobox"
            disabled={disabled}
            data-compact={laCompact ? 'true' : undefined}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={dialogId}
            aria-label={ariaLabel}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            onBlur={() => {
              if (!open) {
                onBlur?.();
              }
            }}
            className={cn(
              laCompact
                ? 'mac-btn-glass-press inline-flex min-h-[44px] md:min-h-[38px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-6)] border-0 bg-[var(--bg-subtle)] px-3.5 py-2 text-left text-[length:var(--text-field)] font-medium leading-snug text-[var(--text-primary)] transition-[background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:opacity-60'
                : 'mac-btn-glass-press inline-flex min-h-[var(--control-h-field)] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border-0 bg-[var(--bg-input)] px-4 py-0 text-left text-[length:var(--text-field)] leading-snug text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:opacity-70 disabled:hover:bg-[var(--bg-control-disabled)] aria-[invalid=true]:shadow-[var(--shadow-input-error)] aria-[invalid=true]:focus-visible:shadow-[var(--shadow-input-error-focus)]',
              open &&
                (ariaInvalid
                  ? 'shadow-[var(--shadow-input-error-focus)]'
                  : 'shadow-[var(--shadow-input-focus)]'),
              className,
            )}
          >
            <span className={cn('truncate font-medium tabular-nums', !hienThi && 'font-normal opacity-75')}>
              {hienThi || placeholder}
            </span>
            {laCompact ? (
              <ChevronDown
                pop={false}
                className={cn(
                  'h-4 w-4 shrink-0 text-[var(--text-primary)] opacity-60 transition-transform duration-[var(--duration-chevron)] ease-[var(--ease-out)]',
                  open && 'rotate-180',
                )}
              />
            ) : (
              <Clock
                pop={false}
                className="h-[var(--icon-lg)] w-[var(--icon-lg)] shrink-0 text-[var(--text-primary)] opacity-65"
              />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          id={dialogId}
          role="dialog"
          aria-label={ariaLabel ?? 'Chọn giờ'}
          align={align}
          sideOffset={6}
          collisionPadding={12}
          sticky="always"
          onKeyDown={(e) => keyDownHandlerRef.current?.(e)}
          onEscapeKeyDown={(e) => {
            e.stopPropagation();
          }}
          className={cn(
            'w-[min(var(--timepicker-w),calc(100vw-24px))] p-2.5',
            contentClassName,
          )}
        >
          <MacTimePickerBody
            key={sessionKey}
            value={value}
            allowClear={allowClear}
            onSelectTime={onChange}
            onClose={() => setOpen(false)}
            onClear={handleClear}
            keyDownHandlerRef={keyDownHandlerRef}
          />
        </PopoverContent>
      </Popover>
    );
  },
);
MacTimePicker.displayName = 'MacTimePicker';
