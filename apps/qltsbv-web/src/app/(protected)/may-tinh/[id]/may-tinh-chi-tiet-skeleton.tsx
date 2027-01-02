'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const LOP_THE_HO_SO =
  'khoi-tranh-cat-in rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-4 shadow-[var(--tg-card-shadow)] md:rounded-[var(--radius-8)] md:border md:border-[color-mix(in_srgb,var(--border-strong)_72%,transparent)] md:bg-[var(--bg-canvas)] md:p-5 md:shadow-none dark:md:border-[var(--border)] dark:md:bg-[var(--bg-surface)]';

const QUICK_SPEC_ITEMS = [
  { labelW: 34, valPct: 84, mobileCellClass: 'pb-3 pr-2.5 sm:p-0 xl:pr-5' },
  {
    labelW: 38,
    valPct: 58,
    mobileCellClass:
      'pb-3 pl-2.5 sm:p-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
  },
  {
    labelW: 52,
    valPct: 76,
    mobileCellClass:
      'border-t border-[var(--tg-mobile-hairline)] py-3 pr-2.5 sm:border-t-0 sm:p-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
  },
  {
    labelW: 82,
    valPct: 70,
    mobileCellClass:
      'border-t border-[var(--tg-mobile-hairline)] py-3 pl-2.5 sm:border-t-0 sm:p-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
  },
  {
    labelW: 66,
    valPct: 68,
    mobileCellClass:
      'border-t border-[var(--tg-mobile-hairline)] pr-2.5 pt-3 sm:border-t-0 sm:p-0 xl:px-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
  },
  {
    labelW: 96,
    valPct: 66,
    mobileCellClass:
      'border-t border-[var(--tg-mobile-hairline)] pl-2.5 pt-3 sm:border-t-0 sm:p-0 xl:pl-5 xl:before:absolute xl:before:bottom-0.5 xl:before:left-0 xl:before:top-0.5 xl:before:w-px xl:before:bg-[var(--border)]',
  },
] as const;

const TAB_PILL_WIDTHS = [68, 72, 134, 44, 62, 66, 52] as const;

const DETAIL_FIELD_ROWS = [
  { labelW: 72, valPct: 72, full: false },
  { labelW: 84, valPct: 66, full: false },
  { labelW: 112, valPct: 80, full: false },
  { labelW: 64, valPct: 58, full: false },
  { labelW: 58, valPct: 70, full: false },
  { labelW: 120, valPct: 64, full: false },
  { labelW: 68, valPct: 54, full: false },
  { labelW: 78, valPct: 62, full: false },
  { labelW: 82, valPct: 74, full: false },
  { labelW: 88, valPct: 48, full: true },
] as const;

const TIMELINE_ITEMS = [
  { statusPct: 76, reasonPct: 88 },
  { statusPct: 64, reasonPct: 72 },
  { statusPct: 70, reasonPct: 60 },
] as const;

/**
 * Skeleton chuyên biệt cho trang chi tiết hồ sơ máy tính (`/may-tinh/[id]`):
 * - Khớp 1:1 Desktop (`1440px`/`1024px`): BackLink bar `lg:flex`, Hero + 4 nút hành động,
 *   dải 6 thông số chia cột `xl:`, thanh 7 tab viên thuốc, lưới 2 thẻ `lg:grid-cols-3`
 *   (Trái: 10 trường định danh `lg:col-span-2`; Phải: Lịch sử trạng thái timeline).
 * - Khớp 1:1 Mobile (`375px`/`320px`): Hero `.tg-list-card` có icon từng dòng phụ,
 *   thẻ 6 thông số chia 3 tầng kẻ mảnh, thanh 7 tab cao 48px không tràn ngang,
 *   2 thẻ xếp dọc chuẩn `--tg-mobile-card` + đường kẻ mảnh `divide-y`.
 */
export function MayTinhChiTietPageSkeleton({
  coQuyenXem3D = true,
  coQuyenXuatQr = true,
  coQuyenSua = true,
  coQuyenXoa = true,
  treHienThi = true,
}: {
  coQuyenXem3D?: boolean;
  coQuyenXuatQr?: boolean;
  coQuyenSua?: boolean;
  coQuyenXoa?: boolean;
  treHienThi?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải hồ sơ máy tính"
      className="space-y-2.5 md:space-y-4"
    >
      {/* Thanh điều hướng quay lại (nút tròn NavIconButton 40×40) & mốc cập nhật — chỉ Desktop >= 1024px */}
      <div className="hidden flex-wrap items-center justify-between gap-2.5 lg:flex" aria-hidden="true">
        <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] rounded-full" />
        <Skeleton className="h-4 w-44 rounded-[var(--radius-4)]" />
      </div>

      {/* Hero Mobile (< 768px) khớp 1:1 thẻ `.tg-list-card` thật */}
      <section className="md:hidden" aria-hidden="true">
        <div className="tg-list-card p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-[var(--radius-8)]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-[25px] min-w-0 flex-1 items-center">
                  <Skeleton className="h-4 w-40 max-w-full rounded-[var(--radius-4)]" />
                </div>
                <Skeleton className="mt-0.5 h-[25px] w-24 shrink-0 rounded-full" />
              </div>
              <div className="mt-0.5 flex h-[19px] min-w-0 items-center gap-1.5 overflow-hidden">
                <Skeleton className="h-3.5 w-20 shrink-0 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-24 max-w-full rounded-[var(--radius-4)]" />
              </div>
            </div>
          </div>

          <div className="mt-3.5 space-y-2 border-t border-[var(--tg-mobile-hairline)] pt-3">
            {[54, 66, 60].map((pct, idx) => (
              <div key={idx} className="flex h-[20px] items-center gap-2.5">
                <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-2)]" />
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Desktop & Tablet (>= 768px) khớp 1:1 tiêu đề + cụm nút hành động phải */}
      <section className="hidden pb-1 pt-0.5 md:block" aria-hidden="true">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <Skeleton className="mt-0.5 h-[52px] w-[52px] shrink-0 rounded-[var(--radius-8)]" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Skeleton className="h-[30px] w-64 max-w-full rounded-[var(--radius-6)]" />
                <Skeleton className="h-[25px] w-28 rounded-full" />
              </div>
              <div className="flex h-[19px] items-center gap-2">
                <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
              </div>
              <div className="flex h-[21px] flex-wrap items-center gap-3 pt-0.5">
                <Skeleton className="h-3.5 w-36 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-40 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {coQuyenXem3D ? (
              <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-[72px] rounded-[var(--radius-4)]" />
              </span>
            ) : null}
            {coQuyenXem3D && coQuyenXuatQr ? (
              <span className="mx-0.5 hidden h-5 w-px bg-[var(--border-strong)] opacity-60 sm:inline-block" />
            ) : null}
            {coQuyenXuatQr ? (
              <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-[64px] rounded-[var(--radius-4)]" />
              </span>
            ) : null}
            {(coQuyenXem3D || coQuyenXuatQr) && (coQuyenSua || coQuyenXoa) ? (
              <span className="mx-1 hidden h-5 w-px bg-[var(--border-strong)] opacity-60 sm:inline-block" />
            ) : null}
            {coQuyenSua ? (
              <Skeleton className="h-[var(--control-h-toolbar)] w-[112px] rounded-full" />
            ) : null}
            {coQuyenXoa ? (
              <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-7 rounded-[var(--radius-4)]" />
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Dải 6 thông số nhanh khớp 1:1 Mobile 2×3 kẻ mảnh / Tablet 3×2 / Desktop xl 6 cột */}
      <section
        aria-hidden="true"
        className="rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] p-4 shadow-[var(--tg-card-shadow)] md:rounded-none md:border-y md:border-[var(--border)] md:bg-transparent md:px-0 md:py-4 md:shadow-none"
      >
        <div className="grid grid-cols-2 gap-x-0 gap-y-0 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-3.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1.05fr)] xl:gap-x-0 xl:gap-y-0">
          {QUICK_SPEC_ITEMS.map((spec, idx) => (
            <div key={idx} className={cn('relative min-w-0', spec.mobileCellClass)}>
              <div className="flex h-[18px] items-center md:h-[21px]">
                <Skeleton
                  className="h-3 max-w-full rounded-[var(--radius-4)] md:h-3.5"
                  style={{ width: spec.labelW }}
                />
              </div>
              <div className="mt-0.5 flex h-[22px] items-center md:mt-1">
                <Skeleton
                  className="h-4 rounded-[var(--radius-4)]"
                  style={{ width: `${spec.valPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Khu vực 7 tab viên thuốc + nội dung Tab Tổng quan (`lg:grid-cols-3`) */}
      <div className="!mt-5 md:!mt-4" aria-hidden="true">
        <div className="inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:gap-1">
          {TAB_PILL_WIDTHS.map((w, idx) => (
            <span
              key={idx}
              className={cn(
                'inline-flex h-[var(--control-h-toolbar)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] px-3 sm:px-3.5 md:h-[var(--control-h-action-sm)]',
                idx === 0 && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
              )}
            >
              <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
            </span>
          ))}
        </div>

        {/* Nội dung Tab Tổng quan: Trái 2/3 Thông tin định danh (10 trường) + Phải 1/3 Lịch sử trạng thái */}
        <div className="mt-3 grid grid-cols-1 gap-3 md:mt-4 md:gap-4 lg:grid-cols-3">
          <div className={cn(LOP_THE_HO_SO, 'lg:col-span-2')}>
            <div className="md:space-y-5">
              <div className="border-b border-[var(--tg-mobile-hairline)] pb-3 md:border-b-0 md:pb-0">
                <Skeleton className="h-[24px] w-56 max-w-full rounded-[var(--radius-4)]" />
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--tg-mobile-hairline)] pt-3 sm:grid-cols-2 sm:divide-y-0 sm:gap-x-6 sm:gap-y-5 md:pt-0 lg:grid-cols-3">
                {DETAIL_FIELD_ROWS.map((field, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'min-w-0 py-2.5 first:pt-0 last:pb-0 sm:py-0',
                      field.full && 'sm:col-span-2 lg:col-span-3',
                    )}
                  >
                    <div className="flex h-[18px] items-center md:h-[21px]">
                      <Skeleton
                        className="h-3 max-w-full rounded-[var(--radius-4)] md:h-3.5"
                        style={{ width: field.labelW }}
                      />
                    </div>
                    <div className="mt-0.5 flex h-[22px] items-center md:mt-1">
                      <Skeleton
                        className="h-4 rounded-[var(--radius-4)]"
                        style={{ width: `${field.valPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={LOP_THE_HO_SO}>
            <div className="md:space-y-4">
              <div className="border-b border-[var(--tg-mobile-hairline)] pb-3 md:border-b-0 md:pb-0">
                <Skeleton className="h-[24px] w-40 max-w-full rounded-[var(--radius-4)]" />
              </div>

              <ol className="space-y-3.5 pt-3 md:space-y-4 md:pt-0">
                {TIMELINE_ITEMS.map((item, idx) => (
                  <li key={idx} className="flex gap-3.5">
                    <div className="flex flex-col items-center pt-1.5">
                      <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-full" />
                      <span className="mt-1.5 min-h-[28px] w-[1.5px] flex-1 rounded-full bg-[var(--border-strong)] opacity-35" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1 pb-1">
                      <div className="flex h-[19px] items-center">
                        <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                      </div>
                      <div className="flex h-[21px] items-center">
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: `${item.statusPct}%` }}
                        />
                      </div>
                      <div className="flex h-[20px] items-center">
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: `${item.reasonPct}%` }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}
