'use client';

import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import * as React from 'react';
import { Button } from './button';

export function ConfirmDestructiveDialog({
  open,
  onOpenChange,
  tieuDe,
  moTa,
  nhanXacNhan,
  bienThe = 'destructive',
  dangXuLy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tieuDe: string;
  moTa: string;
  nhanXacNhan: string;
  bienThe?: 'destructive' | 'primary';
  dangXuLy?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangXuLy) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="mac-dialog-overlay fixed inset-0 z-[90] bg-black/18 backdrop-blur-[5px] dark:bg-black/42" />
        <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5">
          <AlertDialogPrimitive.Content className="mac-glass-surface mac-dialog-content mac-scroll-clean pointer-events-auto relative w-full max-w-[380px] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-sheet)] p-5 sm:p-5 outline-none">
            <AlertDialogPrimitive.Title className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {tieuDe}
            </AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] [overflow-wrap:anywhere]">
              {moTa}
            </AlertDialogPrimitive.Description>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <AlertDialogPrimitive.Cancel asChild>
                <Button
                  type="button"
                  variant="outline"
                  autoFocus
                  disabled={dangXuLy}
                  className="min-h-[42px] w-full font-semibold"
                >
                  Hủy
                </Button>
              </AlertDialogPrimitive.Cancel>
              <Button
                type="button"
                variant={bienThe}
                dangTai={dangXuLy}
                className="min-h-[42px] w-full font-semibold"
                onClick={() => {
                  if (dangXuLy) return;
                  onConfirm();
                }}
              >
                {nhanXacNhan}
              </Button>
            </div>
          </AlertDialogPrimitive.Content>
        </div>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
