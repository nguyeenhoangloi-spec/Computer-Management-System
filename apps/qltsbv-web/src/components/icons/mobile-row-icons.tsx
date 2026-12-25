'use client';

import type { NhomThietBiCntt } from '@qltsbv/types';
import { MyDncIcon } from '@/components/ui/mydnc-icon';
import { timIconThietBiCntt } from '@/lib/mydnc-icons';
import { cn } from '@/lib/utils';

/**
 * Biểu tượng vector SVG 36×36 cho danh sách Thiết bị CNTT (và tài sản phi máy tính) trên Mobile.
 * Tự động ánh xạ từ tên thiết bị sang đúng biểu tượng trong kho 250 SVG MyDNC (bản Sáng & Tối),
 * dự phòng theo nhóm thiết bị hoặc `hop-phu-tung`.
 */
export function ThietBiCnttRowIcon({
  tenThietBi,
  nhom,
  size = 36,
  className,
}: {
  tenThietBi?: string | null;
  nhom?: NhomThietBiCntt | string | null;
  size?: number;
  className?: string;
}) {
  const iconId = timIconThietBiCntt(tenThietBi, nhom);
  return <MyDncIcon id={iconId} size={size} className={className} />;
}

/** Biểu tượng mũi tên mở chi tiết (nguyên bản hình học `chi-tiet.svg`, 20×20) */
export function MobileRowChevronSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0 text-[var(--text-primary)] opacity-45', className)}
    >
      <path d="m7.8 4.8 5.15 5.2-5.15 5.2" />
    </svg>
  );
}

/** Biểu tượng chỉnh sửa hàng danh sách mobile (nguyên bản hình học `sua.svg`, 20×20) */
export function MobileRowEditSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
    >
      <path d="M9.45 3.2h-4.4A2.05 2.05 0 0 0 3 5.25v9.55a2 2 0 0 0 2 2h9.7a2 2 0 0 0 2-2v-4.1M7.15 12.7l.59-2.96 6.88-6.89a1.7 1.7 0 0 1 2.4 2.4l-6.87 6.9z" />
    </svg>
  );
}

/** Biểu tượng xóa hàng danh sách mobile (nguyên bản hình học `xoa.svg`, 20×20) */
export function MobileRowDeleteSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
    >
      <path d="M2.7 5h14.6m-10.1 0V3.55q0-1.4 1.4-1.4h2.8q1.4 0 1.4 1.4V5M4.3 5l.64 10.75A1.9 1.9 0 0 0 6.83 17.6h6.34a1.9 1.9 0 0 0 1.89-1.85L15.7 5M8.23 8.45l.15 5.6m3.39-5.6-.15 5.6" />
    </svg>
  );
}
