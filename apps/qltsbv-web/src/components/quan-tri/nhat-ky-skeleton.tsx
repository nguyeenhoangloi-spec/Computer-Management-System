'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  SearchInputSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const NHAT_KY_ACTION_WIDTHS = [68, 56, 74, 62, 70, 58] as const;
const NHAT_KY_OBJECT_WIDTHS = [52, 64, 48, 58, 54, 60] as const;
const NHAT_KY_META_WIDTHS = [62, 68, 60, 66, 64, 58] as const;

const NHAT_KY_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  {
    size: 164,
    pinned: 'left',
    variant: 'date',
    headerWidth: '72px',
  },
  {
    size: 172,
    variant: 'primary',
    headerWidth: '104px',
  },
  {
    size: 224,
    variant: 'text',
    headerWidth: '82px',
  },
  {
    size: 204,
    variant: 'text',
    headerWidth: '78px',
  },
  {
    size: 136,
    headerWidth: '64px',
    renderCell: () => <Skeleton className="h-6 w-[86px] rounded-full" />,
  },
  {
    size: 224,
    variant: 'mono',
    headerWidth: '124px',
  },
  {
    size: 108,
    pinned: 'right',
    align: 'right',
    hasHeaderIcon: true,
    hasHeaderMenu: false,
    headerWidth: '58px',
    renderCell: () => (
      <div className="flex items-center justify-end">
        <span className="inline-flex h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] shrink-0 items-center justify-center">
          <Skeleton className="h-4 w-4 rounded-[var(--radius-4)]" />
        </span>
      </div>
    ),
  },
];

/**
 * Khung skeleton bảng & danh sách cho `/quan-tri/nhat-ky`:
 * - Desktop (`>= 768px`): khớp 1:1 `NocoDataGrid` 8 cột (STT expand 88px + Thời gian + Người thực hiện + Hành động + Đối tượng + Kết quả + Địa chỉ IP / Mã tra cứu + Chi tiết).
 * - Mobile (`< 768px`): khớp 1:1 thẻ `.tg-list-card` (chấm trạng thái 8px + hành động + đối tượng thụt `pl-4` + người thực hiện · thời gian + mũi tên phải) và thanh phân trang flush.
 */
export function NhatKyDataSkeleton({
  treHienThi = true,
  desktopRows = 14,
  mobileRows = 7,
}: {
  treHienThi?: boolean;
  desktopRows?: number;
  mobileRows?: number;
}) {
  return (
    <>
      <DataTableSkeleton
        columns={NHAT_KY_TABLE_COLUMNS}
        rows={desktopRows}
        hasIndexGutter
        selectable={false}
        hasExpand
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
        ariaLabel="Đang tải nhật ký hoạt động"
        className="hidden md:flex"
      />
      <MobileListSkeleton
        rows={mobileRows}
        density="compact"
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải nhật ký hoạt động"
        className="md:hidden"
        renderRow={(rowIdx) => (
          <div className="flex w-full items-center gap-3">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex h-[21px] items-center gap-2">
                <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                <Skeleton
                  className="h-4 rounded-[var(--radius-4)]"
                  style={{
                    width: `${NHAT_KY_ACTION_WIDTHS[rowIdx % NHAT_KY_ACTION_WIDTHS.length]}%`,
                  }}
                />
              </div>
              <div className="flex h-[18px] items-center pl-4">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{
                    width: `${NHAT_KY_OBJECT_WIDTHS[rowIdx % NHAT_KY_OBJECT_WIDTHS.length]}%`,
                  }}
                />
              </div>
              <div className="flex h-[17px] items-center pl-4">
                <Skeleton
                  className="h-3 rounded-[var(--radius-4)]"
                  style={{
                    width: `${NHAT_KY_META_WIDTHS[rowIdx % NHAT_KY_META_WIDTHS.length]}%`,
                  }}
                />
              </div>
            </div>
            <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
          </div>
        )}
      />
    </>
  );
}

/**
 * Fallback cấp trang cho `/quan-tri/nhat-ky`.
 */
export function NhatKyPageSkeleton({
  treHienThi = false,
}: {
  treHienThi?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      className={cn(
        treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
        'flex flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]',
      )}
    >
      <div className="flex min-h-[20px] items-center justify-between gap-2 px-1 md:hidden">
        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
      </div>

      <div className="hidden min-h-9 shrink-0 items-center lg:flex">
        <Skeleton className="h-7 w-48 rounded-[var(--radius-6)]" />
      </div>

      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block">
        <SearchInputSkeleton placeholderWidth={198} />
      </div>

      <NhatKyDataSkeleton treHienThi={treHienThi} />
    </div>
  );
}
