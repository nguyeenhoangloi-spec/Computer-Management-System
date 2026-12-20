import * as React from 'react';
import { cn } from '@/lib/utils';

const FLOATING_RADIUS_CLASSES = {
  popover: '',
  field: '!rounded-[var(--radius-field)]',
  pill: '!rounded-[var(--radius-pill)]',
} as const;

export interface FloatingPopupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Bật nhịp bung lò xo chuẩn hệ thống (--duration-popover, --motion-popover-scale-in) */
  animated?: boolean;
  side?: 'top' | 'bottom' | 'left' | 'right';
  radius?: keyof typeof FLOATING_RADIUS_CLASSES;
}

/**
 * Bề mặt khung nổi dùng chung cho gợi ý tìm kiếm, chú giải biểu đồ và thanh gợi ý phím tắt
 * — đồng bộ 100% token nền (--glass-popover), bo góc (--radius-popover), bóng đổ (--shadow-popover).
 */
const FLOATING_ORIGIN_CLASSES = {
  top: 'origin-bottom',
  bottom: 'origin-top',
  left: 'origin-right',
  right: 'origin-left',
} as const;

export const FloatingPopup = React.forwardRef<HTMLDivElement, FloatingPopupProps>(
  ({ className, animated = false, side = 'bottom', radius = 'popover', ...props }, ref) => (
    <div
      ref={ref}
      data-state={animated ? 'open' : undefined}
      data-side={animated ? side : undefined}
      className={cn(
        'mac-glass-popup text-[var(--text-primary)]',
        animated && 'mac-select-popover',
        animated && FLOATING_ORIGIN_CLASSES[side],
        FLOATING_RADIUS_CLASSES[radius],
        className,
      )}
      {...props}
    />
  ),
);
FloatingPopup.displayName = 'FloatingPopup';

const GLASS_PANEL_RADIUS_CLASSES = {
  sheet: 'rounded-[var(--radius-sheet)]',
  window: 'rounded-[var(--radius-window)]',
} as const;

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  radius?: keyof typeof GLASS_PANEL_RADIUS_CLASSES;
}

/**
 * Khung thẻ chuẩn đồng bộ theo trang gốc /dang-nhap cho các màn hình độc lập
 * (khôi phục mật khẩu, đổi mật khẩu bắt buộc, mất kết nối máy chủ) — dùng bề mặt
 * `.mac-login-card-surface` gọn sạch, không lộ quầng bóng `--shadow-sheet`.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, radius = 'sheet', ...props }, ref) => (
    <div
      ref={ref}
      className={cn('mac-login-card-surface', GLASS_PANEL_RADIUS_CLASSES[radius], className)}
      {...props}
    />
  ),
);
GlassPanel.displayName = 'GlassPanel';
