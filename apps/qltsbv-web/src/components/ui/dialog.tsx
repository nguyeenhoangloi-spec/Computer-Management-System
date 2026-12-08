'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { X } from '@/components/icons/qltsbv-icons';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  khongHieuUng = false,
  anNutDong = false,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  khongHieuUng?: boolean;
  anNutDong?: boolean;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'mac-dialog-overlay-el fixed inset-0 z-50 bg-black/22 backdrop-blur-[12px] dark:bg-black/45',
          !khongHieuUng && 'mac-dialog-overlay',
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          'mac-glass-surface mac-scroll-clean fixed left-1/2 top-1/2 z-50 w-[calc(100%-max(1.5rem,env(safe-area-inset-left)+env(safe-area-inset-right)))] sm:w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] overflow-x-hidden overflow-y-auto overscroll-contain -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-sheet)] p-4 sm:p-6 text-[var(--text-primary)] focus:outline-none',
          !khongHieuUng && 'mac-dialog-content',
          className,
        )}
        {...props}
      >
        {children}
        {!anNutDong ? (
          <DialogPrimitive.Close
            aria-label="Đóng hộp thoại"
            className="khong-in mac-btn-glass-press absolute right-4 top-4 inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle-hover)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4 flex flex-col gap-1 pr-8', className)} {...props} />;
}

export const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-base font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]', className)}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

export const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-[var(--text-secondary)] [overflow-wrap:anywhere]', className)}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';
