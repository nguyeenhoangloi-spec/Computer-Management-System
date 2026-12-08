'use client';

import * as Tooltip from '@radix-ui/react-tooltip';
import Link from 'next/link';
import type { MouseEventHandler } from 'react';
import { ChevronsLeft, ChevronsRight } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export type NavIconDirection = 'lui' | 'tien';
export type NavIconVariant = 'surface' | 'subtle' | 'primary';
export type NavIconSize = 'sm' | 'md';

export interface NavIconButtonProps {
  huong: NavIconDirection;
  nhan: string;
  phimTat?: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  variant?: NavIconVariant;
  size?: NavIconSize;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

const VARIANT_CLASSES: Record<NavIconVariant, string> = {
  surface:
    'mac-nav-icon-surface bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-subtle)]',
  subtle:
    'mac-nav-icon-subtle bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:bg-[var(--bg-canvas)]',
  // Keep 'primary' in the union for contract compatibility while rendering the neutral navigation style
  primary:
    'mac-nav-icon-subtle bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:bg-[var(--bg-canvas)]',
};

const SIZE_CLASSES: Record<NavIconSize, { button: string; icon: string }> = {
  sm: {
    button: 'h-11 w-11 md:h-9 md:w-9',
    icon: 'h-4 w-4',
  },
  md: {
    button: 'h-11 w-11 md:h-10 md:w-10',
    icon: 'h-[18px] w-[18px]',
  },
};

/**
 * Borderless circular double-chevron (« / ») navigation control with instant tooltip
 * and optional keyboard shortcut hint.
 */
export function NavIconButton({
  huong,
  nhan,
  phimTat,
  href,
  onClick,
  disabled = false,
  variant = 'surface',
  size = 'md',
  tooltipSide = 'top',
  className,
}: NavIconButtonProps) {
  const Icon = huong === 'lui' ? ChevronsLeft : ChevronsRight;
  const sizeSpec = SIZE_CLASSES[size];

  const sharedClassName = cn(
    'mac-nav-icon group relative inline-flex shrink-0 items-center justify-center rounded-full select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
    VARIANT_CLASSES[variant],
    sizeSpec.button,
    disabled ? 'pointer-events-none opacity-35' : 'cursor-pointer',
    className,
  );

  const iconNode = (
    <Icon
      className={cn(
        'mac-nav-icon-glyph',
        huong === 'lui' ? 'mac-nav-icon-glyph-back' : 'mac-nav-icon-glyph-forward',
        sizeSpec.icon,
      )}
      strokeWidth={2.1}
      aria-hidden="true"
    />
  );

  const control = href ? (
    <Link href={href} aria-label={nhan} className={sharedClassName}>
      {iconNode}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={nhan}
      className={sharedClassName}
    >
      {iconNode}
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
          sideOffset={8}
          collisionPadding={12}
          className="mac-tooltip-content pointer-events-none z-[90] inline-flex max-w-[260px] items-center gap-1.5 rounded-full bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-popover)] select-none"
        >
          <span className="truncate">{nhan}</span>
          {phimTat ? (
            <kbd className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-[var(--text-secondary)]">
              {phimTat}
            </kbd>
          ) : null}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
