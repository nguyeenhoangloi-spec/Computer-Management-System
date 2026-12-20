'use client';

import { cn } from '@/lib/utils';
import { Kbd } from './kbd';

export function MacSwitchVisual({
  checked,
  className,
}: {
  checked: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mac-switch-track inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-out)]',
        checked ? 'bg-[var(--primary-solid)]' : 'bg-[var(--apple-gray-3)]',
        className,
      )}
    >
      <span
        className={cn(
          'mac-switch-thumb h-[18px] w-[18px] rounded-full bg-white shadow-[var(--shadow-track-thumb)] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-spring-snappy)] motion-reduce:transition-none',
          checked ? 'translate-x-4' : 'translate-x-0',
        )}
      />
    </span>
  );
}

export function MacSwitch({
  checked,
  onCheckedChange,
  disabled = false,
  ariaLabel,
  className,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "mac-btn-glass-press relative inline-flex shrink-0 items-center rounded-full cursor-pointer disabled:pointer-events-none disabled:opacity-50 after:absolute after:-inset-y-3 after:-inset-x-1 after:content-[''] [@media(hover:hover)_and_(pointer:fine)]:after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
        className,
      )}
    >
      <MacSwitchVisual checked={checked} />
    </button>
  );
}

/**
 * Hàng bật/tắt chuẩn macOS dùng trong Popover / Cài đặt (kèm tùy chọn nhãn phím tắt).
 */
export function MacSwitchRow({
  label,
  checked,
  onToggle,
  shortcut,
  disabled = false,
  className,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
  shortcut?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-ripple="true"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        'mac-btn-glass-press flex min-h-[44px] md:min-h-[38px] w-full items-center justify-between gap-2 rounded-[var(--radius-6)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]',
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{label}</span>
        {shortcut ? <Kbd>{shortcut}</Kbd> : null}
      </span>
      <MacSwitchVisual checked={checked} />
    </button>
  );
}

/**
 * Thanh chỉ báo 3 nấc (0: Tối giản / 1: Cân bằng / 2: Đầy đủ) cho mức hiệu ứng giao diện:
 * 100% dịch chuyển bằng GPU transform, hỗ trợ bấm trực tiếp vào từng nấc trên thanh.
 */
export function MacUiLevelVisual({
  level,
  onSelectLevel,
  className,
}: {
  level: 0 | 1 | 2;
  onSelectLevel?: (next: 0 | 1 | 2) => void;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-level={level}
      data-no-ripple="true"
      onClick={(e) => {
        if (!onSelectLevel) return;
        e.stopPropagation();
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const next = Math.min(2, Math.max(0, Math.round(ratio * 2))) as 0 | 1 | 2;
        onSelectLevel(next);
      }}
      className={cn('mac-ui-level-track', onSelectLevel && 'cursor-pointer', className)}
    >
      <span className="mac-ui-level-rail">
        <span className="mac-ui-level-fill" />
      </span>
      <span className="mac-ui-level-thumb" />
    </span>
  );
}
