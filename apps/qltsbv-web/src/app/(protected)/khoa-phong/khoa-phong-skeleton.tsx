'use client';

import { MoHinh3DSkeleton, SoDoCayTangSkeleton } from '@/components/so-do/so-do-skeleton';
import { Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  SkeletonRegion,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

/**
 * Cột bảng Khoa phòng khớp 1:1 `columnsKhoaPhong` (`NocoDataGrid`, `selectable: false` → gutter 52px):
 * - maKhoaPhong (184, pin left) | tenKhoaPhong (248) | tangToaNha (204) | truongKhoa (184)
 * - mayTinhTaiSan (228, center) | tinhTrangTaiSan (276, center) | thaoTac (112, pin right, 1 nút)
 */
const KHOA_PHONG_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  { size: 184, pinned: 'left', variant: 'code', headerWidth: '92px' },
  { size: 248, variant: 'icon-text', headerWidth: '98px' },
  { size: 204, variant: 'text', headerWidth: '92px' },
  { size: 184, variant: 'text', headerWidth: '98px' },
  { size: 228, variant: 'mono', align: 'center', headerWidth: '120px' },
  { size: 276, variant: 'mono', align: 'center', headerWidth: '120px' },
  { size: 112, pinned: 'right', variant: 'actions', align: 'right', actionCount: 1, hasHeaderIcon: true, headerWidth: '56px' },
];

const MODE_TAB_WIDTHS = [74, 68, 64] as const;

/**
 * Skeleton 1:1 cho tab Danh sách (`/khoa-phong?cheDo=bang`) trên Desktop (`NocoDataGrid`) và Mobile (`tg-list-card` + phân trang).
 */
export function KhoaPhongBangSkeleton({ treHienThi = true }: { treHienThi?: boolean }) {
  return (
    <>
      <DataTableSkeleton
        columns={KHOA_PHONG_TABLE_COLUMNS}
        rows={14}
        selectable={false}
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách khoa phòng"
        scrollClassName="max-h-[calc(100dvh-225px)] lg:max-h-none"
        className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
      />
      <MobileListSkeleton
        rows={8}
        hasPagination
        hasPageSize
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách khoa phòng"
        className="md:hidden"
        renderRow={(rowIdx) => {
          const titleWidths = [74, 62, 68, 58, 72, 64] as const;
          const metaWidths = [68, 60, 64, 56, 66, 62] as const;
          return (
            <div className="flex w-full min-w-0 items-center gap-3">
              <Skeleton className="h-[22px] w-[22px] shrink-0 rounded-[var(--radius-seg-inner)]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex h-[21px] items-center">
                  <Skeleton
                    className="h-4 rounded-[var(--radius-4)]"
                    style={{ width: `${titleWidths[rowIdx % titleWidths.length]}%` }}
                  />
                </div>
                <div className="flex h-[19px] items-center">
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${metaWidths[rowIdx % metaWidths.length]}%` }}
                  />
                </div>
              </div>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center">
                <Skeleton className="h-4 w-4 rounded-[var(--radius-2)]" />
              </span>
            </div>
          );
        }}
      />
    </>
  );
}

export type CheDoKhoaPhongSkeleton = 'mo-hinh-3d' | 'cay' | 'bang';

/**
 * Fallback `<Suspense>` chuyên biệt 1:1 cho trang `/khoa-phong` (hiện tức thì ở frame 0):
 * - Header khớp `PageHeader` (H1 `sr-only lg:not-sr-only`, 3 tab segmented `w-full sm:w-fit`, nút Thêm desktop `hidden md:block`)
 * - Nội dung khớp đúng chế độ URL (`mo-hinh-3d` | `cay` | `bang`) trên cả Desktop & Mobile
 */
export function KhoaPhongPageSuspenseSkeleton({
  cheDo = 'mo-hinh-3d',
  hienTieuDeThat = true,
}: {
  cheDo?: CheDoKhoaPhongSkeleton;
  hienTieuDeThat?: boolean;
} = {}) {
  const activeIdx = cheDo === 'cay' ? 1 : cheDo === 'bang' ? 2 : 0;

  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang khoa phòng"
      className={cn(
        cheDo === 'bang'
          ? 'flex flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]'
          : 'space-y-4',
      )}
    >
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2.5">
        {hienTieuDeThat ? (
          <h1 className="sr-only min-w-0 line-clamp-2 text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only">
            {TEN_TRANG.KHOA_PHONG}
          </h1>
        ) : (
          <Skeleton
            aria-hidden="true"
            className="hidden h-8 w-36 shrink-0 rounded-[var(--radius-6)] lg:block"
          />
        )}
        <div
          aria-hidden="true"
          className="flex w-full max-w-full flex-wrap items-center gap-2 max-lg:justify-between sm:w-auto sm:justify-end"
        >
          <div
            data-skeleton-surface="surface"
            className="flex w-full max-w-full items-center gap-0.5 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:inline-flex sm:w-fit sm:gap-1"
          >
            {MODE_TAB_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                className={cn(
                  'inline-flex min-h-[var(--control-h-toolbar)] flex-auto shrink-0 items-center justify-center rounded-[var(--radius-pill)] px-3 sm:px-3.5 md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)]',
                  idx === activeIdx && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
                )}
              >
                <Skeleton
                  surface={idx === activeIdx ? 'canvas' : 'surface'}
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: w }}
                />
              </span>
            ))}
          </div>
          <Skeleton className="hidden h-[var(--control-h-toolbar)] w-[148px] shrink-0 rounded-full md:block" />
        </div>
      </div>

      {cheDo === 'cay' ? (
        <SoDoCayTangSkeleton treHienThi={false} />
      ) : cheDo === 'bang' ? (
        <KhoaPhongBangSkeleton treHienThi={false} />
      ) : (
        <MoHinh3DSkeleton treHienThi={false} />
      )}
    </SkeletonRegion>
  );
}
