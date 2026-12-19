'use client';

import Link from 'next/link';
import type { MouseEventHandler } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronsLeft,
  ChevronsRight,
} from '@/components/icons/qltsbv-icons';
import { Kbd } from '@/components/ui/kbd';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { danhDauHuongDieuHuong } from '@/lib/lich-su-dieu-huong';
import { cn } from '@/lib/utils';

export type NavIconDirection = 'lui' | 'tien' | 'len' | 'xuong';
export type NavIconVariant = 'surface' | 'subtle' | 'primary' | 'ghost';
export type NavIconSize = 'sm' | 'md';

export interface NavIconButtonProps {
  huong: NavIconDirection;
  nhan: string;
  phimTat?: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  /** Giữ tương thích hợp đồng cũ; mọi biến thể nay dùng chung một hệ token `.mac-nav-icon` thống nhất toàn hệ thống */
  variant?: NavIconVariant;
  size?: NavIconSize;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

const DIRECTION_SPEC: Record<
  NavIconDirection,
  { Icon: typeof ChevronsLeft; glyphClass: string }
> = {
  lui: { Icon: ChevronsLeft, glyphClass: 'mac-nav-icon-glyph-back' },
  tien: { Icon: ChevronsRight, glyphClass: 'mac-nav-icon-glyph-forward' },
  len: { Icon: ArrowUp, glyphClass: 'mac-nav-icon-glyph-up' },
  xuong: { Icon: ArrowDown, glyphClass: 'mac-nav-icon-glyph-down' },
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
 * Nút điều hướng tròn chuẩn macOS 27 × Telegram (« / » / ↑ / ↓) dùng chung 1 hệ token màu & hover
 * (`--nav-icon-bg`, `--nav-icon-bg-hover`, `--nav-icon-bg-active`) thống nhất trên mọi nền Sáng/Tối.
 */
export function NavIconButton({
  huong,
  nhan,
  phimTat,
  href,
  onClick,
  disabled = false,
  variant = 'subtle',
  size = 'md',
  tooltipSide = 'top',
  className,
}: NavIconButtonProps) {
  const { Icon, glyphClass } = DIRECTION_SPEC[huong];
  const sizeSpec = SIZE_CLASSES[size];

  const sharedClassName = cn(
    'mac-nav-icon group relative inline-flex shrink-0 items-center justify-center rounded-full select-none',
    variant === 'ghost' && 'mac-nav-icon-ghost',
    sizeSpec.button,
    disabled ? 'pointer-events-none opacity-35' : 'cursor-pointer',
    className,
  );

  const iconNode = (
    <Icon
      className={cn('mac-nav-icon-glyph', glyphClass, sizeSpec.icon)}
      strokeWidth={2.1}
      aria-hidden="true"
    />
  );

  const control = href ? (
    <Link
      href={href}
      aria-label={nhan}
      onClick={() => {
        if (huong === 'lui') danhDauHuongDieuHuong('back');
        else if (huong === 'tien') danhDauHuongDieuHuong('forward');
      }}
      className={sharedClassName}
    >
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
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent side={tooltipSide}>
        <span className="truncate">{nhan}</span>
        {phimTat ? <Kbd tone="subtle" pill>{phimTat}</Kbd> : null}
      </TooltipContent>
    </Tooltip>
  );
}
