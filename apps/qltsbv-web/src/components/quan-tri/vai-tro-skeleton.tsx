'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const VAI_TRO_CARD_SPECS = [
  {
    titleWidth: '164px',
    badgeWidth: '78px',
    descLine2Width: '76%',
    hasDelete: false,
  },
  {
    titleWidth: '138px',
    badgeWidth: '82px',
    descLine2Width: '84%',
    hasDelete: true,
  },
] as const;

/**
 * Khung skeleton lưới thẻ vai trò khớp 1:1 bố cục thực tế của `/quan-tri/vai-tro`:
 * - Desktop (`>= 768px`): lưới 2 cột (`md:grid-cols-2`) khớp 2 vai trò mặc định của hệ thống.
 * - Mobile (`< 768px`): xếp dọc 1 cột (`grid-cols-1`), giữ đúng đệm `p-5`, icon 28px, badge, 2 dòng mô tả và thanh chân.
 */
export function VaiTroGridSkeleton({
  treHienThi = true,
}: {
  treHienThi?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải danh sách vai trò"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {VAI_TRO_CARD_SPECS.map((spec, idx) => (
        <div
          key={idx}
          className="mac-card flex min-w-0 flex-col justify-between p-5"
        >
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <Skeleton className="h-7 w-7 shrink-0 rounded-[var(--radius-3)]" />
                <Skeleton
                  className="h-6 min-w-0 flex-1 rounded-[var(--radius-4)]"
                  style={{ maxWidth: spec.titleWidth }}
                />
              </div>
              <Skeleton
                className="h-6 shrink-0 rounded-full"
                style={{ width: spec.badgeWidth }}
              />
            </div>

            <div className="mt-3 space-y-1.5 md:space-y-0.5">
              <div className="flex h-[21px] items-center">
                <Skeleton
                  className={cn(
                    'h-3.5 rounded-[var(--radius-4)]',
                    idx === 1 ? 'w-full' : 'w-full md:hidden',
                  )}
                />
                {idx === 0 ? (
                  <Skeleton
                    className="hidden h-3.5 rounded-[var(--radius-4)] md:block"
                    style={{ width: spec.descLine2Width }}
                  />
                ) : null}
              </div>
              <div
                className={cn(
                  'flex h-[20px] items-center',
                  idx === 0 && 'md:hidden',
                )}
              >
                <Skeleton
                  className={cn(
                    'h-3.5 rounded-[var(--radius-4)]',
                    idx === 1 && 'md:w-[68%]!',
                  )}
                  style={{ width: spec.descLine2Width }}
                />
              </div>
              {idx === 1 ? (
                <div className="flex h-[20px] items-center md:hidden">
                  <Skeleton className="h-3.5 w-3/5 rounded-[var(--radius-4)]" />
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tg-mobile-hairline)] pt-3.5 md:border-[var(--border)]">
            <div className="flex min-w-0 items-center gap-2.5">
              <Skeleton className="h-5 w-[64px] rounded-[var(--radius-4)]" />
              <Skeleton className="h-5 w-[78px] rounded-[var(--radius-4)]" />
            </div>
            {spec.hasDelete ? (
              <span className="inline-flex h-[44px] items-center gap-1.5 px-3 md:h-[28px] md:px-2.5">
                <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-7 rounded-[var(--radius-4)]" />
              </span>
            ) : null}
          </div>
        </div>
      ))}
    </SkeletonRegion>
  );
}

/**
 * Fallback cấp trang cho `/quan-tri/vai-tro` (khớp Desktop `PageHeader` 2 nút & Mobile dòng tóm tắt).
 */
export function VaiTroPageSkeleton({
  treHienThi = false,
}: {
  treHienThi?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      className={cn(
        treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
        'space-y-3 md:space-y-4',
      )}
    >
      <div className="flex min-h-[20px] items-center justify-between gap-2 px-1 md:hidden">
        <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
      </div>

      <div className="hidden min-h-[var(--control-h-toolbar)] items-center justify-between gap-3 md:flex">
        <Skeleton className="hidden h-7 w-24 rounded-[var(--radius-6)] lg:block" />
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex h-[var(--control-h-toolbar)] items-center px-3">
            <Skeleton className="h-3.5 w-[68px] rounded-[var(--radius-4)]" />
          </span>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[112px] rounded-[var(--radius-pill)]" />
        </div>
      </div>

      <VaiTroGridSkeleton treHienThi={treHienThi} />
    </div>
  );
}
