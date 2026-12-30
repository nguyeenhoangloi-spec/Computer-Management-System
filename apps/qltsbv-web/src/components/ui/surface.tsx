'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

const FLOATING_RADIUS_CLASSES = {
  popover: '',
  field: '!rounded-[var(--radius-item)]',
  pill: '!rounded-[var(--radius-pill)]',
} as const;

export interface FloatingPopupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Bật nhịp mở/đóng mượt chuẩn Select (--duration-popover, --duration-popover-out, --motion-popover-scale-in/out) */
  animated?: boolean;
  /**
   * Kiểu nhịp chuyển động:
   * - `select` (mặc định): nhịp mở từ góc nút cho menu/chọn
   * - `search`: trượt êm thẳng trục (scale 0.985 -> 1) cho bảng kết quả tìm kiếm cố định khung
   */
  variant?: 'select' | 'search';
  /**
   * Trạng thái mở/đóng có quản lý vòng đời mount (khớp 1:1 Radix Presence của MacSelect):
   * - Khi truyền `open`: giữ node trong DOM suốt nhịp thu gọn `--duration-popover-out` (`185ms`)
   *   và hỗ trợ ngắt ngược mượt giữa chừng khi mở lại.
   * - Khi bỏ trống (`undefined`): render trực tiếp như trước (tương thích ngược 100%).
   */
  open?: boolean;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  radius?: keyof typeof FLOATING_RADIUS_CLASSES;
}

function tinhOriginPopover(
  side: NonNullable<FloatingPopupProps['side']>,
  align: NonNullable<FloatingPopupProps['align']>,
): string {
  if (side === 'bottom') {
    return align === 'start' ? 'top left' : align === 'end' ? 'top right' : 'top center';
  }
  if (side === 'top') {
    return align === 'start' ? 'bottom left' : align === 'end' ? 'bottom right' : 'bottom center';
  }
  if (side === 'left') {
    return align === 'start' ? 'top right' : align === 'end' ? 'bottom right' : 'center right';
  }
  return align === 'start' ? 'top left' : align === 'end' ? 'bottom left' : 'center left';
}

function docThoiLuongDongPopoverMs(variant: 'select' | 'search' = 'select'): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return variant === 'search' ? 145 : 185;
  }
  if (document.documentElement.dataset.uiLevel === '0') return 0;
  const giamChuyenDong =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!giamChuyenDong && variant === 'search') return 145;
  const tenBien = giamChuyenDong ? '--duration-reduced' : '--duration-popover-out';
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tenBien).trim();
  const parsed = Number.parseFloat(raw);
  if (Number.isFinite(parsed) && parsed >= 0) {
    return raw.endsWith('s') && !raw.endsWith('ms')
      ? Math.round(parsed * 1000)
      : Math.round(parsed);
  }
  return giamChuyenDong ? 120 : 185;
}

/**
 * Bề mặt khung nổi dùng chung cho gợi ý tìm kiếm, chú giải biểu đồ và thanh gợi ý phím tắt
 * — đồng bộ 100% token nền (--glass-popover-solid), bo góc (--radius-popover), bóng đổ (--shadow-popover)
 *   và nhịp mở/đóng mượt `.mac-select-popover` hoặc `.mac-search-panel-popover`.
 */
export const FloatingPopup = React.forwardRef<HTMLDivElement, FloatingPopupProps>(
  (
    {
      className,
      animated = false,
      variant = 'select',
      open,
      side = 'bottom',
      align = 'center',
      radius = 'popover',
      style,
      onAnimationEnd,
      ...props
    },
    ref,
  ) => {
    const coQuanLyOpen = typeof open === 'boolean';
    const [daGan, setDaGan] = React.useState(() => (coQuanLyOpen ? open : true));

    if (coQuanLyOpen && open && !daGan) {
      setDaGan(true);
    }

    React.useEffect(() => {
      if (!coQuanLyOpen || open || !daGan) return;
      const ms = animated ? docThoiLuongDongPopoverMs(variant) : 0;
      const timer = window.setTimeout(
        () => {
          setDaGan(false);
        },
        ms === 0 ? 0 : ms + 45,
      );
      return () => window.clearTimeout(timer);
    }, [coQuanLyOpen, open, daGan, animated, variant]);

    if (coQuanLyOpen && !open && !daGan) {
      return null;
    }

    const dangDong = coQuanLyOpen && !open;
    const stateMacDinh = coQuanLyOpen ? (open ? 'open' : 'closed') : animated ? 'open' : undefined;
    const originStyle =
      animated && variant === 'select'
        ? ({
            '--radix-popover-content-transform-origin': tinhOriginPopover(side, align),
            ...style,
          } as React.CSSProperties)
        : style;

    return (
      <div
        ref={ref}
        data-state={stateMacDinh}
        data-side={animated || coQuanLyOpen ? side : undefined}
        {...props}
        aria-hidden={dangDong ? true : props['aria-hidden']}
        inert={dangDong ? true : props.inert}
        style={originStyle}
        onAnimationEnd={(e) => {
          onAnimationEnd?.(e);
          if (dangDong && e.target === e.currentTarget && e.animationName === 'macPresenceHold') {
            setDaGan(false);
          }
        }}
        className={cn(
          'mac-glass-popup text-[var(--text-primary)]',
          animated && (variant === 'search' ? 'mac-search-panel-popover' : 'mac-select-popover'),
          FLOATING_RADIUS_CLASSES[radius],
          className,
        )}
      />
    );
  },
);
FloatingPopup.displayName = 'FloatingPopup';

const GLASS_PANEL_RADIUS_CLASSES = {
  sheet: 'rounded-[var(--radius-auth-card)]',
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
