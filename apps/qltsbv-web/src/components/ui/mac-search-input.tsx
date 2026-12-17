'use client';

import * as React from 'react';
import { Search, X } from '@/components/icons/qltsbv-icons';
import { xuLyEscOTimKiem } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';

export interface MacSearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type' | 'children'> {
  value: string;
  onValueChange: (nextValue: string) => void;
  onClear?: () => void;
  /** Bật phím tắt `/` tập trung nhanh vào ô tìm kiếm của trang hiện tại (mặc định: true) */
  phimTatTimKiem?: boolean;
  /** Nhãn cho nút xóa nhanh (mặc định: "Xóa từ khóa tìm kiếm") */
  clearAriaLabel?: string;
  /** Class tùy chỉnh cho thẻ bọc ngoài (mặc định đồng bộ 300px chuẩn Figma trên desktop, full-width trên mobile) */
  className?: string;
  /** Class tùy chỉnh riêng cho phần tử input */
  inputClassName?: string;
  /** Nội dung gắn neo theo ô tìm kiếm (ví dụ: danh sách gợi ý định vị 3D) */
  children?: React.ReactNode;
}

export const MacSearchInput = React.forwardRef<HTMLInputElement, MacSearchInputProps>(
  (
    {
      value,
      onValueChange,
      onClear,
      phimTatTimKiem = true,
      clearAriaLabel = 'Xóa từ khóa tìm kiếm',
      className,
      inputClassName,
      children,
      onKeyDown,
      onFocus,
      onBlur,
      id,
      placeholder = 'Tìm kiếm...',
      'aria-label': ariaLabel,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const internalRef = React.useRef<HTMLInputElement | null>(null);
    const [dangFocus, setDangFocus] = React.useState(false);
    const dangHoatDong = dangFocus || Boolean(value);

    const ganRef = (el: HTMLInputElement | null) => {
      internalRef.current = el;
      if (typeof ref === 'function') {
        ref(el);
      } else if (ref) {
        ref.current = el;
      }
    };

    const xuLyXoa = () => {
      if (onClear) {
        onClear();
      } else {
        onValueChange('');
      }
      internalRef.current?.focus();
    };

    const xuLyKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      xuLyEscOTimKiem(e, value, () => {
        if (onClear) onClear();
        else onValueChange('');
      });
    };

    return (
      <div className={cn('relative w-full min-w-0 sm:w-[300px] sm:shrink-0', className)}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center"
        >
          <Search
            filled={dangHoatDong}
            className="h-[17px] w-[17px] text-[var(--text-primary)] transition-colors duration-150"
            aria-hidden="true"
          />
        </span>
        <input
          id={id ?? autoId}
          ref={ganRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          data-phim-tat-tim-kiem={phimTatTimKiem ? 'true' : undefined}
          aria-label={ariaLabel ?? placeholder}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={xuLyKeyDown}
          onFocus={(e) => {
            setDangFocus(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setDangFocus(false);
            onBlur?.(e);
          }}
          className={cn(
            'flex h-[44px] min-h-[44px] w-full rounded-[var(--radius-control)] border-[1.5px] border-transparent bg-[var(--bg-control)] py-2 pl-10 text-[15px] leading-[22px] text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-primary)] placeholder:opacity-65 transition-[box-shadow,background-color,border-color] duration-[var(--duration-normal)] ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus-field)] disabled:cursor-not-allowed disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 read-only:cursor-default read-only:border-dashed read-only:border-[var(--border-control-disabled)] read-only:bg-[var(--bg-control-disabled)] read-only:hover:bg-[var(--bg-control-disabled)] read-only:opacity-80',
            value ? 'pr-10' : 'pr-4',
            inputClassName,
          )}
          {...props}
        />
        {value ? (
          <button
            type="button"
            aria-label={clearAriaLabel}
            onClick={xuLyXoa}
            className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-transparent text-[var(--text-primary)] transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--close-btn-hover)] active:scale-[0.94] after:absolute after:-inset-2 after:content-[''] md:after:hidden cursor-pointer focus-visible:bg-[var(--close-btn-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        {children}
      </div>
    );
  },
);
MacSearchInput.displayName = 'MacSearchInput';
