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

interface ThietBiColumnSpec {
  id: string;
  size: number;
  variant: DataTableSkeletonColumn['variant'];
  headerWidth?: string;
  align?: DataTableSkeletonColumn['align'];
}

const THIET_BI_COLUMN_SPECS: readonly ThietBiColumnSpec[] = [
  { id: 'tenThietBi', size: 240, variant: 'primary', headerWidth: '84px' },
  { id: 'model', size: 196, variant: 'text', headerWidth: '112px' },
  { id: 'serialNumber', size: 148, variant: 'code', headerWidth: '64px' },
  { id: 'hangSanXuat', size: 172, variant: 'text', headerWidth: '94px' },
  { id: 'xuatXu', size: 128, variant: 'text', headerWidth: '52px' },
  { id: 'namSanXuat', size: 164, variant: 'number', headerWidth: '88px', align: 'center' },
  { id: 'soLuongBanGiao', size: 196, variant: 'number', headerWidth: '114px', align: 'center' },
  { id: 'soLuongThucTe', size: 184, variant: 'number', headerWidth: '104px', align: 'center' },
  { id: 'soLuongHong', size: 168, variant: 'number', headerWidth: '92px', align: 'center' },
  { id: 'soLuongDangMuon', size: 164, variant: 'badge', headerWidth: '96px', align: 'center' },
  { id: 'tanSuatSuDung', size: 186, variant: 'badge', headerWidth: '108px' },
  { id: 'nguoiPhuTrach', size: 224, variant: 'text', headerWidth: '120px' },
  { id: 'ghiChu', size: 196, variant: 'text', headerWidth: '56px' },
  { id: 'thaoTac', size: 144, variant: 'actions', headerWidth: '56px', align: 'right' },
];

const PHIEU_MUON_COLUMN_SPECS: readonly ThietBiColumnSpec[] = [
  { id: 'tenThietBi', size: 210, variant: 'primary', headerWidth: '96px' },
  { id: 'soLuong', size: 128, variant: 'number', headerWidth: '60px', align: 'center' },
  { id: 'donViMuon', size: 200, variant: 'text', headerWidth: '104px' },
  { id: 'thoiGian', size: 194, variant: 'text', headerWidth: '112px' },
  { id: 'trangThai', size: 166, variant: 'badge', headerWidth: '68px' },
  { id: 'ghiChu', size: 184, variant: 'text', headerWidth: '52px' },
  { id: 'thaoTac', size: 132, variant: 'actions', headerWidth: '56px', align: 'right' },
];

const DEFAULT_PINNING_PHIEU_MUON: ColumnPinningState = {
  left: ['__noco_index__', 'tenThietBi'],
  right: ['thaoTac'],
};

const DEFAULT_PINNING_THIET_BI: ColumnPinningState = {
  left: ['__noco_index__', 'tenThietBi'],
  right: ['thaoTac'],
};

const MOBILE_DEVICE_ROWS = [
  { namePct: 68, twoLineName: false, hasModel: false, qtyW: 72, ownerPct: 44 },
  { namePct: 64, twoLineName: false, hasModel: false, qtyW: 70, ownerPct: 44 },
  { namePct: 82, twoLineName: false, hasModel: false, qtyW: 70, ownerPct: 44 },
  { namePct: 72, twoLineName: true, hasModel: true, qtyW: 70, ownerPct: 44 },
  { namePct: 76, twoLineName: false, hasModel: false, qtyW: 70, ownerPct: 44 },
  { namePct: 74, twoLineName: true, hasModel: true, qtyW: 70, ownerPct: 44 },
  { namePct: 68, twoLineName: false, hasModel: false, qtyW: 70, ownerPct: 44 },
] as const;

export function taoCotSkeletonThietBiCntt({
  columnVisibility = {},
  columnPinning = DEFAULT_PINNING_THIET_BI,
  columnSizing = {},
  coQuyenQuanLy = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  coQuyenQuanLy?: boolean;
} = {}): DataTableSkeletonColumn[] {
  const leftPinned = new Set(columnPinning.left ?? []);
  const rightPinned = new Set(columnPinning.right ?? []);

  const visibleSpecs = THIET_BI_COLUMN_SPECS.filter((spec) => {
    if (spec.id === 'thaoTac' && !coQuyenQuanLy) return false;
    return columnVisibility[spec.id] !== false;
  });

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
    ...(spec.variant === 'actions' ? { actionCount: 3, hasHeaderIcon: true } : {}),
  }));
}

export function taoCotSkeletonPhieuMuonThietBi({
  columnVisibility = {},
  columnPinning = DEFAULT_PINNING_PHIEU_MUON,
  columnSizing = {},
  coQuyenQuanLy = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  coQuyenQuanLy?: boolean;
} = {}): DataTableSkeletonColumn[] {
  const leftPinned = new Set(columnPinning.left ?? []);
  const rightPinned = new Set(columnPinning.right ?? []);

  const visibleSpecs = PHIEU_MUON_COLUMN_SPECS.filter((spec) => {
    if (spec.id === 'thaoTac' && !coQuyenQuanLy) return false;
    return columnVisibility[spec.id] !== false;
  });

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
    ...(spec.variant === 'actions' ? { actionCount: 3, hasHeaderIcon: true } : {}),
  }));
}

/**
 * Skeleton danh mục thiết bị CNTT (`/thiet-bi-cntt`) khớp 1:1 Desktop (`NocoDataGrid` 12–13 cột + STT gutter)
 * và Mobile (`tg-list-card` 3 dòng + 2 nút sửa/xóa `44×44` khi có quyền quản lý + phân trang `flush`).
 */
export function ThietBiCnttListSkeleton({
  columnVisibility,
  columnPinning,
  columnSizing,
  rowHeight,
  coQuyenQuanLy = true,
  treHienThi = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  rowHeight?: NocoRowHeight;
  coQuyenQuanLy?: boolean;
  treHienThi?: boolean;
}) {
  const columns = taoCotSkeletonThietBiCntt({
    columnVisibility,
    columnPinning,
    columnSizing,
    coQuyenQuanLy,
  });

  return (
    <>
      <DataTableSkeleton
        columns={columns}
        rows={12}
        hasIndexGutter
        hasExpand={coQuyenQuanLy}
        selectable={false}
        rowHeight={rowHeight}
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-320px)] lg:max-h-none"
        ariaLabel="Đang tải danh mục thiết bị CNTT"
        className="khong-in hidden md:flex"
      />
      <MobileListSkeleton
        rows={7}
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh mục thiết bị CNTT"
        className="khong-in space-y-2.5 md:hidden"
        renderRow={(rowIdx) => {
          const row = MOBILE_DEVICE_ROWS[rowIdx % MOBILE_DEVICE_ROWS.length]!;
          return (
            <div className="flex w-full min-w-0 items-center gap-3.5">
              <Skeleton className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex h-[21px] items-center">
                  <Skeleton
                    className="h-4 rounded-[var(--radius-4)]"
                    style={{ width: `${row.namePct}%` }}
                  />
                </div>
                {row.twoLineName ? (
                  <div className="flex h-[20px] items-center">
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: `${Math.max(38, row.namePct - 20)}%` }}
                    />
                  </div>
                ) : null}
                {row.hasModel ? (
                  <div className="flex h-[18px] items-center">
                    <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                  </div>
                ) : null}
                <div className="flex h-[19px] min-w-0 items-center gap-1.5 overflow-hidden">
                  <Skeleton
                    className="h-3.5 max-w-[56%] shrink-0 rounded-[var(--radius-4)]"
                    style={{ width: row.qtyW }}
                  />
                  <div className="min-w-0 flex-1">
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: `${row.ownerPct + 24}%` }}
                    />
                  </div>
                </div>
              </div>
              {coQuyenQuanLy ? (
                <div className="-mr-2 flex shrink-0 items-center">
                  <span className="inline-flex h-11 w-11 items-center justify-center">
                    <Skeleton className="h-5 w-5 rounded-[var(--radius-4)]" />
                  </span>
                  <span className="inline-flex h-11 w-11 items-center justify-center">
                    <Skeleton className="h-5 w-5 rounded-[var(--radius-4)]" />
                  </span>
                </div>
              ) : null}
            </div>
          );
        }}
      />
    </>
  );
}

/**
 * Fallback cấp trang cho `BaoVeTrang` của `/thiet-bi-cntt` (Desktop: Header + 4 KPI 91px + Toolbar + Bảng 13 cột; Mobile: Tóm tắt + Thẻ 3 dòng).
 */
export function ThietBiCnttPageSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang thiết bị CNTT"
      className="vung-in-ngang flex flex-col gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[540px]"
    >
      {/* Mobile (< 768px): dòng tóm tắt + nút thao tác */}
      <div className="flex h-[21px] items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>

      {/* Desktop & Tablet (>= 768px): PageHeader */}
      <div className="hidden min-h-9 shrink-0 items-center justify-between gap-2 md:flex" aria-hidden="true">
        <Skeleton className="hidden h-8 w-44 rounded-[var(--radius-6)] lg:block" />
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-auto">
          <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
            <Skeleton className="h-3.5 w-3.5 rounded-full" />
            <Skeleton className="hidden h-3.5 w-14 rounded-[var(--radius-4)] sm:block" />
          </span>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[138px] rounded-full" />
        </div>
      </div>

      {/* Desktop & Tablet (>= 768px): 4 KPI Cards khớp chính xác 91px */}
      <div className="hidden shrink-0 grid-cols-2 gap-3 md:grid lg:grid-cols-4" aria-hidden="true">
        {[
          { labelW: 112, valW: 56 },
          { labelW: 84, valW: 96 },
          { labelW: 102, valW: 48 },
          { labelW: 86, valW: 48 },
        ].map((kpi, idx) => (
          <div
            key={idx}
            className="apple-store-card flex min-h-[88px] min-w-0 flex-col justify-between overflow-hidden px-4 py-3.5"
          >
            <div className="flex h-[21px] items-center">
              <Skeleton
                className="h-3.5 max-w-full rounded-[var(--radius-4)]"
                style={{ width: kpi.labelW }}
              />
            </div>
            <div className="mt-1.5 flex h-[36px] items-center">
              <Skeleton
                className="h-7 rounded-[var(--radius-6)]"
                style={{ width: kpi.valW }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop & Tablet (>= 768px): TableToolbar */}
      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <SearchInputSkeleton placeholderWidth={184} />
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
        </div>
      </div>

      <ThietBiCnttListSkeleton treHienThi={false} />
    </SkeletonRegion>
  );
}

/**
 * Skeleton danh sách phiếu cho mượn thiết bị CNTT (Desktop `NocoDataGrid` + Mobile `tg-list-card`).
 */
export function PhieuMuonThietBiListSkeleton({
  columnVisibility,
  columnPinning,
  columnSizing,
  rowHeight,
  coQuyenQuanLy = true,
  treHienThi = true,
}: {
  columnVisibility?: VisibilityState;
  columnPinning?: ColumnPinningState;
  columnSizing?: ColumnSizingState;
  rowHeight?: NocoRowHeight;
  coQuyenQuanLy?: boolean;
  treHienThi?: boolean;
}) {
  const columns = taoCotSkeletonPhieuMuonThietBi({
    columnVisibility,
    columnPinning,
    columnSizing,
    coQuyenQuanLy,
  });

  return (
    <>
      <DataTableSkeleton
        columns={columns}
        rows={8}
        hasIndexGutter
        hasExpand={coQuyenQuanLy}
        selectable={false}
        rowHeight={rowHeight}
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-320px)] lg:max-h-none"
        ariaLabel="Đang tải danh sách phiếu cho mượn thiết bị CNTT"
        className="khong-in hidden md:flex"
      />
      <MobileListSkeleton
        rows={6}
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách phiếu cho mượn thiết bị CNTT"
        className="khong-in space-y-2.5 md:hidden"
        renderRow={(rowIdx) => {
          const row = MOBILE_DEVICE_ROWS[rowIdx % MOBILE_DEVICE_ROWS.length]!;
          return (
            <div className="flex w-full min-w-0 items-center gap-3.5">
              <Skeleton className="h-9 w-9 shrink-0 rounded-[var(--radius-4)]" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton
                    className="h-4 rounded-[var(--radius-4)]"
                    style={{ width: `${row.namePct}%` }}
                  />
                  <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-36 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-44 rounded-[var(--radius-4)]" />
              </div>
              {coQuyenQuanLy ? (
                <div className="-mr-2 flex shrink-0 items-center">
                  <span className="inline-flex h-11 w-11 items-center justify-center">
                    <Skeleton className="h-5 w-5 rounded-[var(--radius-4)]" />
                  </span>
                </div>
              ) : null}
            </div>
          );
        }}
      />
    </>
  );
}
