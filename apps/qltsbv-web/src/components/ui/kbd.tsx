import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type KbdTone = 'control' | 'subtle' | 'surface' | 'primary';

const KBD_TONE_CLASSES: Record<KbdTone, string> = {
  control: 'bg-[var(--bg-control)] text-[var(--text-primary)]',
  subtle: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  surface: 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]',
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)] font-medium',
};

/**
 * Nhãn phím tắt dùng chung chuẩn macOS (cỡ chữ >= 12px, tabular-nums, không đường kẻ).
 */
export function Kbd({
  children,
  tone = 'control',
  pill = false,
  className,
}: {
  children: ReactNode;
  tone?: KbdTone;
  pill?: boolean;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        'inline-flex shrink-0 items-center justify-center px-1.5 py-0.5 font-mono text-[length:var(--text-kbd)] font-medium leading-none select-none',
        pill ? 'rounded-[var(--radius-pill)] font-medium' : 'min-w-[var(--kbd-min-w)] rounded-[var(--kbd-radius)]',
        KBD_TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </kbd>
  );
}
