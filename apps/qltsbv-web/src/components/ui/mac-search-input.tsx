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
  /** Class tùy chỉnh cho thẻ bọc ngoài (mặc định đồng bộ 350px qua `--control-w-search` trên desktop, full-width trên mobile) */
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
      <div className={cn('relative w-full min-w-0 sm:w-[var(--control-w-search)] sm:max-w-full sm:shrink-0', className)}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center"
        >
          <Search
            filled={dangHoatDong}
            className="h-[var(--icon-lg)] w-[var(--icon-lg)] md:h-[var(--icon-md)] md:w-[var(--icon-md)] text-[var(--text-primary)] transition-colors duration-[var(--duration-fast)]"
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
            'flex h-[var(--control-h-touch)] min-h-[var(--control-h-touch)] md:h-[var(--control-h-toolbar)] md:min-h-[var(--control-h-toolbar)] w-full overflow-hidden rounded-[var(--radius-pill)] border-0 bg-[var(--bg-input)] py-2 pl-10 text-[length:var(--text-field)] leading-[22px] text-ellipsis text-[var(--text-primary)] shadow-[var(--shadow-input-rest)] placeholder:text-ellipsis placeholder:text-[var(--text-primary)] placeholder:opacity-65 transition-[box-shadow] duration-[var(--duration-focus)] ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:bg-[var(--bg-input)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-input-focus)] disabled:cursor-not-allowed disabled:border-[1.5px] disabled:border-dashed disabled:border-[var(--border-control-disabled)] disabled:bg-[var(--bg-control-disabled)] disabled:shadow-none disabled:hover:bg-[var(--bg-control-disabled)] disabled:opacity-70 read-only:cursor-default read-only:border-[1.5px] read-only:border-dashed read-only:border-[var(--border-control-disabled)] read-only:bg-[var(--bg-control-disabled)] read-only:shadow-none read-only:hover:bg-[var(--bg-control-disabled)] read-only:opacity-80',
            value ? 'pr-10' : 'pr-4',
            inputClassName,
          )}
          {...props}
        />
        <button
          type="button"
          aria-label={clearAriaLabel}
          aria-hidden={!value || undefined}
          tabIndex={value ? 0 : -1}
          onClick={xuLyXoa}
          className={cn(
            "absolute right-2 md:right-1.5 top-1/2 inline-flex h-7 w-7 md:h-6 md:w-6 -translate-y-1/2 items-center justify-center rounded-[var(--radius-pill)] bg-transparent text-[var(--text-primary)] transition-[background-color,transform,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:scale-[0.94] after:absolute after:-inset-2 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:bg-[var(--nav-icon-bg-hover)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] motion-reduce:transition-opacity",
            value
              ? 'opacity-100 scale-100 cursor-pointer'
              : 'pointer-events-none opacity-0 scale-90',
          )}
        >
          <X className="h-[var(--icon-md)] w-[var(--icon-md)] md:h-[var(--icon-sm)] md:w-[var(--icon-sm)]" aria-hidden="true" />
        </button>
        {children}
      </div>
    );
  },
);
MacSearchInput.displayName = 'MacSearchInput';
