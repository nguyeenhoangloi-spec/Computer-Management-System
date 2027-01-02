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
  SearchInputSkeleton,
  SkeletonRegion,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';

interface MayTinhColumnSpec {
  id: string;
  size: number;
  variant: DataTableSkeletonColumn['variant'];
  headerWidth?: string;
  align?: DataTableSkeletonColumn['align'];
}

const MAY_TINH_COLUMN_SPECS: readonly MayTinhColumnSpec[] = [
  { id: 'maTaiSan', size: 156, variant: 'code', headerWidth: '72px' },
  { id: 'tenMay', size: 210, variant: 'primary-sub', headerWidth: '88px' },
  { id: 'cpu', size: 210, variant: 'text', headerWidth: '34px' },
  { id: 'ramGb', size: 108, variant: 'number', headerWidth: '36px' },
  { id: 'tomTatOCung', size: 156, variant: 'text', headerWidth: '52px' },
  { id: 'heDieuHanh', size: 164, variant: 'text', headerWidth: '86px' },
  { id: 'ipChinh', size: 138, variant: 'mono', headerWidth: '24px' },
  { id: 'tenKhoaPhong', size: 210, variant: 'text', headerWidth: '78px' },
  { id: 'nguoiSuDung', size: 168, variant: 'text', headerWidth: '94px' },
  { id: 'trangThai', size: 150, variant: 'badge', headerWidth: '72px' },
  { id: 'ngayCapNhat', size: 168, variant: 'date', headerWidth: '104px' },
  { id: 'thaoTac', size: 140, variant: 'actions', headerWidth: '56px', align: 'right' },
];

const DEFAULT_VISIBILITY_MAY_TINH: VisibilityState = {
  heDieuHanh: false,
  nguoiSuDung: false,
  ngayCapNhat: false,
};

const DEFAULT_PINNING_MAY_TINH: ColumnPinningState = {
  left: ['__noco_index__', 'maTaiSan'],
  right: ['thaoTac'],
};

const MOBILE_TITLE_WIDTHS = [74, 62, 82, 58, 76, 66, 70, 60] as const;
const MOBILE_CODE_WIDTHS = [72, 68, 76, 64, 72, 70, 66, 74] as const;
const MOBILE_DEPT_WIDTHS = [46, 54, 42, 58, 48, 52, 44, 56] as const;

export function taoCotSkeletonMayTinh({
  columnVisibility = DEFAULT_VISIBILITY_MAY_TINH,
  columnPinning = DEFAULT_PINNING_MAY_TINH,
  columnSizing = {},
  actionCount = 3,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  actionCount?: number;
} = {}): DataTableSkeletonColumn[] {
  const leftPinned = new Set(columnPinning.left ?? []);
  const rightPinned = new Set(columnPinning.right ?? []);

  const visibleSpecs = MAY_TINH_COLUMN_SPECS.filter(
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
    ...(spec.variant === 'actions' ? { actionCount, hasHeaderIcon: true } : {}),
  }));
}

function renderMayTinhMobileRow(rowIdx: number) {
  const titleW = MOBILE_TITLE_WIDTHS[rowIdx % MOBILE_TITLE_WIDTHS.length]!;
  const codeW = MOBILE_CODE_WIDTHS[rowIdx % MOBILE_CODE_WIDTHS.length]!;
  const deptW = MOBILE_DEPT_WIDTHS[rowIdx % MOBILE_DEPT_WIDTHS.length]!;

  return (
    <div className="flex w-full min-w-0 items-center gap-3.5">
      <Skeleton className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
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
 * Skeleton danh sách máy tính cho trạng thái `listQuery.isLoading` ở cả Desktop (`NocoDataGrid`) và Mobile (`tg-list-card` + phân trang).
 */
export function MayTinhListSkeleton({
  columnVisibility,
  columnPinning,
  columnSizing,
  rowHeight,
  selectable = true,
  actionCount = 3,
  treHienThi = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  rowHeight?: NocoRowHeight;
  selectable?: boolean;
  actionCount?: number;
  treHienThi?: boolean;
}) {
  const columns = taoCotSkeletonMayTinh({
    columnVisibility,
    columnPinning,
    columnSizing,
    actionCount,
  });

  return (
    <>
      <DataTableSkeleton
        columns={columns}
        rows={14}
        hasIndexGutter
        hasExpand
        selectable={selectable}
        rowHeight={rowHeight}
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-290px)] lg:max-h-none"
        ariaLabel="Đang tải danh sách máy tính"
        className="hidden md:flex"
      />
      <MobileListSkeleton
        rows={8}
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách máy tính"
        renderRow={renderMayTinhMobileRow}
        className="khong-in md:hidden"
      />
    </>
  );
}

/**
 * Fallback `<Suspense>` chuyên biệt cho trang `/may-tinh`:
 * Khớp 1:1 khung `lg:h-[calc(100dvh-84px)]`, hàng tóm tắt Mobile, `PageHeader` Desktop,
 * `TableToolbar` (`MacSearchInput` 350px + nút Bộ lọc tròn 40px) và lưới 9 cột dữ liệu.
 */
export function MayTinhPageSuspenseSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang danh sách máy tính"
      className="vung-in-ngang flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]"
    >
      {/* Mobile (< 768px): dòng tóm tắt 1 hàng + nút Thao tác (khớp chính xác 28px để mList y=112px 0px CLS) */}
      <div className="flex min-h-[28px] items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>

      {/* Desktop & Tablet (>= 768px): PageHeader */}
      <div className="hidden min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 md:flex" aria-hidden="true">
        <Skeleton className="hidden h-8 w-28 rounded-[var(--radius-6)] lg:block" />
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-auto">
          <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
            <Skeleton className="h-3.5 w-3.5 rounded-full" />
            <Skeleton className="hidden h-3.5 w-14 rounded-[var(--radius-4)] sm:block" />
          </span>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[140px] rounded-full" />
        </div>
      </div>

      {/* Desktop & Tablet (>= 768px): TableToolbar */}
      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <SearchInputSkeleton placeholderWidth={172} />
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
        </div>
      </div>

      <MayTinhListSkeleton treHienThi={false} />
    </SkeletonRegion>
  );
}
