'use client';

import * as Tooltip from '@radix-ui/react-tooltip';
import Link from 'next/link';
import type { MouseEventHandler, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type TableActionTone = 'primary' | 'neutral' | 'danger' | 'muted';

const TONE_CLASSES: Record<TableActionTone, string> = {
  // Keep table row action icons monochrome neutral (no colored icons or hover color shift)
  primary:
    'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] data-[state=open]:bg-[var(--bg-subtle)]',
  neutral:
    'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] data-[state=open]:bg-[var(--bg-subtle)]',
  danger:
    'text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)] data-[state=open]:bg-[var(--error-soft)] data-[state=open]:text-[var(--error)]',
  muted:
    'text-[var(--text-muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]',
};

export function tableActionIconClass(
  tone: TableActionTone = 'neutral',
  disabled = false,
  className?: string,
): string {
  return cn(
    'mac-btn-glass-press inline-flex h-11 w-11 md:h-8 md:w-8 shrink-0 items-center justify-center rounded-full transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
    TONE_CLASSES[tone],
    disabled ? 'pointer-events-none opacity-40' : 'cursor-pointer',
    className,
  );
}

export interface TableActionIconButtonProps {
  /** Accessible aria-label (falls back to tooltip text if omitted) */
  nhan?: string;
  /** Short tooltip text shown on hover/focus */
  tooltip: string;
  icon: ReactNode;
  tone?: TableActionTone;
  href?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

/**
 * Circular icon-only action control for DataTable rows with instant macOS-style Radix tooltip.
 */
export function TableActionIconButton({
  nhan,
  tooltip,
  icon,
  tone = 'neutral',
  href,
  onClick,
  disabled = false,
  tooltipSide = 'top',
  className,
}: TableActionIconButtonProps) {
  const ariaLabel = nhan ?? tooltip;
  const sharedClassName = tableActionIconClass(tone, disabled, className);

  const control = href ? (
    <Link href={href} aria-label={ariaLabel} className={sharedClassName}>
      {icon}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={sharedClassName}
    >
      {icon}
    </button>
  );

  if (disabled) {
    return control;
  }

  return (
    <Tooltip.Root disableHoverableContent>
      <Tooltip.Trigger asChild>{control}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side={tooltipSide}
          sideOffset={6}
          collisionPadding={12}
          className="mac-tooltip-content pointer-events-none z-[90] inline-flex max-w-[240px] items-center rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-popover)] select-none dark:bg-[var(--apple-gray-5)]"
        >
          <span className="truncate">{tooltip}</span>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/**
 * Tooltip shell for custom triggers (e.g. composing Radix DropdownMenuTrigger + Tooltip.Trigger).
 */
export function TableActionTooltip({
  tooltip,
  tooltipSide = 'top',
  children,
}: {
  tooltip: string;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
}) {
  return (
    <Tooltip.Root disableHoverableContent>
      {children}
      <Tooltip.Portal>
        <Tooltip.Content
          side={tooltipSide}
          sideOffset={6}
          collisionPadding={12}
          className="mac-tooltip-content pointer-events-none z-[90] inline-flex max-w-[240px] items-center rounded-full bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-popover)] select-none dark:bg-[var(--apple-gray-5)]"
        >
          <span className="truncate">{tooltip}</span>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
