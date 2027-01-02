'use client';

import { LucideLoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  createLucideMacIcon,
  DEFAULT_ICON_STROKE_WIDTH,
  parseIconStrokeWidth,
  type MacIconProps,
} from './icon-base';
import {
  RetroAlertTriangle,
  RetroCheckCircle2,
  RetroInbox,
  RetroInfoCircle,
  RetroShieldAlert,
  RetroXCircle,
} from './icons-retro-domain';

/** Cảnh báo — Tam giác chấm than 2.5D */
export const AlertTriangle = RetroAlertTriangle;

/** Thành công / Đang hoạt động — Vòng tròn dấu tích 2.5D */
export const CheckCircle2 = RetroCheckCircle2;

/** Lỗi — Vòng tròn gạch chéo 2.5D */
export const XCircle = RetroXCircle;

/** Thông tin — Vòng tròn chữ i 2.5D */
export const InfoCircle = RetroInfoCircle;

/** Cảnh báo bảo mật / từ chối quyền 2.5D */
export const ShieldAlert = RetroShieldAlert;

/** Khay trống mặc định 2.5D */
export const Inbox = RetroInbox;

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
