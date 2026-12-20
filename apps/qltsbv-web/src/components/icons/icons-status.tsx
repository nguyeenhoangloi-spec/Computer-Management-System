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
import { createLucideMacIcon } from './icon-base';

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
