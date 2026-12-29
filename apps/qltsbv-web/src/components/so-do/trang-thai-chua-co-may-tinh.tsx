'use client';

import Image from 'next/image';
import { ICON_CHUA_CO_MAY_TINH_SO_DO } from '@/components/so-do/icon-khoa-phong';
import { cn } from '@/lib/utils';

export function TrangThaiChuaCoMayTinh({ coNho = false }: { coNho?: boolean }) {
  const kichThuocPx = coNho ? 104 : 128;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center select-none',
        coNho ? 'gap-1.5 py-6 sm:py-7' : 'gap-2 py-8 sm:py-10',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center',
          coNho
            ? 'h-[80px] w-[80px] sm:h-[96px] sm:w-[96px] lg:h-[104px] lg:w-[104px]'
            : 'h-[96px] w-[96px] sm:h-[112px] sm:w-[112px] lg:h-[128px] lg:w-[128px]',
        )}
      >
        <Image
          src={ICON_CHUA_CO_MAY_TINH_SO_DO.light}
          alt=""
          width={kichThuocPx}
          height={kichThuocPx}
          unoptimized
          className="mac-theme-img-light h-full w-full object-contain"
        />
        <Image
          src={ICON_CHUA_CO_MAY_TINH_SO_DO.dark}
          alt=""
          width={kichThuocPx}
          height={kichThuocPx}
          unoptimized
          className="mac-theme-img-dark h-full w-full object-contain"
        />
      </span>
      <p className="text-[length:var(--text-body)] font-medium leading-snug tracking-[-0.014em] text-[var(--text-primary)] opacity-85">
        Chưa có máy tính
      </p>
    </div>
  );
}
