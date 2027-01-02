'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';

const MOBILE_GROUP_ROWS = [
  { namePct: 62, codeW: 72, countW: 60 },
  { namePct: 76, codeW: 58, countW: 60 },
  { namePct: 48, codeW: 70, countW: 68 },
  { namePct: 72, codeW: 94, countW: 60 },
] as const;

const DESKTOP_GROUP_CARDS = [
  { codeW: 68, countW: 54, namePct: 48 },
  { codeW: 54, countW: 54, namePct: 58 },
  { codeW: 66, countW: 62, namePct: 32 },
  { codeW: 94, countW: 54, namePct: 52 },
] as const;

/**
 * Skeleton chuyên biệt cho trang Nhóm tài sản (`/nhom-tai-san`):
 * - Mobile (< 768px): thẻ phân đoạn `.tg-list-card` với icon 34×34, tên nhóm, mã nhóm mono và số lượng bên phải.
 * - Desktop & Tablet (>= 768px): lưới thẻ `md:grid-cols-2 lg:grid-cols-3` khớp chính xác chiều cao 3 dòng (`space-y-2 p-4`).
 */
export function NhomTaiSanListSkeleton({
  treHienThi = true,
}: {
  treHienThi?: boolean;
} = {}) {
  return (
    <SkeletonRegion treHienThi={treHienThi} ariaLabel="Đang tải danh mục nhóm tài sản">
      {/* Mobile (< 768px) */}
      <div className="tg-list-card md:hidden" aria-hidden="true">
        {MOBILE_GROUP_ROWS.map((row, idx) => (
          <div
            key={idx}
            className="tg-list-row flex items-center gap-3.5 px-[var(--tg-row-px)] py-[var(--tg-row-py)]"
          >
            <Skeleton className="h-[34px] w-[34px] shrink-0 rounded-[var(--radius-4)]" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex h-[21px] items-center">
                <Skeleton
                  className="h-4 rounded-[var(--radius-4)]"
                  style={{ width: `${row.namePct}%` }}
                />
              </div>
              <div className="flex h-[19px] items-center">
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: row.codeW }}
                />
              </div>
            </div>
            <Skeleton
              className="h-4 shrink-0 rounded-[var(--radius-4)]"
              style={{ width: row.countW }}
            />
          </div>
        ))}
      </div>

      {/* Desktop & Tablet (>= 768px): khớp 1:1 4 thẻ gọn 2 dòng (mã + số lượng / tên nhóm) + padding p-4 space-y-2 */}
      <div
        aria-hidden="true"
        className="hidden grid-cols-1 gap-3 md:grid md:grid-cols-2 lg:grid-cols-3"
      >
        {DESKTOP_GROUP_CARDS.map((card, idx) => (
          <div key={idx} className="mac-card relative min-w-0 space-y-2 overflow-hidden p-4">
            <div className="flex h-[18px] items-center justify-between gap-2">
              <Skeleton
                className="h-3.5 rounded-[var(--radius-4)]"
                style={{ width: card.codeW }}
              />
              <Skeleton
                className="h-3.5 shrink-0 rounded-[var(--radius-4)]"
                style={{ width: card.countW }}
              />
            </div>
            <div className="flex h-[21px] items-center">
              <Skeleton
                className="h-4 rounded-[var(--radius-4)]"
                style={{ width: `${card.namePct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/**
 * Fallback cấp trang cho `BaoVeTrang` của `/nhom-tai-san`.
 */
export function NhomTaiSanPageSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang nhóm tài sản"
      className="space-y-3 md:space-y-4"
    >
      <div className="flex h-[21px] items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
      </div>

      <div className="hidden min-h-9 items-center justify-between gap-3 md:flex" aria-hidden="true">
        <Skeleton className="hidden h-8 w-40 rounded-[var(--radius-6)] lg:block" />
        <Skeleton className="h-[var(--control-h-toolbar)] w-[118px] rounded-full lg:ml-auto" />
      </div>

      <NhomTaiSanListSkeleton treHienThi={false} />
    </SkeletonRegion>
  );
}
