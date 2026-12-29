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
import {
  LOP_NHOM_THE_PHAN_DOAN,
  lopThePhanDoan,
} from '@/components/ui/segmented-card-group';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

type CheDoViTriSkeleton = 'theo-tang' | 'bang';

const FLOOR_GROUPS_SKELETON = [
  { floorW: 86, metaW: 168, rows: 1 },
  { floorW: 68, metaW: 184, rows: 2 },
  { floorW: 52, metaW: 196, rows: 6 },
] as const;

const FLAT_ROWS_COUNT = 11;
const CODE_WIDTHS = [92, 104, 86, 98, 90, 108, 88, 96, 100, 84, 94] as const;
const ROOM_WIDTHS = ['78%', '64%', '86%', '70%', '82%', '60%', '74%', '88%', '66%', '76%', '68%'] as const;
const DEPT_WIDTHS = ['72%', '60%', '80%', '66%', '74%', '56%', '70%', '78%', '62%', '68%', '76%'] as const;

function FooterPaginationSkeleton({ flush = false }: { flush?: boolean }) {
  return (
    <DataTableFooter
      aria-hidden="true"
      className={cn(flush ? 'px-1 pt-1.5 sm:px-1 lg:px-0' : 'mt-auto shrink-0')}
    >
      <div className="flex items-center gap-1.5">
        <Skeleton className="h-4 w-[84px] rounded-[var(--radius-4)]" />
        <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] shrink-0 rounded-full md:h-[var(--control-h-icon-sm)] md:w-[var(--control-h-icon-sm)]" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
        <Skeleton className="h-[var(--control-h-touch)] w-[var(--control-h-touch)] rounded-full md:h-[var(--control-h-toolbar)] md:w-[var(--control-h-toolbar)]" />
      </div>
    </DataTableFooter>
  );
}

/**
 * Skeleton 1:1 cho bảng Vị trí (Desktop: `DataTableCard` nhóm theo tầng hoặc phẳng 6 cột;
 * Mobile: tóm tắt 1 dòng + các thẻ tầng `.mac-card` xếp dọc + phân trang `flush`).
 */
export function ViTriTableSkeleton({
  cheDo = 'theo-tang',
  treHienThi = true,
}: {
  cheDo?: CheDoViTriSkeleton;
  treHienThi?: boolean;
}) {
  return (
    <>
      {/* Desktop & Tablet (>= md): khớp 1:1 DataTableCard + noco-compat-table + hàng nhóm tầng */}
      <SkeletonRegion
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách vị trí"
        className="hidden min-h-0 md:flex md:flex-1 md:flex-col"
      >
        <DataTableCard className="flex min-h-0 flex-1 flex-col">
          <DataTableScroll className="max-h-none min-h-0 flex-1 overflow-hidden">
            <DataTable aria-hidden="true">
              <DataTableHead>
                <tr>
                  <DataTableTh
                    icon={false}
                    className={
                      cheDo === 'bang' ? 'w-[14%] min-w-[136px]' : 'w-[17%] min-w-[144px]'
                    }
                  >
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh
                    icon={false}
                    className={
                      cheDo === 'bang' ? 'w-[27%] min-w-[200px]' : 'w-[32%] min-w-[220px]'
                    }
                  >
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  {cheDo === 'bang' ? (
                    <DataTableTh icon={false} className="w-[14%] min-w-[128px]">
                      <div className="flex items-center gap-1.5">
                        <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                        <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
                      </div>
                    </DataTableTh>
                  ) : null}
                  <DataTableTh
                    icon={false}
                    className={
                      cheDo === 'bang' ? 'w-[24%] min-w-[180px]' : 'w-[28%] min-w-[200px]'
                    }
                  >
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh
                    icon={false}
                    className={
                      cheDo === 'bang' ? 'w-[12%] min-w-[112px]' : 'w-[13%] min-w-[116px]'
                    }
                  >
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh icon={false} className="w-[116px] min-w-[100px] text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                </tr>
              </DataTableHead>

              {cheDo === 'theo-tang' ? (
                FLOOR_GROUPS_SKELETON.map((group, gIdx) => (
                  <DataTableBody key={gIdx} data-group-body="true">
                    <tr data-group-row="true" className="bg-[var(--bg-table-group)]">
                      <td colSpan={5} className="p-0" data-skeleton-surface="surface">
                        <div className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 shadow-[inset_0_1px_0_var(--border)] sm:px-4 lg:px-6">
                          <span className="inline-flex h-[21px] items-center gap-2">
                            <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-[var(--radius-4)]" />
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: group.floorW }}
                            />
                          </span>
                          <Skeleton
                            className="h-3.5 rounded-[var(--radius-4)]"
                            style={{ width: group.metaW }}
                          />
                        </div>
                      </td>
                    </tr>
                    {Array.from({ length: group.rows }).map((_, rIdx) => {
                      const idx = gIdx * 4 + rIdx;
                      return (
                        <DataTableRow key={rIdx}>
                          <DataTableTd>
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: CODE_WIDTHS[idx % CODE_WIDTHS.length] }}
                            />
                          </DataTableTd>
                          <DataTableTd>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex h-[20px] items-center">
                                <Skeleton
                                  className="h-3.5 rounded-[var(--radius-4)]"
                                  style={{ width: ROOM_WIDTHS[idx % ROOM_WIDTHS.length] }}
                                />
                              </div>
                              <div className="flex h-[18px] items-center">
                                <Skeleton
                                  className="h-3 rounded-[var(--radius-4)]"
                                  style={{ width: DEPT_WIDTHS[(idx + 1) % DEPT_WIDTHS.length] }}
                                />
                              </div>
                            </div>
                          </DataTableTd>
                          <DataTableTd>
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: DEPT_WIDTHS[idx % DEPT_WIDTHS.length] }}
                            />
                          </DataTableTd>
                          <DataTableTd>
                            <Skeleton className="h-[22px] w-[76px] rounded-full" />
                          </DataTableTd>
                          <DataTableTd className="whitespace-nowrap text-right">
                            <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                              <Skeleton className="h-8 w-8 rounded-full" />
                              <Skeleton className="h-8 w-8 rounded-full" />
                            </div>
                          </DataTableTd>
                        </DataTableRow>
                      );
                    })}
                  </DataTableBody>
                ))
              ) : (
                <DataTableBody>
                  {Array.from({ length: FLAT_ROWS_COUNT }).map((_, idx) => (
                    <DataTableRow key={idx}>
                      <DataTableTd>
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: CODE_WIDTHS[idx % CODE_WIDTHS.length] }}
                        />
                      </DataTableTd>
                      <DataTableTd>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex h-[20px] items-center">
                            <Skeleton
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: ROOM_WIDTHS[idx % ROOM_WIDTHS.length] }}
                            />
                          </div>
                          <div className="flex h-[18px] items-center">
                            <Skeleton
                              className="h-3 rounded-[var(--radius-4)]"
                              style={{ width: DEPT_WIDTHS[(idx + 1) % DEPT_WIDTHS.length] }}
                            />
                          </div>
                        </div>
                      </DataTableTd>
                      <DataTableTd>
                        <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                      </DataTableTd>
                      <DataTableTd>
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: DEPT_WIDTHS[idx % DEPT_WIDTHS.length] }}
                        />
                      </DataTableTd>
                      <DataTableTd>
                        <Skeleton className="h-[22px] w-[76px] rounded-full" />
                      </DataTableTd>
                      <DataTableTd className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                          <Skeleton className="h-8 w-8 rounded-full" />
                          <Skeleton className="h-8 w-8 rounded-full" />
                        </div>
                      </DataTableTd>
                    </DataTableRow>
                  ))}
                </DataTableBody>
              )}
            </DataTable>
          </DataTableScroll>
          <FooterPaginationSkeleton />
        </DataTableCard>
      </SkeletonRegion>

      {/* Mobile (< md): các thẻ tầng `.mac-card` xếp dọc + phân trang `flush` (dòng đếm đặt ngoài MacTabStage ở page.tsx để 0px CLS) */}
      <SkeletonRegion
        treHienThi={treHienThi}
        ariaLabel="Đang tải danh sách vị trí"
        className="space-y-3 md:hidden"
      >
        <div className="space-y-3" aria-hidden="true">
          {[1, 2, 2].map((itemCount, floorIdx) => (
            <section
              key={floorIdx}
              data-skeleton-surface="canvas"
              className="mac-card relative overflow-hidden"
            >
              <div className="flex min-h-[52px] items-center justify-between gap-2 bg-[var(--tg-mobile-card)] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-4 w-20 rounded-[var(--radius-4)]" />
                </div>
                <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)]" />
              </div>

              <div className="divide-y divide-[var(--tg-mobile-hairline)] border-t border-[var(--tg-mobile-hairline)] bg-[var(--tg-mobile-card)]">
                {Array.from({ length: itemCount }).map((_, rIdx) => (
                  <div key={rIdx} className="space-y-3 px-[var(--tg-row-px)] py-3.5">
                    <div className="flex items-start gap-3.5">
                      <Skeleton className="mt-0.5 h-9 w-9 shrink-0 rounded-[10px]" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex h-[19px] items-center justify-between gap-2">
                          <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3.5 w-16 shrink-0 rounded-[var(--radius-4)]" />
                        </div>
                        <div className="flex h-[21px] items-center">
                          <Skeleton
                            className="h-4 rounded-[var(--radius-4)]"
                            style={{ width: ROOM_WIDTHS[(floorIdx * 2 + rIdx) % ROOM_WIDTHS.length] }}
                          />
                        </div>
                        <div className="flex h-[19px] items-center">
                          <Skeleton
                            className="h-3.5 rounded-[var(--radius-4)]"
                            style={{ width: ROOM_WIDTHS[(floorIdx * 2 + rIdx + 2) % ROOM_WIDTHS.length] }}
                          />
                        </div>
                        <div className="flex h-[19px] items-center">
                          <Skeleton
                            className="h-3.5 rounded-[var(--radius-4)]"
                            style={{ width: DEPT_WIDTHS[(floorIdx * 2 + rIdx) % DEPT_WIDTHS.length] }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pl-1">
                      <div className="inline-flex min-h-[44px] -my-1.5 items-center gap-2 px-1">
                        <Skeleton className="h-5 w-5 shrink-0 rounded-[6px]" />
                        <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                      </div>
                      <div className="inline-flex min-h-[44px] -my-1.5 items-center gap-2 px-1">
                        <Skeleton className="h-5 w-5 shrink-0 rounded-[6px]" />
                        <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <FooterPaginationSkeleton flush />
      </SkeletonRegion>
    </>
  );
}

/**
 * Fallback `<Suspense>` chuyên biệt 1:1 cho trang `/vi-tri` (hiện tức thì ở frame 0):
 * - Desktop (`>= md`): PageHeader (H1 + Theo tầng/Danh sách + Thêm vị trí) + TableToolbar (Search + Lọc + Thu/mở) + bảng Theo tầng
 * - Mobile (`< md`): Không vẽ PageHeader hay TableToolbar (Mobile dùng Header Telegram) → bắt đầu trực tiếp từ dòng đếm & thẻ tầng (0px CLS!)
 */
export function ViTriPageSuspenseSkeleton({
  cheDo = 'theo-tang',
  hienTieuDeThat = true,
}: {
  cheDo?: CheDoViTriSkeleton;
  hienTieuDeThat?: boolean;
} = {}) {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang vị trí"
      className="flex flex-col gap-4 md:h-[calc(100dvh-96px)] md:min-h-[480px] lg:h-[calc(100dvh-84px)]"
    >
      {/* Desktop (>= md) PageHeader */}
      <div className="hidden min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 md:flex sm:gap-3">
        {hienTieuDeThat ? (
          <h1 className="sr-only min-w-0 line-clamp-2 text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only">
            {TEN_TRANG.VI_TRI}
          </h1>
        ) : (
          <Skeleton
            aria-hidden="true"
            className="hidden h-8 w-24 shrink-0 rounded-[var(--radius-6)] lg:block"
          />
        )}
        <div aria-hidden="true" className="flex items-center gap-2">
          <div
            data-skeleton-surface="surface"
            className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1"
          >
            <span
              className={cn(
                'inline-flex h-[var(--control-h-action-sm)] items-center rounded-[var(--radius-pill)] px-3.5',
                cheDo === 'theo-tang' && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
              )}
            >
              <Skeleton
                surface={cheDo === 'theo-tang' ? 'canvas' : 'surface'}
                className="h-3.5 w-16 rounded-[var(--radius-4)]"
              />
            </span>
            <span
              className={cn(
                'inline-flex h-[var(--control-h-action-sm)] items-center rounded-[var(--radius-pill)] px-3.5',
                cheDo === 'bang' && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
              )}
            >
              <Skeleton
                surface={cheDo === 'bang' ? 'canvas' : 'surface'}
                className="h-3.5 w-16 rounded-[var(--radius-4)]"
              />
            </span>
          </div>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[118px] shrink-0 rounded-full" />
        </div>
      </div>

      {/* Desktop (>= md) TableToolbar */}
      <div className="hidden items-center justify-between gap-2 md:flex" aria-hidden="true">
        <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-w-search)] max-w-full rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
          {cheDo === 'theo-tang' ? (
            <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
          ) : null}
        </div>
      </div>

      {/* Mobile (< md): dòng đếm nằm ngoài MacTabStage giống ViTriNoiDung */}
      <div className="flex min-h-[20px] items-center px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-4 w-20 rounded-[var(--radius-4)]" />
      </div>

      <ViTriTableSkeleton cheDo={cheDo} treHienThi={false} />
    </SkeletonRegion>
  );
}

const VI_TRI_DIALOG_ROW_SPECS = [
  { nameW: 176, metaW: '82%', specW: '68%' },
  { nameW: 156, metaW: '74%', specW: '60%' },
  { nameW: 168, metaW: '78%', specW: '64%' },
  { nameW: 184, metaW: '80%', specW: '66%' },
  { nameW: 162, metaW: '72%', specW: '58%' },
  { nameW: 172, metaW: '76%', specW: '62%' },
] as const;

/** Skeleton 1:1 cho danh sách máy tính bên trong hộp thoại Chi tiết vị trí (hiện ngay ở frame 0, khớp chính xác số lượng máy dự kiến để 0px nhảy chiều cao dialog) */
export function ViTriMayTinhDialogSkeleton({
  soMayDuKien = 3,
}: {
  soMayDuKien?: number;
}) {
  const rowCount = Math.min(Math.max(soMayDuKien || 1, 1), 4);

  return (
    <SkeletonRegion
      treHienThi={false}
      surface="canvas"
      ariaLabel="Đang tải máy tính tại vị trí"
      className={LOP_NHOM_THE_PHAN_DOAN}
    >
      {Array.from({ length: rowCount }).map((_, idx) => {
        const row = VI_TRI_DIALOG_ROW_SPECS[idx % VI_TRI_DIALOG_ROW_SPECS.length]!;
        return (
          <div
            key={idx}
            aria-hidden="true"
            className={lopThePhanDoan('sheet', 'flex min-h-[var(--seg-card-min-h)] items-center gap-3.5')}
          >
            <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex h-[22px] items-center">
                <Skeleton
                  className="h-4 max-w-full rounded-[var(--radius-4)]"
                  style={{ width: row.nameW }}
                />
              </div>
              <div className="flex h-[20px] items-center">
                <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: row.metaW }} />
              </div>
              <div className="flex h-[18px] items-center">
                <Skeleton className="h-3 rounded-[var(--radius-4)]" style={{ width: row.specW }} />
              </div>
            </div>
            <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
          </div>
        );
      })}
    </SkeletonRegion>
  );
}
