'use client';

import { useTheme } from 'next-themes';
import type { CSSProperties } from 'react';
import { Toaster } from 'sonner';
import { X } from '@/components/icons/qltsbv-icons';
import {
  MacToastIconError,
  MacToastIconInfo,
  MacToastIconLoading,
  MacToastIconSuccess,
  MacToastIconWarning,
} from '@/components/ui/mac-toast-icons';

/**
 * Hệ thống thông báo Kính lỏng (Liquid Glass) gọn ở giữa phía trên chuẩn macOS 27:
 * - Không viền cứng, trong mờ đa tầng, biểu tượng khối ngọc chuyên nghiệp có nét vẽ mượt.
 * - Tự căn vừa khít nội dung, thời lượng mặc định 3 giây (tự kéo dài hơn với cảnh báo/lỗi 2 dòng).
 * - Đồng bộ tự động với chế độ Sáng/Tối, mức hiệu ứng giao diện và Reduced Motion.
 */
export function MacToaster() {
  const { resolvedTheme, forcedTheme } = useTheme();
  const themeHienTai = forcedTheme ?? resolvedTheme;

  return (
    <Toaster
      theme={themeHienTai === 'dark' ? 'dark' : 'light'}
      position="top-center"
      closeButton={false}
      visibleToasts={3}
      gap={10}
      duration={3000}
      swipeDirections={['top']}
      containerAriaLabel="Thông báo hệ thống"
      offset={{ top: 'max(56px, calc(env(safe-area-inset-top) + 56px))' }}
      mobileOffset={{
        top: 'max(54px, calc(env(safe-area-inset-top) + 54px))',
        left: 12,
        right: 12,
      }}
      style={{ '--width': 'var(--toast-max-w)' } as CSSProperties}
      className="mac-toaster khong-in"
      icons={{
        success: <MacToastIconSuccess />,
        error: <MacToastIconError />,
        warning: <MacToastIconWarning />,
        info: <MacToastIconInfo />,
        loading: <MacToastIconLoading />,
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
