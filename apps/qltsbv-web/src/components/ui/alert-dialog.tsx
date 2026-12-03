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
        <AlertDialogPrimitive.Overlay className="mac-dialog-overlay fixed inset-0 z-[90] bg-black/22 backdrop-blur-[12px] dark:bg-black/45" />
        <AlertDialogPrimitive.Content className="mac-glass-surface mac-dialog-content fixed left-1/2 top-1/2 z-[90] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-sheet)] p-6 outline-none">
          <AlertDialogPrimitive.Title className="text-base font-semibold text-[var(--text-primary)]">
            {tieuDe}
          </AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description className="mt-2 text-sm text-[var(--text-secondary)]">
            {moTa}
          </AlertDialogPrimitive.Description>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialogPrimitive.Cancel asChild>
              <Button type="button" variant="outline" autoFocus disabled={dangXuLy}>
                Hủy
              </Button>
            </AlertDialogPrimitive.Cancel>
            <Button
              type="button"
              variant={bienThe}
              dangTai={dangXuLy}
              onClick={() => {
                if (dangXuLy) return;
                onConfirm();
              }}
            >
              {nhanXacNhan}
            </Button>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
