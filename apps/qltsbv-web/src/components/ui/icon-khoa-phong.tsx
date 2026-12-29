'use client';

import Image from 'next/image';
import { Hospital } from '@/components/icons/qltsbv-icons';
import {
  layIconKhoaPhongTheoCo,
  layIconMayTinhTheoCo,
} from '@/components/so-do/icon-khoa-phong';
import { cn } from '@/lib/utils';

export interface IconKhoaPhongProps {
  maKhoaPhong?: string | null;
  tenKhoaPhong?: string | null;
  /** Kích thước vuông (px): ≤ 32px tự dùng Mini SVG (16–24px), > 32px tự dùng SVG đầy đủ (48–128px) */
  size?: number;
  className?: string;
  /** Class áp dụng riêng khi rơi về biểu tượng <Hospital> mặc định */
  fallbackClassName?: string;
}

/**
 * Hiển thị biểu tượng riêng cho từng trong 43 khoa phòng (SVG Sáng/Tối).
 */
export function IconKhoaPhong({
  maKhoaPhong,
  tenKhoaPhong,
  size = 20,
  className,
  fallbackClassName,
}: IconKhoaPhongProps) {
  const iconPair = layIconKhoaPhongTheoCo(maKhoaPhong, tenKhoaPhong, size);

  if (!iconPair) {
    return (
      <Hospital
        className={cn('shrink-0', fallbackClassName, className)}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <Image
        src={iconPair.light}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="mac-theme-img-light h-full w-full select-none object-contain"
      />
      <Image
        src={iconPair.dark}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="mac-theme-img-dark h-full w-full select-none object-contain"
      />
    </span>
  );
}

export interface IconMayTinhProps {
  /** `true` = có máy (45_MAY_TINH), `false` = 0 máy (44_KHONG_CO_MAY) */
  coMay?: boolean;
  /** Kích thước vuông (px): ≤ 32px tự dùng Mini SVG (20–32px), > 32px tự dùng SVG đầy đủ (48–128px) */
  size?: number;
  className?: string;
}

/** Biểu tượng trạng thái máy tính / chưa có máy (SVG Sáng/Tối) */
export function IconMayTinh({ coMay = true, size = 24, className }: IconMayTinhProps) {
  const iconPair = layIconMayTinhTheoCo(coMay, size);

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <Image
        src={iconPair.light}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="mac-theme-img-light h-full w-full select-none object-contain"
      />
      <Image
        src={iconPair.dark}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="mac-theme-img-dark h-full w-full select-none object-contain"
      />
    </span>
  );
}
