'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { FormSection } from '@/components/ui/form-section';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';

const STAT_TILE_WIDTHS = [62, 68, 64, 54] as const;

const PREVIEW_ROW_WIDTHS = [
  { codeW: 92, tagW: 72, subPct: 78 },
  { codeW: 104, tagW: 64, subPct: 68 },
  { codeW: 86, tagW: 78, subPct: 84 },
  { codeW: 96, tagW: 68, subPct: 72 },
] as const;

/**
 * Skeleton vùng xem trước trong `NhapExcelMayTinhDialog` khi đang gọi API `/may-tinh/nhap-excel/kiem-tra`.
 */
export function NhapExcelDialogPreviewSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang kiểm tra dữ liệu tệp nhập máy tính"
    >
      <FormSection
        tieuDe="Đang kiểm tra xem trước..."
        className="space-y-3"
        hanhDong={<Skeleton className="h-8 w-28 rounded-full" />}
      >
        <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4" aria-hidden="true">
          {STAT_TILE_WIDTHS.map((w, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center gap-1 rounded-[var(--radius-6)] bg-[var(--bg-control)] py-2"
            >
              <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
              <Skeleton className="h-4 w-8 rounded-[var(--radius-4)]" />
            </div>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="overflow-hidden rounded-[var(--radius-8)] bg-[var(--tg-mobile-canvas)] md:bg-[var(--bg-canvas)]"
        >
          <div className="divide-y divide-[var(--border)]">
            {PREVIEW_ROW_WIDTHS.map((row, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1.5 px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Skeleton className="h-3.5 w-6 rounded-[var(--radius-4)]" />
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: row.codeW }}
                    />
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: row.tagW }}
                    />
                  </div>
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${row.subPct}%` }}
                  />
                </div>
                <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </FormSection>
    </SkeletonRegion>
  );
}

/**
 * Skeleton vùng xem trước trong trang `/may-tinh/nhap-excel` khi đang gọi API `/may-tinh/nhap-excel/kiem-tra`.
 */
export function NhapExcelPagePreviewSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang kiểm tra dữ liệu tệp nhập máy tính"
      className="relative z-10 space-y-4 pt-2"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden="true">
        {[82, 114, 108, 76].map((w, idx) => (
          <div
            key={idx}
            className="min-w-0 space-y-2 rounded-[var(--radius-8)] bg-[var(--bg-inset)] p-3.5"
          >
            <Skeleton className="h-3.5 max-w-full rounded-[var(--radius-4)]" style={{ width: w }} />
            <Skeleton className="h-6 w-12 rounded-[var(--radius-6)]" />
          </div>
        ))}
      </div>

      {/* Desktop & Tablet (>= 768px): bảng xem trước 7 cột */}
      <div
        aria-hidden="true"
        className="hidden overflow-hidden rounded-[var(--radius-8)] bg-[var(--bg-inset)] md:block"
      >
        <div className="flex h-[var(--noco-grid-header-h)] items-center gap-4 border-b border-[var(--noco-grid-border)] bg-[var(--noco-grid-header-bg)] px-3">
          {[36, 84, 84, 112, 92, 82, 128].map((w, idx) => (
            <Skeleton key={idx} className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
          ))}
        </div>
        <div className="divide-y divide-[var(--noco-grid-border)]">
          {PREVIEW_ROW_WIDTHS.map((row, idx) => (
            <div key={idx} className="flex items-center gap-4 px-3 py-3">
              <Skeleton className="h-3.5 w-8 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-24 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-20 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 flex-1 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-20 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-24 shrink-0 rounded-[var(--radius-4)]" />
              <Skeleton
                className="h-6 shrink-0 rounded-full"
                style={{ width: row.tagW }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile (< 768px): thẻ phân đoạn .tg-list-card */}
      <div className="tg-list-card md:hidden" aria-hidden="true">
        {PREVIEW_ROW_WIDTHS.map((row, idx) => (
          <div key={idx} className="tg-list-row space-y-2 px-[var(--tg-row-px)] py-3">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
              <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
            </div>
            <Skeleton
              className="h-4 rounded-[var(--radius-4)]"
              style={{ width: `${row.subPct}%` }}
            />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/**
 * Fallback cấp trang chuyên biệt 1:1 cho `/may-tinh/nhap-excel` (dùng trong `BaoVeTrang` & `NoiDungTrangSkeleton`):
 * Khớp `mx-auto max-w-5xl`, nút quay lại tròn 40px (Desktop >= lg), tiêu đề + dòng hướng dẫn 3 bước
 * và thẻ `.mac-card` chứa vùng thả tệp `.mac-import-dropzone` cao 220px.
 */
export function NhapExcelMayTinhPageSkeleton({
  treHienThi = false,
}: {
  treHienThi?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải trang nhập dữ liệu từ Excel"
      className="mx-auto max-w-5xl space-y-3 md:space-y-4"
    >
      <div className="space-y-2 md:space-y-3" aria-hidden="true">
        <div className="hidden lg:block">
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] rounded-full" />
        </div>
        <div className="space-y-0.5">
          <Skeleton className="hidden h-8 w-40 rounded-[var(--radius-6)] lg:block" />
          <div className="space-y-1 px-1 lg:px-0">
            <div className="flex h-[18px] items-center">
              <Skeleton className="h-3.5 w-[520px] max-w-full rounded-[var(--radius-4)]" />
            </div>
            <div className="flex h-[18px] items-center sm:hidden">
              <Skeleton className="h-3.5 w-56 max-w-[76%] rounded-[var(--radius-4)]" />
            </div>
          </div>
        </div>
      </div>

      <div className="mac-card relative overflow-hidden p-4 sm:p-5" aria-hidden="true">
        <div
          data-skeleton-surface="canvas"
          className="mac-import-dropzone flex min-h-[220px] flex-col items-center justify-center px-4 py-5 text-center sm:px-6 sm:py-5"
        >
          <svg className="mac-import-dropzone-border" aria-hidden="true">
            <rect />
          </svg>
          <div className="relative z-[1] flex w-full flex-col items-center">
            <Skeleton className="mb-3 h-[72px] w-[72px] rounded-[var(--radius-field)]" />
            <Skeleton className="h-5 w-60 max-w-full rounded-[var(--radius-4)]" />
            <Skeleton className="mt-2 h-3.5 w-72 max-w-[90%] rounded-[var(--radius-4)]" />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Skeleton className="h-[var(--control-h-button)] w-[112px] rounded-full" />
              <Skeleton className="h-[var(--control-h-button)] w-[118px] rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}
