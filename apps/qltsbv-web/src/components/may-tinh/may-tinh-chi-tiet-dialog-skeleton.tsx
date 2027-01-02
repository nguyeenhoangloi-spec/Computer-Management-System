'use client';

import { DialogScrollEdge } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const QUICK_SPEC_CELLS = [
  { labelW: 32, valPct: 76, cornerClass: 'rounded-tl-[var(--radius-card-sheet)]' },
  {
    labelW: 36,
    valPct: 58,
    cornerClass: 'rounded-tr-[var(--radius-card-sheet)] sm:rounded-tr-[var(--radius-seg-inner)]',
  },
  { labelW: 48, valPct: 70, cornerClass: 'sm:rounded-tr-[var(--radius-card-sheet)]' },
  { labelW: 76, valPct: 64, cornerClass: 'sm:rounded-bl-[var(--radius-card-sheet)]' },
  {
    labelW: 62,
    valPct: 74,
    cornerClass: 'rounded-bl-[var(--radius-card-sheet)] sm:rounded-bl-[var(--radius-seg-inner)]',
  },
  { labelW: 94, valPct: 60, cornerClass: 'rounded-br-[var(--radius-card-sheet)]' },
] as const;

const DIALOG_TAB_WIDTHS = [66, 68, 84, 42, 58, 62, 50] as const;

const DETAIL_CARD_PAIRS = [
  [
    { labelW: 68, valPct: 68 },
    { labelW: 78, valPct: 62 },
  ],
  [
    { labelW: 110, valPct: 74 },
    { labelW: 62, valPct: 54 },
  ],
  [
    { labelW: 56, valPct: 52 },
    { labelW: 116, valPct: 78 },
  ],
  [
    { labelW: 66, valPct: 58 },
    { labelW: 74, valPct: 64 },
  ],
  [
    { labelW: 80, valPct: 66 },
    { labelW: 84, valPct: 56 },
  ],
] as const;

const HISTORY_CARDS = [
  { statusPct: 72, reasonPct: 86 },
  { statusPct: 60, reasonPct: 68 },
] as const;

/**
 * Skeleton chuyên biệt cho hộp thoại / khung trượt phải `MayTinhChiTietDialog`:
 * - Hiển thị tức thì từ frame 0 (`treHienThi={false}`) khi ngăn trượt mở ra.
 * - Khớp 1:1 Desktop (`560px` Right Sheet) và Mobile (`cheDoMobile="full"` 375px/320px):
 *   thẻ đầu bảng có 4 dòng icon+text, lưới 6 thông số cao 64px/ô với bo góc đồng tâm,
 *   thanh 7 tab viên thuốc, 5 thẻ định danh `grid-cols-1 sm:grid-cols-2`, nhóm lịch sử trạng thái
 *   và thanh chân nút Chỉnh sửa khi có quyền.
 */
export function MayTinhChiTietDialogSkeleton({
  hienNutSua = true,
}: {
  hienNutSua?: boolean;
}) {
  return (
    <>
      <div
        className={cn(
          'mac-scroll-clean relative mt-[60px] min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 !pt-0 !scroll-pt-0',
          hienNutSua ? 'pb-[var(--right-sheet-body-pb-footer)]' : 'pb-[var(--right-sheet-body-pb)]',
        )}
      >
        <SkeletonRegion
          treHienThi={false}
          ariaLabel="Đang tải hồ sơ máy tính"
          className="flex min-h-full flex-col"
        >
          <div className="space-y-3 pb-0 pt-1.5" aria-hidden="true">
            {/* Thẻ hồ sơ đầu bảng khớp 1:1 section thật */}
            <section className="rounded-[var(--radius-card-sheet)] bg-[var(--right-sheet-card-bg)] p-4 shadow-[var(--right-sheet-card-shadow)]">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 shrink-0 rounded-[var(--radius-8)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-[25px] min-w-0 flex-1 items-center">
                      <Skeleton className="h-4 w-44 max-w-full rounded-[var(--radius-4)]" />
                    </div>
                    <Skeleton className="mt-0.5 h-[25px] w-24 shrink-0 rounded-full" />
                  </div>
                  <div className="mt-0.5 flex h-[19px] min-w-0 items-center gap-1.5 overflow-hidden">
                    <Skeleton className="h-3.5 w-20 shrink-0 rounded-[var(--radius-4)]" />
                    <Skeleton className="h-3.5 w-24 max-w-full rounded-[var(--radius-4)]" />
                  </div>
                </div>
              </div>

              <div className="mt-3.5 space-y-2 border-t border-[var(--border)] pt-3">
                {[64, 72, 52, 60].map((pct, idx) => (
                  <div key={idx} className="flex h-[20px] items-center gap-2.5">
                    <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-2)]" />
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Lưới 6 thông số nhanh khớp 1:1 khe hở --seg-gap, bo góc đồng tâm và chiều cao 64px/ô */}
            <section className="grid grid-cols-2 gap-[var(--seg-gap)] sm:grid-cols-3">
              {QUICK_SPEC_CELLS.map((item, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'min-w-0 rounded-[var(--radius-seg-inner)] bg-[var(--right-sheet-card-bg)] px-3.5 py-2.5 shadow-[var(--right-sheet-card-shadow)]',
                    item.cornerClass,
                  )}
                >
                  <div className="flex h-[21px] items-center">
                    <Skeleton
                      className="h-3 max-w-full rounded-[var(--radius-4)]"
                      style={{ width: item.labelW }}
                    />
                  </div>
                  <div className="mt-0.5 flex h-[21px] items-center">
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: `${item.valPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* Thanh 7 tab viên thuốc khớp sticky top-0 py-3 (đồng bộ nền trắng + viên thuốc xanh nhạt khi ở Khung trượt phải) */}
          <div className="py-3" aria-hidden="true">
            <div className="flex w-full flex-nowrap items-center gap-0.5 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:gap-1 [[data-ui-panel-mode=right]_&]:bg-[var(--right-sheet-card-bg)] [[data-ui-panel-mode=right]_&]:shadow-[var(--right-sheet-tab-shadow)]">
              {DIALOG_TAB_WIDTHS.map((w, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'inline-flex h-[var(--control-h-toolbar)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] px-3 sm:px-3.5 md:h-[var(--control-h-action-sm)]',
                    idx === 0 &&
                      'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)] [[data-ui-panel-mode=right]_&]:bg-[var(--primary-soft)] [[data-ui-panel-mode=right]_&]:shadow-none',
                  )}
                >
                  <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
                </span>
              ))}
            </div>
          </div>

          {/* Nội dung Tab Tổng quan: nhóm chính không lặp tiêu đề xanh + nhóm phụ Lịch sử trạng thái */}
          <div className="space-y-[var(--seg-section-gap)]" aria-hidden="true">
            <section className="flex flex-col gap-[var(--seg-heading-gap)]">
              <div className="flex flex-col gap-[var(--seg-gap)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]">
                {DETAIL_CARD_PAIRS.map(([left, right], idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-x-4 gap-y-2.5 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)] sm:grid-cols-2"
                  >
                    <div className="min-w-0">
                      <div className="flex h-[19px] items-center">
                        <Skeleton
                          className="h-3 max-w-full rounded-[var(--radius-4)]"
                          style={{ width: left.labelW }}
                        />
                      </div>
                      <div className="mt-0.5 flex h-[21px] items-center">
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: `${left.valPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex h-[19px] items-center">
                        <Skeleton
                          className="h-3 max-w-full rounded-[var(--radius-4)]"
                          style={{ width: right.labelW }}
                        />
                      </div>
                      <div className="mt-0.5 flex h-[21px] items-center">
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: `${right.valPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-[var(--seg-heading-gap)]">
              <div className="flex h-[19px] items-center px-[var(--seg-heading-px)]">
                <Skeleton className="h-3.5 w-36 max-w-full rounded-[var(--radius-4)]" />
              </div>
              <div className="flex flex-col gap-[var(--seg-gap)] [&>*]:rounded-[var(--radius-seg-inner)] [&>*:first-child]:rounded-t-[var(--radius-card-sheet)] [&>*:last-child]:rounded-b-[var(--radius-card-sheet)]">
                {HISTORY_CARDS.map((card, idx) => (
                  <div
                    key={idx}
                    className="space-y-1 bg-[var(--right-sheet-card-bg)] px-[var(--seg-card-px)] py-[var(--seg-card-py)] shadow-[var(--right-sheet-card-shadow)]"
                  >
                    <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: `${card.statusPct}%` }}
                    />
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: `${card.reasonPct}%` }}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </SkeletonRegion>
      </div>

      {/* Thanh chân ghim khớp vị trí nút Chỉnh sửa */}
      {hienNutSua ? (
        <>
          <DialogScrollEdge viTri="bottom" />
          <div
            aria-hidden="true"
            className="mac-skeleton-group pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 py-3.5 sm:px-4"
          >
            <div className="flex items-center justify-end">
              <Skeleton className="h-[var(--control-h-touch)] w-[108px] rounded-full md:h-[var(--control-h-toolbar)]" />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
