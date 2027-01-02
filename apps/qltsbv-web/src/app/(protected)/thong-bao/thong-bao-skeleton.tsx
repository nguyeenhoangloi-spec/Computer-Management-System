'use client';

import { RefreshCw } from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
} from '@/components/layout/mobile-header-slot';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const TAB_WIDTHS = [42, 62, 48, 56] as const;
const LIST_ROWS = [
  { titleW: '72%', subW: '58%' },
  { titleW: '64%', subW: '66%' },
  { titleW: '78%', subW: '52%' },
  { titleW: '60%', subW: '62%' },
  { titleW: '74%', subW: '48%' },
  { titleW: '68%', subW: '60%' },
] as const;

const DETAIL_ROWS = [
  { labelW: 96, valW: '32%' },
  { labelW: 112, valW: '38%' },
  { labelW: 88, valW: '44%' },
  { labelW: 104, valW: '24%' },
] as const;

/**
 * Skeleton 1:1 cho trang Thông báo (`/thong-bao`) trên Desktop (>= 1024px) và Mobile (< 1024px):
 * - Khớp bố cục 2 cột ngang hàng từ đỉnh (`344px` / `xl:368px` | `1fr`) với tab gạch chân đầu cột trái
 * - Khớp danh sách thẻ bo tròn 22px trên Mobile (`320px–767px`)
 */
export function ThongBaoPageSkeleton({
  treHienThi = true,
}: {
  treHienThi?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải danh sách thông báo"
      className="flex min-h-0 flex-1 flex-col lg:-mx-6 lg:-mt-4 lg:-mb-3 lg:h-[calc(100dvh-56px)] lg:min-h-[480px] lg:overflow-hidden"
    >
      <h1 className="sr-only">{TEN_TRANG.THONG_BAO}</h1>
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Làm mới thông báo" disabled>
          <RefreshCw className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>

      {/* Bố cục chính 2 cột ngang hàng từ đỉnh (Desktop) / Tab gạch chân + danh sách thẻ (Mobile) */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 lg:grid lg:grid-cols-[344px_minmax(0,1fr)] lg:gap-0 lg:bg-[var(--bg-canvas)] xl:grid-cols-[368px_minmax(0,1fr)]">
        {/* Cột trái */}
        <div
          aria-hidden="true"
          data-skeleton-surface="canvas"
          className="flex min-h-0 min-w-0 flex-col lg:border-r lg:border-[var(--border)] lg:bg-[var(--bg-canvas)]"
        >
          {/* Tab gạch chân */}
          <div className="-mx-4 flex h-[var(--control-h-touch)] shrink-0 items-center gap-5 border-b border-[var(--border)] px-[var(--tg-row-px)] sm:-mx-4 lg:mx-0 lg:h-[var(--control-h-field)] lg:px-5">
            {TAB_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                className="relative inline-flex h-full shrink-0 items-center"
              >
                <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
                {idx === 0 ? (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-[var(--primary)] opacity-45" />
                ) : null}
              </span>
            ))}
          </div>

          {/* Danh sách thông báo */}
          <div className="mt-3 flex flex-col divide-y divide-[var(--tg-mobile-hairline)] overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] py-1 shadow-[var(--tg-card-shadow)] lg:mt-0 lg:divide-y-0 lg:rounded-none lg:bg-transparent lg:py-1.5 lg:shadow-none">
            {LIST_ROWS.map((row, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-2.5 px-[var(--tg-row-px)] py-[var(--tg-row-py-compact)] lg:px-5',
                  idx === 0 && 'lg:bg-[var(--bg-row-selected)]',
                )}
              >
                <Skeleton className="mt-1.5 h-2 w-2 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: row.titleW }}
                    />
                    <Skeleton className="h-3 w-11 shrink-0 rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: row.subW }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cột phải (Desktop) — bắt đầu ngang hàng từ đỉnh và giãn ngang full width */}
        <div
          aria-hidden="true"
          data-skeleton-surface="canvas"
          className="hidden min-h-0 min-w-0 flex-col lg:flex"
        >
          <div className="border-b border-[var(--border)] px-6 py-4 xl:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <Skeleton className="h-14 w-14 shrink-0 rounded-[var(--radius-6)]" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/2 rounded-[var(--radius-6)]" />
                  <Skeleton className="h-3.5 w-44 rounded-[var(--radius-4)]" />
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Skeleton className="h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] rounded-full" />
                <Skeleton className="h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] rounded-full" />
                <Skeleton className="h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] rounded-full" />
                <Skeleton className="h-[var(--control-h-icon-sm)] w-[var(--control-h-icon-sm)] rounded-full" />
              </div>
            </div>
          </div>

          <div className="w-full px-6 py-6 xl:px-8">
            <div className="flex flex-col gap-[var(--seg-gap)]">
              {DETAIL_ROWS.map((r, i) => (
                <div
                  key={i}
                  className="flex min-h-[var(--seg-card-min-h)] items-center justify-between gap-4 rounded-[var(--radius-seg-inner)] bg-[var(--bg-subtle)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] first:rounded-t-[var(--radius-card-sheet)] last:rounded-b-[var(--radius-card-sheet)]"
                >
                  <Skeleton
                    surface="canvas"
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: r.labelW }}
                  />
                  <Skeleton
                    surface="canvas"
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: r.valW }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}
