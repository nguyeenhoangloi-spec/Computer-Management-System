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
  // Giữ nguyên nội dung hộp thoại trong suốt nhịp thu gọn đóng (tránh giật chiều cao hoặc mất chữ khi parent xóa state về null)
  const [noiDungHienThi, setNoiDungHienThi] = React.useState({
    tieuDe,
    moTa,
    nhanXacNhan,
    bienThe,
  });

  if (
    open &&
    (noiDungHienThi.tieuDe !== tieuDe ||
      noiDungHienThi.moTa !== moTa ||
      noiDungHienThi.nhanXacNhan !== nhanXacNhan ||
      noiDungHienThi.bienThe !== bienThe)
  ) {
    setNoiDungHienThi({ tieuDe, moTa, nhanXacNhan, bienThe });
  }

  return (
    <AlertDialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (dangXuLy) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-panel-mode="center"
          className="mac-dialog-overlay-el mac-overlay-backdrop mac-alert-overlay fixed inset-0 z-[var(--z-overlay-top)]"
        />
        <AlertDialogPrimitive.Content
          data-panel-mode="center"
          className="mac-dialog-shell !z-[var(--z-overlay-top)] mac-glass-surface mac-alert-content mac-scroll-clean pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-[calc(100vw-2.5rem)] max-w-[var(--alert-dialog-max-w)] max-h-[calc(100dvh-max(2rem,env(safe-area-inset-top)+env(safe-area-inset-bottom)))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-window)] p-6 outline-none"
        >
          <AlertDialogPrimitive.Title className="text-[length:var(--text-alert-title)] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)] text-balance [overflow-wrap:anywhere]">
            {noiDungHienThi.tieuDe}
          </AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description className="mt-2.5 whitespace-pre-line text-[length:var(--text-alert-body)] font-normal leading-normal text-[var(--text-primary)] text-pretty [overflow-wrap:anywhere]">
            {noiDungHienThi.moTa}
          </AlertDialogPrimitive.Description>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:grid sm:grid-cols-2 sm:gap-3">
            <AlertDialogPrimitive.Cancel asChild>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                autoFocus
                disabled={dangXuLy}
                className="w-full min-w-0 px-4"
              >
                Hủy
              </Button>
            </AlertDialogPrimitive.Cancel>
            <Button
              type="button"
              variant={noiDungHienThi.bienThe}
              size="lg"
              dangTai={dangXuLy}
              className="w-full min-w-0 whitespace-normal px-4 py-2 text-center leading-snug"
              onClick={() => {
                if (dangXuLy) return;
                onConfirm();
              }}
            >
              {noiDungHienThi.nhanXacNhan}
            </Button>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
