'use client';

import {
  DataTable,
  DataTableBody,
  DataTableCard,
  DataTableFooter,
  DataTableHead,
  DataTableRow,
  DataTableScroll,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SearchInputSkeleton, SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const PHAN_QUYEN_ROLE_HEADERS = [
  { width: '124px', hasLock: true },
  { width: '108px', hasLock: false },
] as const;

const PHAN_QUYEN_ROW_WIDTHS = [
  56, 48, 64, 52, 60, 46, 68, 54, 62, 50, 66, 58, 48, 60, 54, 64,
] as const;

const PHAN_QUYEN_MOBILE_ROW_WIDTHS = [
  66, 54, 72, 60, 68, 52, 74, 58, 64, 56, 70, 62,
] as const;

/**
 * Khung skeleton chuyên biệt cho Ma trận phân quyền (`/quan-tri/phan-quyen`):
 * - Desktop (`>= 768px`): dựng trực tiếp bằng bộ `DataTableCard` / `DataTableScroll` / `DataTable` / `DataTableFooter`
 *   khớp 100% chiều cao từng hàng (~41px), cột `Quyền` ghim trái (`min-w-[260px]`), các cột vai trò (`w-[220px] min-w-[152px]`),
 *   ô checkbox 16×16 và chân bảng chứa nút "Lưu thay đổi".
 * - Mobile (`< 768px`): khớp 100% dòng đếm quyền, ô chọn vai trò `MacSelect` trên canvas mobile (viên thuốc nền `--tg-mobile-surface`, không viền, cao 46px)
 *   và danh sách thẻ `.tg-list-card` cao 52px mỗi dòng kèm checkbox bên phải.
 */
export function PhanQuyenDataSkeleton({
  treHienThi = true,
  desktopRows = 16,
  mobileRows = 12,
}: {
  treHienThi?: boolean;
  desktopRows?: number;
  mobileRows?: number;
}) {
  return (
    <>
      <DataTableCard
        role="status"
        aria-busy="true"
        aria-label="Đang tải bảng ma trận phân quyền"
        className={cn(
          treHienThi ? 'mac-skeleton-delayed' : 'mac-skeleton-group',
          'hidden min-h-0 md:flex md:flex-1 md:flex-col',
        )}
      >
        <DataTableScroll className="max-h-[calc(100dvh-195px)] min-h-0 flex-1 overflow-hidden lg:max-h-none">
          <DataTable aria-hidden="true">
            <DataTableHead>
              <tr>
                <DataTableTh
                  icon={false}
                  data-pin-edge="left"
                  className="md:sticky md:left-0 md:z-20 min-w-[260px] md:bg-[var(--noco-grid-header-bg)]"
                >
                  <span className="inline-flex items-center gap-1.5 align-middle">
                    <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                    <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                  </span>
                </DataTableTh>
                {PHAN_QUYEN_ROLE_HEADERS.map((role, idx) => (
                  <DataTableTh
                    key={idx}
                    icon={false}
                    className="w-[220px] min-w-[152px] text-center"
                  >
                    <span className="inline-flex items-center justify-center gap-1.5 align-middle">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton
                        className="h-3.5 rounded-[var(--radius-4)]"
                        style={{ width: role.width }}
                      />
                    </span>
                  </DataTableTh>
                ))}
              </tr>
            </DataTableHead>
            <DataTableBody>
              {Array.from({ length: desktopRows }).map((_, rowIdx) => (
                <DataTableRow key={rowIdx}>
                  <DataTableTd data-pin-edge="left" className="md:sticky md:left-0 md:z-[1]">
                    <div className="flex min-h-[20px] items-center gap-1.5">
                      <Skeleton
                        className="h-3.5 rounded-[var(--radius-4)]"
                        style={{
                          width: `${PHAN_QUYEN_ROW_WIDTHS[rowIdx % PHAN_QUYEN_ROW_WIDTHS.length]}%`,
                        }}
                      />
                    </div>
                  </DataTableTd>
                  {PHAN_QUYEN_ROLE_HEADERS.map((role, colIdx) => (
                    <DataTableTd key={colIdx} className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)]" />
                        {role.hasLock ? (
                          <Skeleton className="h-3 w-3 shrink-0 rounded-[var(--radius-2)]" />
                        ) : null}
                      </div>
                    </DataTableTd>
                  ))}
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        </DataTableScroll>
        <DataTableFooter className="mt-auto shrink-0 flex-nowrap">
          <div className="flex min-h-[20px] min-w-0 flex-1 items-center gap-2" />
          <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
            <span className="inline-flex h-[44px] items-center gap-1.5 px-3 md:h-[36px]">
              <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
              <Skeleton className="h-3.5 w-[74px] rounded-[var(--radius-4)]" />
            </span>
          </div>
        </DataTableFooter>
      </DataTableCard>

      <SkeletonRegion
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách phân quyền"
        className="space-y-3 md:hidden"
      >
        <div className="flex min-h-[19px] items-center justify-between gap-2 px-1">
          <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
        </div>

        <div
          data-skeleton-surface="canvas"
          className="flex h-[46px] min-h-[var(--control-h-touch)] w-full items-center justify-between gap-2 rounded-full bg-[var(--tg-mobile-surface)] px-4 py-[var(--field-pad-y)] shadow-none"
        >
          <Skeleton className="h-[18px] w-36 rounded-[var(--radius-4)]" />
          <Skeleton className="h-[var(--icon-sm)] w-[var(--icon-sm)] shrink-0 rounded-full" />
        </div>

        <div className="tg-list-card">
          {Array.from({ length: mobileRows }).map((_, idx) => (
            <div
              key={idx}
              className="tg-list-row flex min-h-[52px] items-center justify-between gap-3 px-[var(--tg-row-px)] py-3"
            >
              <div className="min-w-0 flex-1">
                <Skeleton
                  className="h-[18px] rounded-[var(--radius-4)]"
                  style={{
                    width: `${PHAN_QUYEN_MOBILE_ROW_WIDTHS[idx % PHAN_QUYEN_MOBILE_ROW_WIDTHS.length]}%`,
                  }}
                />
              </div>
              <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)]" />
            </div>
          ))}
        </div>
      </SkeletonRegion>
    </>
  );
}

/**
 * Fallback chuyên biệt cho `<Suspense>` và `<BaoVeTrang>` của `/quan-tri/phan-quyen`
 * — hiện ngay ở frame 0 (`treHienThi={false}`), khớp 100% bố cục Desktop & Mobile.
 */
export function PhanQuyenPageSkeleton({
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
      {/* PageHeader của phân quyền không có actions nên chỉ chiếm chiều cao từ lg (>= 1024px) */}
      <div className="hidden min-h-9 shrink-0 items-center lg:flex">
        <Skeleton className="h-7 w-40 rounded-[var(--radius-6)]" />
      </div>

      {/* TableToolbar Desktop (>= 768px): chỉ có ô tìm kiếm bên trái */}
      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block">
        <SearchInputSkeleton placeholderWidth={180} />
      </div>

      <PhanQuyenDataSkeleton treHienThi={treHienThi} />
    </div>
  );
}
