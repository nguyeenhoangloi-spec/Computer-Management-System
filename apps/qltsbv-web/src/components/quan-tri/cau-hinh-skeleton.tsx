'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';

/**
 * Fallback cấp trang cho `/quan-tri/cau-hinh` (khớp khung `max-w-3xl` chứa `PageHeader` và thẻ `EmptyState`
 * mời mở ngăn Cấu hình hệ thống bên phải trên cả Desktop & Mobile).
 */
export function CauHinhPageSkeleton({
  treHienThi = false,
}: {
  treHienThi?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải trang cấu hình hệ thống"
      className="mx-auto max-w-3xl space-y-4"
    >
      <div className="hidden min-h-9 items-center lg:flex">
        <Skeleton className="h-7 w-48 rounded-[var(--radius-6)]" />
      </div>

      <div className="mac-card flex min-h-[var(--empty-min-h)] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[var(--empty-min-h-sm)]">
        <Skeleton className="mb-4 h-28 w-28 rounded-[var(--radius-12)]" />
        <Skeleton className="h-5 w-64 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-2.5 h-3.5 w-80 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-1.5 h-3.5 w-60 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-5 h-[var(--control-h-button)] w-48 max-w-full rounded-[var(--radius-pill)]" />
      </div>
    </SkeletonRegion>
  );
}
