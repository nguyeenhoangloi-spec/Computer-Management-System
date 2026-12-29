'use client';

import type {
  ColumnPinningState,
  ColumnSizingState,
  VisibilityState,
} from '@tanstack/react-table';
import { Skeleton } from '@/components/ui/empty-error-state';
import type { NocoRowHeight } from '@/components/ui/noco-data-grid';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  SkeletonRegion,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';

interface TaiSanColumnSpec {
  id: string;
  size: number;
  variant: DataTableSkeletonColumn['variant'];
  headerWidth?: string;
  align?: DataTableSkeletonColumn['align'];
}

const TAI_SAN_COLUMN_SPECS: readonly TaiSanColumnSpec[] = [
  { id: 'maTaiSan', size: 156, variant: 'code', headerWidth: '72px' },
  { id: 'tenTaiSan', size: 224, variant: 'primary', headerWidth: '78px' },
  { id: 'nhomTaiSan', size: 168, variant: 'text', headerWidth: '88px' },
  { id: 'khoaPhong', size: 210, variant: 'text', headerWidth: '78px' },
  { id: 'nguoiSuDung', size: 174, variant: 'text', headerWidth: '94px' },
  { id: 'hanBaoHanh', size: 164, variant: 'date', headerWidth: '90px' },
  { id: 'trangThai', size: 154, variant: 'badge', headerWidth: '72px' },
  { id: 'thaoTac', size: 112, variant: 'actions', headerWidth: '56px', align: 'right' },
];

const DEFAULT_PINNING_TAI_SAN: ColumnPinningState = {
  left: ['__noco_index__', 'maTaiSan'],
  right: ['thaoTac'],
};

const MOBILE_TITLE_WIDTHS = [78, 64, 84, 60, 72, 68, 76, 62] as const;
const MOBILE_CODE_WIDTHS = [74, 70, 78, 66, 72, 76, 68, 74] as const;
const MOBILE_DEPT_WIDTHS = [48, 56, 44, 52, 46, 54, 42, 50] as const;

export function taoCotSkeletonTaiSan({
  columnVisibility = {},
  columnPinning = DEFAULT_PINNING_TAI_SAN,
  columnSizing = {},
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
} = {}): DataTableSkeletonColumn[] {
  const leftPinned = new Set(columnPinning.left ?? []);
  const rightPinned = new Set(columnPinning.right ?? []);

  const visibleSpecs = TAI_SAN_COLUMN_SPECS.filter(
    (spec) => columnVisibility[spec.id] !== false,
  );

  const orderedSpecs = [
    ...visibleSpecs.filter((s) => leftPinned.has(s.id)),
    ...visibleSpecs.filter((s) => !leftPinned.has(s.id) && !rightPinned.has(s.id)),
    ...visibleSpecs.filter((s) => rightPinned.has(s.id)),
  ];

  return orderedSpecs.map((spec) => ({
    size: columnSizing[spec.id] ?? spec.size,
    pinned: leftPinned.has(spec.id)
      ? 'left'
      : rightPinned.has(spec.id)
        ? 'right'
        : undefined,
    variant: spec.variant,
    headerWidth: spec.headerWidth,
    align: spec.align,
    ...(spec.variant === 'actions' ? { actionCount: 1, hasHeaderIcon: true } : {}),
  }));
}

function renderTaiSanMobileRow(rowIdx: number) {
  const titleW = MOBILE_TITLE_WIDTHS[rowIdx % MOBILE_TITLE_WIDTHS.length]!;
  const codeW = MOBILE_CODE_WIDTHS[rowIdx % MOBILE_CODE_WIDTHS.length]!;
  const deptW = MOBILE_DEPT_WIDTHS[rowIdx % MOBILE_DEPT_WIDTHS.length]!;

  return (
    <div className="flex w-full min-w-0 items-center gap-3.5">
      <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex h-[21px] items-center">
          <Skeleton
            className="h-4 rounded-[var(--radius-4)]"
            style={{ width: `${titleW}%` }}
          />
        </div>
        <div className="flex h-[19px] min-w-0 items-center gap-1.5 overflow-hidden">
          <Skeleton
            className="h-3.5 shrink-0 rounded-[var(--radius-4)]"
            style={{ width: codeW }}
          />
          <div className="min-w-0 flex-1">
            <Skeleton
              className="h-3.5 rounded-[var(--radius-4)]"
              style={{ width: `${deptW + 24}%` }}
            />
          </div>
        </div>
      </div>
      <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
    </div>
  );
}

/**
 * Skeleton danh sách tất cả tài sản (`/tai-san`) khớp 1:1 Desktop (`NocoDataGrid` 8 cột + STT gutter 88px)
 * và Mobile (`tg-list-card` 2 dòng + thanh phân trang `flush`).
 */
export function TaiSanListSkeleton({
  columnVisibility,
  columnPinning,
  columnSizing,
  rowHeight,
  treHienThi = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  rowHeight?: NocoRowHeight;
  treHienThi?: boolean;
}) {
  const columns = taoCotSkeletonTaiSan({
    columnVisibility,
    columnPinning,
    columnSizing,
  });

  return (
    <>
      <DataTableSkeleton
        columns={columns}
        rows={12}
        hasIndexGutter
        hasExpand
        selectable={false}
        rowHeight={rowHeight}
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
        ariaLabel="Đang tải danh sách tài sản"
        className="hidden md:flex"
      />
      <MobileListSkeleton
        rows={8}
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách tài sản"
        renderRow={renderTaiSanMobileRow}
        className="md:hidden"
      />
    </>
  );
}

/**
 * Fallback cấp trang cho `BaoVeTrang` của `/tai-san` (hiện ngay ở frame 0, 0px nhảy bố cục).
 */
export function TaiSanPageSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang tất cả tài sản"
      className="flex flex-col gap-3 sm:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]"
    >
      <div className="flex h-[21px] items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
      </div>

      <div className="hidden lg:flex lg:min-h-9 lg:shrink-0 lg:items-center" aria-hidden="true">
        <Skeleton className="h-8 w-40 rounded-[var(--radius-6)]" />
      </div>

      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-[var(--control-h-toolbar)] w-full max-w-[var(--control-w-search)] rounded-full" />
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
        </div>
      </div>

      <TaiSanListSkeleton treHienThi={false} />
    </SkeletonRegion>
  );
}
