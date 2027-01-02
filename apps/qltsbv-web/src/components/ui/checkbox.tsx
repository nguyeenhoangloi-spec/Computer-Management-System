'use client';

import type * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as React from 'react';
import { Check } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

type CheckedState = CheckboxPrimitive.CheckedState;

/**
 * Checkbox nhẹ không gắn Radix BubbleInput + ResizeObserver (useSize) cho mỗi phần tử trong <form>,
 * triệt tiêu hoàn toàn forced synchronous layout khi mở hộp thoại có 40–100+ mục chọn.
 * Giữ nguyên 100% API, thuộc tính ARIA, data-state và điều hướng bàn phím Space/Enter.
 */
export const Checkbox = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(
  (
    {
      className,
      checked,
      defaultChecked = false,
      onCheckedChange,
      disabled,
      required,
      name,
      value = 'on',
      onClick,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState<CheckedState>(defaultChecked);
    const isControlled = checked !== undefined;
    const currentChecked: CheckedState = isControlled ? checked : uncontrolledChecked;
    const dataState =
      currentChecked === 'indeterminate'
        ? 'indeterminate'
        : currentChecked
          ? 'checked'
          : 'unchecked';

    const toggle = () => {
      if (disabled) return;
      const next: CheckedState = currentChecked === 'indeterminate' ? true : !currentChecked;
      if (!isControlled) {
        setUncontrolledChecked(next);
      }
      onCheckedChange?.(next);
    };

    return (
      <span className="relative inline-flex shrink-0 items-center justify-center [contain:layout]">
        <button
          ref={ref}
          type="button"
          role="checkbox"
          aria-checked={currentChecked === 'indeterminate' ? 'mixed' : Boolean(currentChecked)}
          aria-required={required || undefined}
          data-state={dataState}
          data-disabled={disabled ? '' : undefined}
          disabled={disabled}
          value={value}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented) {
              toggle();
            }
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (!e.defaultPrevented && e.key === 'Enter') {
              // Khớp chuẩn WAI-ARIA & Radix Checkbox: phím Enter không kích submit form hoặc tự bật ô chọn
              e.preventDefault();
            }
          }}
          className={cn(
            "peer relative h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)] border border-[var(--border-input)] bg-[var(--bg-input)] bg-clip-padding transition-[background-color,border-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-[state=unchecked]:[@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-checkbox-hover)] data-[state=unchecked]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] after:absolute after:-inset-3.5 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-transparent data-[state=checked]:bg-[var(--primary-solid)] data-[state=checked]:text-[var(--text-on-primary)] data-[state=checked]:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--primary-solid-hover)] cursor-pointer",
            className,
          )}
          {...props}
        >
          {currentChecked ? (
            <span
              data-state={dataState}
              className="flex items-center justify-center text-current"
            >
              <Check className="h-[var(--icon-xs)] w-[var(--icon-xs)]" strokeWidth={2.4} />
            </span>
          ) : null}
        </button>
        {name ? (
          <input
            type="checkbox"
            aria-hidden="true"
            tabIndex={-1}
            name={name}
            value={value}
            checked={currentChecked === true}
            disabled={disabled}
            required={required}
            onChange={() => undefined}
            className="pointer-events-none absolute inset-0 m-0 opacity-0"
          />
        ) : null}
      </span>
    );
  },
);
Checkbox.displayName = 'Checkbox';
