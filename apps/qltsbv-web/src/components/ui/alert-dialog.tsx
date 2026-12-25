'use client';

import { AppConfirmDialog, type AppDialogIconName } from './app-dialog';

export type { AppDialogIconName };

/**
 * Hộp thoại xác nhận dùng chung trên toàn hệ thống — ủy quyền trực tiếp cho `AppConfirmDialog`
 * theo chuẩn Apple macOS 27 – Liquid Glass (tất cả module tự động cập nhật đồng bộ).
 */
export function ConfirmDestructiveDialog({
  open,
  onOpenChange,
  tieuDe,
  moTa,
  nhanHuy = 'Hủy',
  nhanXacNhan,
  bienThe = 'destructive',
  bieuTuong,
  dangXuLy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tieuDe: string;
  moTa: string;
  nhanHuy?: string;
  nhanXacNhan: string;
  bienThe?: 'destructive' | 'primary';
  bieuTuong?: AppDialogIconName;
  dangXuLy?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AppConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={bieuTuong}
      tieuDe={tieuDe}
      moTa={moTa}
      nhanHuy={nhanHuy}
      nhanXacNhan={nhanXacNhan}
      bienThe={bienThe}
      dangXuLy={dangXuLy}
      onConfirm={onConfirm}
    />
  );
}
