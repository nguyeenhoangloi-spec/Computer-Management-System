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
  /** Class tùy chỉnh cho thẻ bọc ngoài (mặc định đồng bộ 280px trên desktop, full-width trên mobile) */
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
      id,
      placeholder = 'Tìm kiếm...',
      'aria-label': ariaLabel,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const internalRef = React.useRef<HTMLInputElement | null>(null);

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
      <div className={cn('relative w-full min-w-0 sm:w-[280px] sm:shrink-0', className)}>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          aria-hidden="true"
        />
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
          className={cn(
            'flex min-h-[44px] md:h-[34px] md:min-h-[34px] w-full rounded-full bg-[var(--bg-control)] pl-9 text-sm md:text-[13px] text-[var(--text-primary)] shadow-[var(--shadow-control)] placeholder:text-[var(--text-placeholder)] transition-[box-shadow,background-color] duration-200 ease-[var(--ease-apple)] hover:bg-[var(--bg-control-hover)] focus-visible:bg-[var(--bg-control-focus)] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring-focus),0_0_0_3px_var(--primary-soft)] disabled:cursor-not-allowed disabled:opacity-50',
            value ? 'pr-8' : 'pr-3.5',
            inputClassName,
          )}
          {...props}
        />
        {value ? (
          <button
            type="button"
            aria-label={clearAriaLabel}
            onClick={xuLyXoa}
            className="absolute right-2 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] active:scale-[0.92] after:absolute after:-inset-2.5 after:content-[''] md:after:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {children}
      </div>
    );
  },
);
MacSearchInput.displayName = 'MacSearchInput';
