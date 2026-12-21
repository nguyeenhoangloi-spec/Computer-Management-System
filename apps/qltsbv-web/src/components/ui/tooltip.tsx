'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as React from 'react';
import { cn } from '@/lib/utils';

export const TooltipProvider = TooltipPrimitive.Provider;

export function Tooltip({
  disableHoverableContent = true,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipPrimitive.Root
      disableHoverableContent={disableHoverableContent}
      {...props}
    />
  );
}

export const TooltipTrigger = TooltipPrimitive.Trigger;

const SIZE_CLASSES = {
  sm: 'max-w-[var(--tooltip-max-w-sm)] px-2.5 py-1',
  md: 'max-w-[var(--tooltip-max-w-md)] gap-1.5 px-3 py-1.5',
} as const;

export interface TooltipContentProps
  extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> {
  size?: keyof typeof SIZE_CLASSES;
}

/**
 * Tooltip nổi chuẩn macOS 27:
 * đồng bộ nền (--bg-tooltip), bóng đổ (--shadow-tooltip) và nhịp bung/thu gọn (--duration-tooltip).
 */
export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(
  (
    {
      className,
      sideOffset = 8,
      collisionPadding = 12,
      size = 'md',
      ...props
    },
    ref,
  ) => (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          'mac-tooltip-content pointer-events-none z-[var(--z-overlay-top)] inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--bg-tooltip)] text-[length:var(--text-caption)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-tooltip)] select-none',
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  ),
);
TooltipContent.displayName = 'TooltipContent';
