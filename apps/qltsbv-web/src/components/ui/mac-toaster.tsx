'use client';

import { useTheme } from 'next-themes';
import type { CSSProperties } from 'react';
import { Toaster } from 'sonner';
import {
  AlertTriangle,
  CheckCircle2,
  InfoCircle,
  Loader2,
  X,
  XCircle,
} from '@/components/icons/qltsbv-icons';

/**
 * Hệ thống thông báo chuẩn macOS 27 Liquid Glass (dựa trên Sonner headless/unstyled).
 * - Hiển thị ngay dưới thanh công cụ nổi để không che nút thao tác hoặc avatar.
 * - Đồng bộ tự động với chế độ Sáng/Tối và Reduced Motion.
 */
export function MacToaster() {
  const { resolvedTheme, forcedTheme } = useTheme();
  const themeHienTai = forcedTheme ?? resolvedTheme;

  return (
    <Toaster
      theme={themeHienTai === 'dark' ? 'dark' : 'light'}
      position="top-right"
      closeButton
      visibleToasts={4}
      gap={10}
      duration={4200}
      swipeDirections={['right', 'top']}
      containerAriaLabel="Thông báo hệ thống"
      offset={{ top: 76, right: 24 }}
      mobileOffset={{
        top: 'max(74px, calc(env(safe-area-inset-top) + 74px))',
        left: 14,
        right: 14,
      }}
      style={{ '--width': '372px' } as CSSProperties}
      className="mac-toaster khong-in"
      icons={{
        success: <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={1.9} />,
        error: <XCircle className="h-[18px] w-[18px]" strokeWidth={1.9} />,
        warning: <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.9} />,
        info: <InfoCircle className="h-[18px] w-[18px]" strokeWidth={1.9} />,
        loading: <Loader2 className="h-[18px] w-[18px] animate-spin" strokeWidth={1.9} />,
        close: <X aria-hidden="true" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: 'Đóng thông báo',
        classNames: {
          toast: 'mac-toast',
          title: 'mac-toast-title',
          description: 'mac-toast-description',
          content: 'mac-toast-content',
          icon: 'mac-toast-icon',
          closeButton: 'mac-toast-close',
          actionButton: 'mac-toast-action',
          cancelButton: 'mac-toast-cancel',
        },
      }}
    />
  );
}
