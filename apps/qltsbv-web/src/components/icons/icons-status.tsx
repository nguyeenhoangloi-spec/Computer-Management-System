'use client';

import {
  LucideCircleCheck,
  LucideCircleX,
  LucideInbox,
  LucideInfo,
  LucideLoaderCircle,
  LucideShieldAlert,
  LucideTriangleAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  createLucideMacIcon,
  DEFAULT_ICON_STROKE_WIDTH,
  parseIconStrokeWidth,
  type MacIconProps,
} from './icon-base';

/** Cảnh báo — Tam giác chấm than (Lucide: triangle-alert) */
export const AlertTriangle = createLucideMacIcon(LucideTriangleAlert, {
  displayName: 'AlertTriangle',
});

/** Thành công / Đang hoạt động — Vòng tròn dấu tích (Lucide: circle-check) */
export const CheckCircle2 = createLucideMacIcon(LucideCircleCheck, {
  displayName: 'CheckCircle2',
});

/** Lỗi — Vòng tròn gạch chéo (Lucide: circle-x) */
export const XCircle = createLucideMacIcon(LucideCircleX, {
  displayName: 'XCircle',
});

/** Thông tin — Vòng tròn chữ i (Lucide: info) */
export const InfoCircle = createLucideMacIcon(LucideInfo, {
  displayName: 'InfoCircle',
});

/** Cảnh báo bảo mật / từ chối quyền (Lucide: shield-alert) */
export const ShieldAlert = createLucideMacIcon(LucideShieldAlert, {
  displayName: 'ShieldAlert',
});

/** Khay trống mặc định (Lucide: inbox) */
export const Inbox = createLucideMacIcon(LucideInbox, {
  displayName: 'Inbox',
});

/** Vòng tròn đang tải — tương thích `animate-spin` (Lucide: loader-circle) */
export const Loader2 = createLucideMacIcon(LucideLoaderCircle, {
  displayName: 'Loader2',
});

/** Thu hồi quyền / khóa truy cập — Chìa khóa kèm vòng tròn dấu trừ (24×24, nét 1.75px chuẩn Lucide) */
export function KeyRevoke({
  size = 24,
  strokeWidth = DEFAULT_ICON_STROKE_WIDTH,
  className,
  filled: _filled,
  pop: _pop,
  ...props
}: MacIconProps) {
  void _filled;
  void _pop;
  const sw = parseIconStrokeWidth(strokeWidth);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={props['aria-label'] ? undefined : true}
      className={cn('shrink-0', className)}
      {...props}
    >
      <path d="M9.5 10.2a4.25 4.25 0 1 1 3.6 1.2L10.3 14.2v1.8H8.3v2H6.3v1.8H3.8a.6.6 0 0 1-.6-.6v-2.7l6.3-6.3Z" />
      <circle cx="13.4" cy="6.3" r="1.05" />
      <circle cx="17.2" cy="17.2" r="4.2" />
      <path d="M15.2 17.2h4" />
    </svg>
  );
}
KeyRevoke.displayName = 'KeyRevoke';
