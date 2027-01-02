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

      {/* Mobile (< 768px): khớp màn danh mục Cấu hình hệ thống thực tế */}
      <div className="space-y-4 md:hidden" aria-hidden="true">
        <div
          data-skeleton-surface="canvas"
          className="flex h-[var(--control-h-touch)] w-full items-center gap-2.5 rounded-full bg-[var(--tg-mobile-card)] px-3.5 shadow-[var(--tg-card-shadow)]"
        >
          <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
          <Skeleton className="h-3.5 w-48 max-w-[75%] rounded-[var(--radius-4)]" />
        </div>
        {[
          { headingW: 118, rows: [{ t: '52%', d: '78%', b: 44, pill: false }, { t: '48%', d: '82%', b: 44, pill: false }] },
          { headingW: 140, rows: [{ t: '56%', d: '76%', b: 64, pill: true }, { t: '44%', d: '72%', b: 64, pill: true }] },
        ].map((grp, gIdx) => (
          <div key={gIdx} className="space-y-2">
            <div className="px-1">
              <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: grp.headingW }} />
            </div>
            <div className="tg-list-card">
              {grp.rows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="tg-list-row flex min-h-[68px] items-center gap-3 px-[var(--tg-row-px)] py-3"
                >
                  <Skeleton className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: row.t }} />
                    <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: row.d }} />
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Skeleton
                      className={row.pill ? 'h-5 rounded-full' : 'h-4 rounded-[var(--radius-4)]'}
                      style={{ width: row.b }}
                    />
                    <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop & Tablet (>= 768px) */}
      <div className="mac-card hidden min-h-[var(--empty-min-h)] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[var(--empty-min-h-sm)] md:flex">
        <Skeleton className="mb-4 h-28 w-28 rounded-[var(--radius-12)]" />
        <Skeleton className="h-5 w-64 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-2.5 h-3.5 w-80 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-1.5 h-3.5 w-60 max-w-full rounded-[var(--radius-4)]" />
        <Skeleton className="mt-5 h-[var(--control-h-button)] w-48 max-w-full rounded-[var(--radius-pill)]" />
      </div>
    </SkeletonRegion>
  );
}
