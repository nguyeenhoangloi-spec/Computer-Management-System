'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  SearchInputSkeleton,
  SkeletonRegion,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const NGUOI_DUNG_USER_WIDTHS = [54, 62, 58, 60, 56] as const;
const NGUOI_DUNG_EMAIL_WIDTHS = [74, 78, 76, 80, 72] as const;
const NGUOI_DUNG_ROLE_PILL_WIDTHS = [132, 118, 118, 118, 118] as const;
const NGUOI_DUNG_MOBILE_NAME_WIDTHS = [58, 48, 52, 46, 54] as const;
const NGUOI_DUNG_MOBILE_META_WIDTHS = [72, 68, 76, 66, 70] as const;

const NGUOI_DUNG_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  {
    size: 224,
    pinned: 'left',
    headerWidth: '72px',
    renderCell: (rowIdx) => (
      <div className="flex w-full min-w-0 flex-col gap-0.5">
        <div className="flex h-[21px] items-center gap-1.5">
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{
              width: `${NGUOI_DUNG_USER_WIDTHS[rowIdx % NGUOI_DUNG_USER_WIDTHS.length]}%`,
            }}
          />
          {rowIdx === 4 ? <Skeleton className="h-5 w-10 shrink-0 rounded-full" /> : null}
        </div>
        <div className="flex h-[20px] items-center">
          <Skeleton
            className="h-3 rounded-[var(--radius-4)]"
            style={{
              width: `${NGUOI_DUNG_EMAIL_WIDTHS[rowIdx % NGUOI_DUNG_EMAIL_WIDTHS.length]}%`,
            }}
          />
        </div>
      </div>
    ),
  },
  {
    size: 196,
    variant: 'primary-sub',
    headerWidth: '116px',
  },
  {
    size: 220,
    headerWidth: '96px',
    renderCell: (rowIdx) => (
      <Skeleton
        className="h-6 rounded-full"
        style={{
          width: NGUOI_DUNG_ROLE_PILL_WIDTHS[rowIdx % NGUOI_DUNG_ROLE_PILL_WIDTHS.length],
        }}
      />
    ),
  },
  {
    size: 196,
    variant: 'text',
    headerWidth: '104px',
  },
  {
    size: 204,
    variant: 'date',
    headerWidth: '124px',
  },
  {
    size: 148,
    headerWidth: '76px',
    renderCell: () => <Skeleton className="h-6 w-[88px] rounded-full" />,
  },
  {
    size: 112,
    pinned: 'right',
    align: 'right',
    hasHeaderIcon: true,
    hasHeaderMenu: false,
    headerWidth: '64px',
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
 * Khung skeleton bảng & danh sách cho `/quan-tri/nguoi-dung`:
 * - Desktop (`>= 768px`): khớp 1:1 `NocoDataGrid` 8 cột (STT expand 88px + 7 cột dữ liệu, ghim trái/phải, footer phân trang + subbar).
 * - Mobile (`< 768px`): khớp 1:1 danh sách thẻ `.tg-list-card` (`MyDncIcon` 34px + 2 dòng + nút ba chấm 44px) và thanh phân trang flush.
 */
export function NguoiDungDataSkeleton({
  treHienThi = true,
  rows = 5,
}: {
  treHienThi?: boolean;
  rows?: number;
}) {
  return (
    <>
      <DataTableSkeleton
        columns={NGUOI_DUNG_TABLE_COLUMNS}
        rows={rows}
        hasIndexGutter
        selectable={false}
        hasExpand
        hasFooter
        hasPageSize
        showSubbar
        treHienThi={treHienThi}
        scrollClassName="max-h-[calc(100dvh-235px)] lg:max-h-none"
        ariaLabel="Đang tải danh sách tài khoản"
        className="hidden md:flex"
      />
      <MobileListSkeleton
        rows={rows}
        density="compact"
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách tài khoản"
        className="md:hidden"
        renderRow={(rowIdx) => (
          <div className="flex items-center gap-3">
            <Skeleton className="h-[34px] w-[34px] shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <div className="flex h-[21px] items-center gap-1.5">
                <Skeleton
                  className="h-4 rounded-[var(--radius-4)]"
                  style={{
                    width: `${NGUOI_DUNG_MOBILE_NAME_WIDTHS[rowIdx % NGUOI_DUNG_MOBILE_NAME_WIDTHS.length]}%`,
                  }}
                />
                {rowIdx === rows - 1 ? <Skeleton className="h-[18px] w-9 shrink-0 rounded-full" /> : null}
              </div>
              <div className="mt-0.5 flex h-[18px] items-center">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{
                    width: `${NGUOI_DUNG_MOBILE_META_WIDTHS[rowIdx % NGUOI_DUNG_MOBILE_META_WIDTHS.length]}%`,
                  }}
                />
              </div>
            </div>
            <div className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center">
              <Skeleton className="h-4 w-1.5 rounded-full" />
            </div>
          </div>
        )}
      />
    </>
  );
}

/**
 * Fallback chuyên biệt cho `<Suspense>` và `<BaoVeTrang>` của `/quan-tri/nguoi-dung`
 * — hiện ngay ở frame 0 (`treHienThi={false}`), khớp 100% bố cục Desktop & Mobile.
 */
export function NguoiDungPageSkeleton({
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
      {/* Dòng tóm tắt Mobile (< 768px) */}
      <div className="flex min-h-[20px] items-center justify-between gap-2 px-1 md:hidden">
        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
      </div>

      {/* PageHeader Desktop (>= 768px; tiêu đề H1 chỉ hiện từ lg >= 1024px) */}
      <div className="hidden min-h-[var(--control-h-toolbar)] shrink-0 flex-wrap items-center justify-between gap-2 md:flex">
        <Skeleton className="hidden h-7 w-28 rounded-[var(--radius-6)] lg:block" />
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
            <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
            <Skeleton className="h-3.5 w-[108px] rounded-[var(--radius-4)]" />
          </span>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[132px] rounded-[var(--radius-pill)]" />
        </div>
      </div>

      {/* TableToolbar Desktop (>= 768px): chỉ có ô tìm kiếm bên trái */}
      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block">
        <SearchInputSkeleton placeholderWidth={172} />
      </div>

      <NguoiDungDataSkeleton treHienThi={treHienThi} />
    </div>
  );
}

const CHECKBOX_LABEL_WIDTHS = [62, 54, 70, 58, 66, 52] as const;

/**
 * Khung skeleton danh sách checkbox tham chiếu (Vai trò / Khoa phòng / Cơ sở) bên trong hộp thoại
 * Tạo / Chỉnh sửa tài khoản khi `/nguoi-dung/tham-chieu` đang tải.
 */
export function NguoiDungRefCheckboxSkeleton({
  count = 4,
  columns = 2,
  ariaLabel = 'Đang tải danh sách lựa chọn',
}: {
  count?: number;
  columns?: 1 | 2;
  ariaLabel?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel={ariaLabel}
      className={cn(
        columns === 2
          ? '-mx-2 grid grid-cols-1 gap-0.5 sm:grid-cols-2'
          : '-mx-2 space-y-0.5',
      )}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex min-h-9 items-center gap-2.5 px-2 py-1.5">
          <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)]" />
          <Skeleton
            className="h-3.5 rounded-[var(--radius-4)]"
            style={{ width: `${CHECKBOX_LABEL_WIDTHS[idx % CHECKBOX_LABEL_WIDTHS.length]}%` }}
          />
        </div>
      ))}
    </SkeletonRegion>
  );
}
