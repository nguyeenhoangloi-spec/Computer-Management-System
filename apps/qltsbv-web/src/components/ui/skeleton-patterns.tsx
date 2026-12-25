'use client';

import * as React from 'react';
import { DataTableFooter } from '@/components/ui/data-table';
import { Skeleton } from '@/components/ui/empty-error-state';
import { cn } from '@/lib/utils';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

export type DataTableSkeletonCellVariant =
  | 'code'
  | 'primary'
  | 'primary-sub'
  | 'text'
  | 'badge'
  | 'number'
  | 'avatar-text'
  | 'icon-text'
  | 'actions'
  | 'checkbox'
  | 'date';

export interface DataTableSkeletonColumn {
  /** Độ rộng cột CSS (ví dụ '14%', '160px', 'minmax(180px, 1fr)'). Bỏ trống để co giãn đều */
  width?: string;
  /** Độ rộng thanh tiêu đề cột (ví dụ '62%') */
  headerWidth?: string;
  /** Dạng nội dung ô để mô phỏng đúng chiều cao & nhịp dòng của dữ liệu thực */
  variant?: DataTableSkeletonCellVariant;
  align?: 'left' | 'center' | 'right';
  /** Số nút icon cho variant='actions' (mặc định 2) */
  actionCount?: number;
}

const WIDTH_CYCLE_PRIMARY = [78, 64, 86, 58, 74, 82, 62, 70, 88, 66];
const WIDTH_CYCLE_SUB = [56, 48, 64, 44, 58, 52, 60, 46, 54, 50];
const WIDTH_CYCLE_TEXT = [72, 58, 80, 52, 68, 76, 60, 64, 74, 56];
const WIDTH_CYCLE_CODE = [68, 76, 62, 72, 66, 74, 60, 70, 64, 72];
const WIDTH_CYCLE_BADGE = [84, 96, 78, 92, 88, 80, 94, 86, 82, 90];

function pickWidth(cycle: readonly number[], rowIdx: number, colIdx: number): number {
  return cycle[(rowIdx + colIdx * 3) % cycle.length]!;
}

function renderSkeletonCellContent(
  col: DataTableSkeletonColumn,
  rowIdx: number,
  colIdx: number,
) {
  const variant = col.variant ?? 'text';

  switch (variant) {
    case 'code':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_CODE, rowIdx, colIdx)}%`, maxWidth: 112 }}
        />
      );
    case 'primary':
      return (
        <Skeleton
          className="h-4 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
        />
      );
    case 'primary-sub':
      return (
        <div className="flex w-full min-w-0 flex-col gap-1.5 py-0.5">
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
          />
          <Skeleton
            className="h-3 rounded-[var(--radius-4)]"
            style={{ width: `${pickWidth(WIDTH_CYCLE_SUB, rowIdx, colIdx)}%` }}
          />
        </div>
      );
    case 'avatar-text':
      return (
        <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_PRIMARY, rowIdx, colIdx)}%` }}
            />
            <Skeleton
              className="h-3 rounded-[var(--radius-4)]"
              style={{ width: `${pickWidth(WIDTH_CYCLE_SUB, rowIdx, colIdx)}%` }}
            />
          </div>
        </div>
      );
    case 'icon-text':
      return (
        <div className="flex w-full min-w-0 items-center gap-2">
          <Skeleton className="h-5 w-5 shrink-0 rounded-[var(--radius-4)]" />
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{ width: `${pickWidth(WIDTH_CYCLE_TEXT, rowIdx, colIdx)}%` }}
          />
        </div>
      );
    case 'badge':
      return (
        <Skeleton
          className="h-6 rounded-full"
          style={{ width: pickWidth(WIDTH_CYCLE_BADGE, rowIdx, colIdx) }}
        />
      );
    case 'number':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: 32 + ((rowIdx + colIdx) % 3) * 10 }}
        />
      );
    case 'date':
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: 92 + ((rowIdx + colIdx) % 2) * 18 }}
        />
      );
    case 'checkbox':
      return <Skeleton className="h-[18px] w-[18px] rounded-[var(--radius-checkbox)]" />;
    case 'actions': {
      const count = col.actionCount ?? 2;
      return (
        <div className="flex items-center justify-end gap-1.5">
          {Array.from({ length: count }).map((_, idx) => (
            <Skeleton key={idx} className="h-7 w-7 shrink-0 rounded-full" />
          ))}
        </div>
      );
    }
    case 'text':
    default:
      return (
        <Skeleton
          className="h-3.5 rounded-[var(--radius-4)]"
          style={{ width: `${pickWidth(WIDTH_CYCLE_TEXT, rowIdx, colIdx)}%` }}
        />
      );
  }
}

/**
 * Khung skeleton bảng chuẩn NocoDB / DataTableCard khớp 1:1 bề ngang full-bleed,
 * chiều cao tiêu đề, mật độ dòng người dùng đang chọn và thanh phân trang dưới chân
 * để triệt tiêu nhảy bố cục (Layout Shift) khi dữ liệu API tải xong.
 */
export function DataTableSkeleton({
  columns,
  rows = 10,
  hasIndexGutter = true,
  hasFooter = true,
  fullBleed = true,
  ariaLabel = 'Đang tải bảng dữ liệu',
  className,
}: {
  columns: ReadonlyArray<DataTableSkeletonColumn>;
  rows?: number;
  /** Hiển thị cột STT bên trái khớp `createNocoIndexColumn` */
  hasIndexGutter?: boolean;
  /** Hiển thị thanh phân trang giả bên dưới khớp `DataTablePagination` */
  hasFooter?: boolean;
  fullBleed?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const matDoBang = useGiaoDienStore((s) => s.matDoBang);
  const rowHeightAttr =
    matDoBang === 'chat' ? 'short' : matDoBang === 'thoang' ? 'tall' : 'medium';

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
      className={cn(
        'mac-skeleton-delayed flex min-h-0 flex-1 flex-col',
        fullBleed && 'noco-grid-full',
        className,
      )}
    >
      <div className="noco-grid-frame flex min-h-0 flex-1 flex-col">
        <div className="mac-scroll-clean relative min-h-0 flex-1 overflow-hidden">
          <table
            aria-hidden="true"
            data-row-height={rowHeightAttr}
            className="noco-grid-table w-full text-left"
          >
            <colgroup>
              {hasIndexGutter ? <col style={{ width: '56px' }} /> : null}
              {columns.map((col, idx) => (
                <col key={idx} style={col.width ? { width: col.width } : undefined} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {hasIndexGutter ? (
                  <th data-gutter="true" className="px-2">
                    <div className="flex items-center justify-center">
                      <Skeleton className="h-3.5 w-4 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                ) : null}
                {columns.map((col, idx) => (
                  <th key={idx} className="px-3">
                    <div
                      className={cn(
                        'flex items-center gap-1.5',
                        col.align === 'right' && 'justify-end',
                        col.align === 'center' && 'justify-center',
                      )}
                    >
                      {col.variant !== 'checkbox' && col.variant !== 'actions' ? (
                        <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-[var(--radius-4)]" />
                      ) : null}
                      <Skeleton
                        className="h-3.5 rounded-[var(--radius-4)]"
                        style={{
                          width:
                            col.headerWidth ??
                            (col.variant === 'checkbox'
                              ? '44px'
                              : col.variant === 'actions'
                                ? '56px'
                                : '62%'),
                          maxWidth: 120,
                        }}
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows }).map((_, rowIdx) => (
                <tr key={rowIdx}>
                  {hasIndexGutter ? (
                    <td data-gutter="true" className="p-0">
                      <div className="noco-grid-cell-inner flex w-full items-center justify-center">
                        <Skeleton className="h-3 w-4 rounded-[var(--radius-4)]" />
                      </div>
                    </td>
                  ) : null}
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className="p-0">
                      <div
                        className={cn(
                          'noco-grid-cell-inner flex w-full min-w-0 items-center',
                          col.align === 'right' && 'justify-end',
                          col.align === 'center' && 'justify-center',
                        )}
                      >
                        {renderSkeletonCellContent(col, rowIdx, colIdx)}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {hasFooter ? (
        <div className="shrink-0">
          <DataTableFooter className="mt-auto shrink-0">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-24 rounded-[var(--radius-4)]" />
              <Skeleton className="h-7 w-7 rounded-full" />
              <span
                aria-hidden="true"
                className="mx-1 hidden h-3.5 w-px bg-[var(--border)] sm:inline-block"
              />
              <Skeleton className="hidden h-7 w-20 rounded-full sm:block" />
              <Skeleton className="hidden h-7 w-16 rounded-full sm:block" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </DataTableFooter>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Khung skeleton danh sách gọn cho Mobile (`tg-list-card`) khớp chiều cao & nhịp icon/chữ thực tế.
 */
export function MobileListSkeleton({
  rows = 6,
  leading = 'square',
  lines = 2,
  trailing = 'chevron',
  className,
}: {
  rows?: number;
  leading?: 'none' | 'square' | 'circle' | 'sm-circle';
  lines?: 2 | 3;
  trailing?: 'none' | 'chevron' | 'badge' | 'icon' | 'two-icons';
  className?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải danh sách"
      className={cn('mac-skeleton-delayed tg-list-card', className)}
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
        >
          {leading === 'square' ? (
            <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
          ) : leading === 'circle' ? (
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          ) : leading === 'sm-circle' ? (
            <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
          ) : null}

          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton
              className="h-4 rounded-[var(--radius-4)]"
              style={{ width: `${WIDTH_CYCLE_PRIMARY[i % WIDTH_CYCLE_PRIMARY.length]}%` }}
            />
            <Skeleton
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: `${WIDTH_CYCLE_TEXT[(i + 2) % WIDTH_CYCLE_TEXT.length]}%` }}
            />
            {lines === 3 ? (
              <Skeleton
                className="h-3 rounded-[var(--radius-4)]"
                style={{ width: `${WIDTH_CYCLE_SUB[(i + 1) % WIDTH_CYCLE_SUB.length]}%` }}
              />
            ) : null}
          </div>

          {trailing === 'chevron' ? (
            <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
          ) : trailing === 'badge' ? (
            <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
          ) : trailing === 'icon' ? (
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          ) : trailing === 'two-icons' ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-6 w-6 rounded-full" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const DEFAULT_PAGE_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  { width: '13%', variant: 'code' },
  { width: '28%', variant: 'primary-sub' },
  { width: '21%', variant: 'text' },
  { width: '16%', variant: 'text' },
  { width: '12%', variant: 'badge' },
  { width: '10%', variant: 'actions', align: 'right' },
];

/**
 * Fallback chuẩn cho `<Suspense>` cấp trang — thay thế các khối `<Skeleton className="h-96 w-full" />`
 * đơn điệu bằng đúng cấu trúc thanh tiêu đề + công cụ + bảng/thẻ thực tế.
 */
export function PageSuspenseSkeleton({
  variant = 'table',
  className,
}: {
  variant?: 'table' | 'dashboard' | 'profile' | 'cards';
  className?: string;
}) {
  if (variant === 'dashboard') {
    return (
      <div
        aria-busy="true"
        className={cn('mac-skeleton-delayed flex min-h-0 flex-1 flex-col gap-4 sm:gap-5', className)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-36 rounded-[var(--radius-6)]" />
            <Skeleton className="h-9 w-[280px] max-w-full rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="apple-store-card flex h-[104px] flex-col justify-between p-4 sm:h-[116px] sm:p-5"
            >
              <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              <Skeleton className="h-7 w-20 rounded-[var(--radius-6)]" />
              <Skeleton className="h-3 w-28 rounded-[var(--radius-4)]" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:gap-4 xl:grid-cols-3">
          <div className="mac-card flex h-[280px] flex-col justify-between p-4 sm:h-[404px] sm:p-5 xl:col-span-2">
            <Skeleton className="h-5 w-52 rounded-[var(--radius-4)]" />
            <div className="mt-4 flex flex-1 flex-col justify-between gap-2.5 py-1">
              {[88, 72, 66, 54, 48, 40, 32].map((w, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)] sm:w-40" />
                  <Skeleton className="h-3.5 rounded-r-full" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="mac-card flex h-[340px] flex-col justify-between p-4 sm:h-[404px] sm:p-5">
            <Skeleton className="h-5 w-40 rounded-[var(--radius-4)]" />
            <div className="flex flex-1 items-center justify-center">
              <div className="relative flex h-40 w-40 items-center justify-center">
                <Skeleton className="h-40 w-40 rounded-full" />
                <div
                  aria-hidden="true"
                  className="absolute h-24 w-24 rounded-full bg-[var(--bg-surface)]"
                />
              </div>
            </div>
            <div className="space-y-2">
              {[72, 58, 46].map((w, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
                  <Skeleton className="h-3.5 w-8 rounded-[var(--radius-4)]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'profile') {
    return (
      <div aria-busy="true" className={cn('mac-skeleton-delayed space-y-5', className)}>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-8 w-44 rounded-[var(--radius-6)]" />
          <Skeleton className="h-9 w-64 max-w-full rounded-full" />
        </div>
        <div className="mac-card space-y-4 p-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-64 max-w-full" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-10 w-full rounded-[var(--radius-field)]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div aria-busy="true" className={cn('mac-skeleton-delayed space-y-4', className)}>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-8 w-44 rounded-[var(--radius-6)]" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="mac-card space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      className={cn('mac-skeleton-delayed flex min-h-0 flex-1 flex-col gap-3.5', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-8 w-44 rounded-[var(--radius-6)]" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
      </div>
      <div className="hidden items-center justify-between gap-2 md:flex">
        <Skeleton className="h-9 w-full max-w-[320px] rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>
      <DataTableSkeleton
        columns={DEFAULT_PAGE_TABLE_COLUMNS}
        rows={8}
        className="hidden md:flex"
      />
      <MobileListSkeleton rows={6} className="md:hidden" />
    </div>
  );
}
