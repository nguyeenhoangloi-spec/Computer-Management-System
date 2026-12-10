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
  const khongDem = Boolean(className && /\bp-0\b/.test(className));
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'mac-dialog-overlay-el fixed inset-0 z-50 bg-black/14 backdrop-blur-[4px] dark:bg-black/38',
          !khongHieuUng && 'mac-dialog-overlay',
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          'mac-dialog-shell mac-glass-surface mac-scroll-clean pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-[calc(100vw-2.5rem)] max-w-[600px] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] md:max-h-[min(84dvh,720px)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-sheet)] text-[var(--text-primary)] focus:outline-none',
          !khongDem && 'p-5 sm:p-6',
          !khongHieuUng && 'mac-dialog-content',
          className,
        )}
        {...props}
      >
        {children}
        {!anNutDong ? (
          <DialogPrimitive.Close
            aria-label="Đóng hộp thoại"
            className="khong-in mac-btn-glass-press absolute right-4 top-3.5 sm:right-5 sm:top-4 z-30 inline-flex h-9 w-9 sm:h-[34px] sm:w-[34px] items-center justify-center rounded-full bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-control-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] after:absolute after:-inset-1.5 after:content-[''] md:after:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-3.5 flex flex-col gap-0.5 pr-8', className)} {...props} />;
}

/**
 * Màn mờ chuyển sắc 3 tầng chuẩn Apple iOS/macOS 27 Scroll Edge Effect cho hộp thoại có vùng cuộn.
 * Đặt bằng position: absolute bên ngoài khung cuộn để nội dung tan mềm mại không bị cắt ngang và 0 rung.
 */
export function DialogScrollEdge({
  viTri,
  className,
}: {
  viTri: 'top' | 'bottom';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'khong-in',
        viTri === 'top' ? 'mac-sheet-edge-top' : 'mac-sheet-edge-bottom',
        className,
      )}
    >
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

export const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] [overflow-wrap:anywhere]',
      className,
    )}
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
    className={cn(
      'text-[13px] leading-snug text-[var(--text-secondary)] [overflow-wrap:anywhere]',
      className,
    )}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';
