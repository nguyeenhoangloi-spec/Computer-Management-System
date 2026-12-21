'use client';

import Link from 'next/link';
import type { MouseEventHandler, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

export type TableActionTone = 'primary' | 'neutral' | 'danger' | 'muted';

const TONE_CLASSES: Record<TableActionTone, string> = {
  // Keep table row action icons monochrome neutral with the unified circular icon hover/active tokens
  primary:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:bg-[var(--nav-icon-bg-active)] data-[state=open]:bg-[var(--nav-icon-bg-hover)]',
  neutral:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:bg-[var(--nav-icon-bg-active)] data-[state=open]:bg-[var(--nav-icon-bg-hover)]',
  danger:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--error-soft)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--error)] data-[state=open]:bg-[var(--error-soft)] data-[state=open]:text-[var(--error)]',
  muted:
    'text-[var(--nav-icon-color)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--nav-icon-bg-hover)] active:bg-[var(--nav-icon-bg-active)]',
};

export function tableActionIconClass(
  tone: TableActionTone = 'neutral',
  disabled = false,
  className?: string,
): string {
  return cn(
    'mac-btn-glass-press inline-flex h-[var(--control-h-touch)] w-[var(--control-h-touch)] md:h-[var(--control-h-action-sm)] md:w-[var(--control-h-action-sm)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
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
  onClick?: MouseEventHandler<HTMLElement>;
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
    <Link href={href} onClick={onClick} aria-label={ariaLabel} className={sharedClassName}>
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
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent side={tooltipSide} sideOffset={6} size="sm">
        <span className="truncate">{tooltip}</span>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Tooltip shell for custom triggers (e.g. composing Radix DropdownMenuTrigger + TooltipTrigger).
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
    <Tooltip>
      {children}
      <TooltipContent side={tooltipSide} sideOffset={6} size="sm">
        <span className="truncate">{tooltip}</span>
      </TooltipContent>
    </Tooltip>
  );
}
