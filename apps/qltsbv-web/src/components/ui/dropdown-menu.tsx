'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as React from 'react';
import { ChevronRight } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export function DropdownMenu({
  modal = false,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root modal={modal} {...props} />;
}
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;

export const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 8, collisionPadding = 12, children, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        'mac-popover-content mac-glass-popup z-[var(--z-dialog)] min-w-[var(--dropdown-min-w)] overflow-hidden p-2 text-[var(--text-primary)]',
        className,
      )}
      {...props}
    >
      <div className="mac-scroll-clean max-h-[min(24rem,calc(var(--radix-dropdown-menu-content-available-height,24rem)-16px))] space-y-0.5 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </DropdownMenuPrimitive.Content>
  </DropdownMenuPrimitive.Portal>
));
DropdownMenuContent.displayName = 'DropdownMenuContent';

export const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      'group relative flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] cursor-pointer select-none items-center gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-[length:var(--text-body)] font-medium text-[var(--text-primary)] outline-none transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.975] focus:bg-[var(--bg-subtle)] data-[state=open]:bg-[var(--bg-subtle)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:shrink-0',
      className,
    )}
    {...props}
  >
    {children}
    <ChevronRight
      className="ml-auto h-[var(--icon-md)] w-[var(--icon-md)] shrink-0 opacity-65 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-data-[state=open]:translate-x-0.5 motion-reduce:transition-none"
      aria-hidden="true"
    />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName = 'DropdownMenuSubTrigger';

export const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, sideOffset = 8, alignOffset = -8, collisionPadding = 12, children, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.SubContent
      ref={ref}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      collisionPadding={collisionPadding}
      className={cn(
        'mac-popover-content mac-glass-popup z-[var(--z-dropdown-sub)] min-w-[var(--dropdown-sub-min-w)] overflow-hidden p-2 text-[var(--text-primary)]',
        className,
      )}
      {...props}
    >
      <div className="mac-scroll-clean max-h-[min(24rem,calc(var(--radix-dropdown-menu-content-available-height,24rem)-16px))] space-y-0.5 overflow-y-auto overscroll-contain">
        {children}
      </div>
    </DropdownMenuPrimitive.SubContent>
  </DropdownMenuPrimitive.Portal>
));
DropdownMenuSubContent.displayName = 'DropdownMenuSubContent';

export const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex min-h-[var(--control-h-touch)] md:min-h-[var(--control-h-item)] cursor-pointer select-none items-center gap-2.5 rounded-[var(--radius-field)] px-3 py-2 text-[length:var(--text-body)] font-medium text-[var(--text-primary)] outline-none transition-[background-color,transform] duration-[var(--duration-item)] ease-[var(--ease-out)] active:scale-[0.975] focus:bg-[var(--bg-subtle)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:shrink-0',
      className,
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = 'DropdownMenuItem';

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn('hidden', className)}
    />
  );
}
