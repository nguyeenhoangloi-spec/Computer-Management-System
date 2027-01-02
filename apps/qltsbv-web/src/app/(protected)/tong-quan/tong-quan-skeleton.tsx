'use client';

import { MoHinh3DSkeleton, SoDoCayTangSkeleton } from '@/components/so-do/so-do-skeleton';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const KPI_WIDTHS = [
  { label: 'w-28 max-w-[85%]', value: 'w-16 max-w-[60%]', sub: 'w-28 max-w-[90%]' },
  { label: 'w-24 max-w-[80%]', value: 'w-14 max-w-[55%]', sub: 'w-24 max-w-[82%]' },
  { label: 'w-32 max-w-[88%]', value: 'w-12 max-w-[50%]', sub: 'w-32 max-w-[92%]' },
  { label: 'w-20 max-w-[75%]', value: 'w-14 max-w-[55%]', sub: 'w-36 max-w-[90%]' },
] as const;

const MOBILE_BAR_ROWS = [
  { labelPct: 58, barPct: 92 },
  { labelPct: 68, barPct: 78 },
  { labelPct: 52, barPct: 66 },
  { labelPct: 64, barPct: 54 },
  { labelPct: 48, barPct: 42 },
  { labelPct: 56, barPct: 30 },
] as const;

const DESKTOP_BAR_ROWS = [
  { labelPx: 146, barPct: 92 },
  { labelPx: 162, barPct: 78 },
  { labelPx: 132, barPct: 68 },
  { labelPx: 154, barPct: 58 },
  { labelPx: 124, barPct: 48 },
  { labelPx: 148, barPct: 40 },
  { labelPx: 136, barPct: 32 },
  { labelPx: 118, barPct: 22 },
] as const;

const DONUT_LEGEND_ROWS = [58, 46] as const;

export type CheDoTongQuanSkeleton = 'mo-hinh-3d' | 'so-do' | 'thong-ke';

/**
 * Fallback `<Suspense>` chuyên biệt cho trang `/tong-quan`:
 * Khớp 1:1 `PageHeader` + `MacSegmentedControl` (3 chế độ xem) và nội dung đúng theo chế độ (`mo-hinh-3d` | `so-do` | `thong-ke`)
 * ở cả Desktop (`1440px`/`1024px`) và Mobile (`375px`/`320px`).
 */
export function TongQuanSuspenseSkeleton({
  cheDo = 'mo-hinh-3d',
  treHienThi = false,
}: {
  cheDo?: CheDoTongQuanSkeleton;
  treHienThi?: boolean;
} = {}) {
  const activeIdx = cheDo === 'so-do' ? 1 : cheDo === 'thong-ke' ? 2 : 0;

  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải trang Tổng quan"
      className="min-w-0 space-y-4"
    >
      {/* PageHeader khớp 1:1 tiêu đề (lg+) + MacSegmentedControl 3 chế độ */}
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-3">
        <Skeleton className="hidden h-8 w-32 rounded-[var(--radius-6)] lg:block" />
        <div
          aria-hidden="true"
          data-skeleton-surface="surface"
          className="flex w-full max-w-full items-center gap-0.5 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:w-fit sm:gap-1"
        >
          {[
            { cls: 'w-14 sm:w-[76px]' },
            { cls: 'w-14 sm:w-[74px]' },
            { cls: 'w-12 sm:w-[62px]' },
          ].map((tab, idx) => (
            <span
              key={idx}
              className={cn(
                'inline-flex min-h-[var(--control-h-toolbar)] min-w-0 flex-1 items-center justify-center rounded-[var(--radius-pill)] px-2 sm:flex-initial sm:px-3.5 md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)]',
                idx === activeIdx && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
              )}
            >
              <Skeleton
                surface={idx === activeIdx ? 'canvas' : 'surface'}
                className={cn('h-3.5 max-w-full rounded-[var(--radius-4)]', tab.cls)}
              />
            </span>
          ))}
        </div>
      </div>

      {cheDo === 'so-do' ? (
        <SoDoCayTangSkeleton treHienThi={false} />
      ) : cheDo === 'thong-ke' ? (
        <>
          <div className="flex items-center justify-between gap-2 md:justify-end" aria-hidden="true">
            <div className="flex h-[21px] min-w-0 flex-1 items-center px-0.5 md:hidden">
              <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
            </div>
            <Skeleton className="hidden h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] rounded-full md:block" />
          </div>
          <TongQuanThongKeSkeleton />
        </>
      ) : (
        <MoHinh3DSkeleton treHienThi={false} />
      )}
    </SkeletonRegion>
  );
}

/**
 * Skeleton chuyên biệt cho tab Thống kê (`/tong-quan?cheDo=thong-ke`):
 * - 4 thẻ KPI: khớp đúng chiều cao tự nhiên (114px Mobile / 128px Desktop), 0px nhảy bố cục.
 * - Biểu đồ phân bổ khoa phòng: danh sách thanh ngang có track trên Mobile (< 640px) vs BarChart 340px (trục Y 186px + bar 14px) trên Desktop.
 * - Biểu đồ tròn trạng thái: Donut 156/96px trong h-56 + chú giải 4 dòng h-[21px].
 * - Cấu hình phần cứng: nút thu gọn 44px trên Mobile (< 768px) vs lưới 3 thẻ trên Desktop (>= 768px).
 */
export function TongQuanThongKeSkeleton() {
  return (
    <SkeletonRegion
      ariaLabel="Đang tải dữ liệu thống kê tổng quan"
      className="min-w-0 space-y-4 sm:space-y-5"
    >
      {/* 4 thẻ KPI chính */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {KPI_WIDTHS.map((item, i) => (
          <div
            key={i}
            className="apple-store-card flex min-w-0 flex-col items-start justify-between overflow-hidden p-4 sm:p-5"
          >
            <div className="flex h-[21px] w-full items-center">
              <Skeleton className={cn('h-3.5 max-w-full rounded-[var(--radius-4)]', item.label)} />
            </div>
            <div className="mt-1.5 flex h-[30px] w-full items-center sm:h-[36px]">
              <Skeleton className={cn('h-6 max-w-full rounded-[var(--radius-6)] sm:h-7', item.value)} />
            </div>
            <div className="mt-1 flex h-[21px] w-full items-center">
              <Skeleton className={cn('h-3.5 max-w-full rounded-[var(--radius-4)]', item.sub)} />
            </div>
          </div>
        ))}
      </div>

      {/* Hàng biểu đồ giữa: Cột ngang theo khoa phòng (2/3) + Biểu đồ tròn trạng thái (1/3) */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-4 xl:grid-cols-3">
        <div className="mac-card flex min-w-0 flex-col overflow-hidden p-4 sm:p-5 xl:col-span-2">
          <Skeleton className="mb-4 h-5 w-60 max-w-full rounded-[var(--radius-4)]" />

          {/* Mobile (< 640px): khớp 1:1 danh sách thanh ngang gọn gàng */}
          <ul className="space-y-3 sm:hidden" aria-hidden="true">
            {MOBILE_BAR_ROWS.map((row, idx) => (
              <li key={idx} className="space-y-1">
                <div className="flex h-[21px] items-center justify-between gap-2">
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${row.labelPct}%` }}
                  />
                  <Skeleton className="h-3.5 w-7 shrink-0 rounded-[var(--radius-4)]" />
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <Skeleton
                    className="h-full rounded-full"
                    style={{ width: `${row.barPct}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet & Desktop (>= 640px): khớp 1:1 Recharts BarChart h-[340px], YAxis 186px, barSize 14px */}
          <div className="hidden h-[340px] flex-col justify-between pb-1 pt-1 sm:flex" aria-hidden="true">
            <div className="flex flex-1 flex-col justify-between border-b border-[var(--border)] pb-2">
              {DESKTOP_BAR_ROWS.map((row, idx) => (
                <div key={idx} className="flex items-center">
                  <div className="flex w-[186px] shrink-0 justify-end pr-2.5">
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: row.labelPx }}
                    />
                  </div>
                  <div className="flex flex-1 items-center border-l border-[var(--border)] pl-2 pr-4">
                    <Skeleton
                      className="h-[14px] rounded-l-none rounded-r-[var(--radius-seg-inner)]"
                      style={{ width: `${row.barPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pl-[186px] pr-4 pt-2">
              {[18, 22, 22, 22, 24].map((w, idx) => (
                <Skeleton key={idx} className="h-3 rounded-[var(--radius-4)]" style={{ width: w }} />
              ))}
            </div>
          </div>
        </div>

        <div className="mac-card flex min-w-0 flex-col overflow-hidden p-4 sm:p-5">
          <Skeleton className="mb-4 h-5 w-40 max-w-full rounded-[var(--radius-4)]" />
          <div className="flex h-56 items-center justify-center" aria-hidden="true">
            <div className="relative flex h-[156px] w-[156px] items-center justify-center">
              <Skeleton className="h-[156px] w-[156px] rounded-full" />
              <div className="absolute h-[96px] w-[96px] rounded-full bg-[var(--bg-surface)]" />
            </div>
          </div>
          <ul className="mt-2 space-y-1.5" aria-hidden="true">
            {DONUT_LEGEND_ROWS.map((pct, idx) => (
              <li key={idx} className="flex h-[21px] items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-[var(--radius-2)]" />
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mobile (< 768px): nút mở rộng Chi tiết cấu hình (khớp 1:1 min-h-[44px]) */}
      <div className="md:hidden" aria-hidden="true">
        <div className="mac-card flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2.5">
          <Skeleton className="h-3.5 w-60 max-w-[82%] rounded-[var(--radius-4)]" />
          <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
        </div>
      </div>

      {/* Desktop & Tablet (>= 768px): 3 thẻ cấu hình chi tiết (CPU, RAM & Thời gian sử dụng, Hệ điều hành) */}
      <div className="hidden grid-cols-1 gap-4 md:grid md:grid-cols-3" aria-hidden="true">
        {/* Card 1: CPU */}
        <div className="mac-card min-w-0 p-5">
          <div className="mb-3 flex h-[18px] items-center">
            <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
          </div>
          <ul className="space-y-2">
            {[74, 62, 54, 46].map((pct, rowIdx) => (
              <li key={rowIdx} className="flex h-[21px] items-center justify-between gap-2">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${pct}%` }}
                />
                <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              </li>
            ))}
          </ul>
        </div>

        {/* Card 2: RAM & Thời gian sử dụng (2 nhóm danh sách) */}
        <div className="mac-card min-w-0 p-5">
          <div className="mb-3 flex h-[18px] items-center">
            <Skeleton className="h-3.5 w-40 max-w-full rounded-[var(--radius-4)]" />
          </div>
          <ul className="space-y-1.5">
            {[56, 64, 48].map((pct, rowIdx) => (
              <li key={rowIdx} className="flex h-[21px] items-center justify-between gap-2">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${pct}%` }}
                />
                <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              </li>
            ))}
          </ul>
          <ul className="mt-3 space-y-1">
            {[62, 54].map((pct, rowIdx) => (
              <li key={rowIdx} className="flex h-[21px] items-center justify-between gap-2">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${pct}%` }}
                />
                <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              </li>
            ))}
          </ul>
        </div>

        {/* Card 3: Hệ điều hành */}
        <div className="mac-card min-w-0 p-5">
          <div className="mb-3 flex h-[18px] items-center">
            <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
          </div>
          <ul className="space-y-2">
            {[70, 56, 60, 44].map((pct, rowIdx) => (
              <li key={rowIdx} className="flex h-[21px] items-center justify-between gap-2">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${pct}%` }}
                />
                <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SkeletonRegion>
  );
}
