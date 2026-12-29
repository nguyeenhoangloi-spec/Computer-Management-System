'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const TAB_PILLS = [
  { key: 'thong-tin', width: 64 },
  { key: 'quyen', width: 92 },
  { key: 'mat-khau', width: 64 },
  { key: 'mfa', width: 98 },
  { key: 'phien', width: 108 },
] as const;

/**
 * Khung skeleton danh sách phiên đăng nhập trong tab "Phiên đăng nhập" của trang `/ho-so`.
 * Khớp 1:1 kích thước thẻ `.mac-card p-4 sm:flex-row sm:items-center`, 2 dòng thông tin + nhãn pill
 * và nút `Button size="sm"` (`min-h-[44px]` Mobile / `md:min-h-[40px]` Desktop).
 */
export function HoSoPhienListSkeleton({
  rows = 1,
  treHienThi = true,
  className,
}: {
  rows?: number;
  treHienThi?: boolean;
  className?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải danh sách phiên đăng nhập"
      className={cn('space-y-3', className)}
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="mac-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Skeleton
                className="h-[19px] max-w-full rounded-[var(--radius-4)]"
                style={{ width: idx === 0 ? 164 : 156 }}
              />
              <Skeleton
                className="h-[24px] shrink-0 rounded-full"
                style={{ width: idx === 0 ? 84 : 76 }}
              />
            </div>
            <Skeleton
              className="h-[19px] max-w-full rounded-[var(--radius-4)]"
              style={{ width: 224 }}
            />
          </div>
          <Skeleton className="h-[var(--control-h-touch)] w-[116px] shrink-0 self-start rounded-full md:h-[var(--control-h-toolbar)] sm:self-center" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

/**
 * Khung skeleton chuyên biệt 1:1 cho trang Hồ sơ (`/ho-so`) trên cả Desktop (>= 1024px) và Mobile (< 1024px):
 * - Container `mx-auto max-w-4xl space-y-4`
 * - Tiêu đề `PageHeader` chỉ chiếm chiều cao trên `lg:` (Mobile/Tablet dùng Top Header nổi nên 0px)
 * - Khay 5 tab `TabsList` khớp chiều cao `min-h-[40px]` Mobile / `md:h-[32px]` Desktop + padding 4px
 * - Nội dung tab cách `mt-4` khớp `TabsContent` (hỗ trợ cả 5 tab: thông tin, quyền, mật khẩu, MFA, phiên)
 */
export function HoSoSkeleton({
  tab = 'thong-tin',
  treHienThi = false,
  className,
}: {
  tab?: string;
  treHienThi?: boolean;
  className?: string;
}) {
  const activeTab = TAB_PILLS.some((t) => t.key === tab) ? tab : 'thong-tin';

  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải hồ sơ cá nhân"
      className={cn('mx-auto max-w-4xl space-y-4', className)}
    >
      {/* PageHeader — chỉ hiện trên Desktop (>= 1024px), khớp sr-only lg:not-sr-only */}
      <div className="hidden min-h-9 items-center lg:flex">
        <Skeleton className="h-[30px] w-40 rounded-[var(--radius-6)]" />
      </div>

      {/* Tabs Root (-mx-3.5 px-3.5) + TabsList + TabsContent (mt-4) */}
      <div className="relative -mx-3.5 overflow-x-clip px-3.5">
        <div className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:gap-1">
          {TAB_PILLS.map((pill) => {
            const isActive = pill.key === activeTab;
            return (
              <span
                key={pill.key}
                className={cn(
                  'inline-flex min-h-[var(--control-h-toolbar)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] px-3 py-1.5 sm:px-3.5 md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)] md:py-1',
                  isActive && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
                )}
              >
                <Skeleton
                  surface={isActive ? 'canvas' : 'surface'}
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: pill.width }}
                />
              </span>
            );
          })}
        </div>

        <div className="mt-4">
          {activeTab === 'quyen' ? (
            <div className="space-y-4">
              <div className="mac-card flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="w-full min-w-0 space-y-2 sm:w-auto sm:flex-1">
                  <Skeleton className="h-5 w-44 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-4 w-64 max-w-full rounded-[var(--radius-4)]" />
                </div>
                <Skeleton className="h-[var(--control-h-touch)] w-36 shrink-0 rounded-full md:h-[var(--control-h-toolbar)]" />
              </div>
              <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                <div className="mac-card space-y-3 p-4 sm:p-5 md:col-span-2">
                  <Skeleton className="h-5 w-24 rounded-[var(--radius-4)]" />
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {[74, 62, 80, 68, 70, 58, 76, 64].map((w, i) => (
                      <div
                        key={i}
                        data-skeleton-surface="canvas"
                        className="flex items-center gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2 md:bg-[var(--bg-canvas)]"
                      >
                        <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-full" />
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: `${w}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                {Array.from({ length: 2 }).map((_, gIdx) => (
                  <div key={gIdx} className="mac-card space-y-3 p-4 sm:p-5">
                    <Skeleton className="h-5 w-32 rounded-[var(--radius-4)]" />
                    <div className="space-y-1.5">
                      {[72, 64, 56].map((w, i) => (
                        <div
                          key={i}
                          data-skeleton-surface="canvas"
                          className="flex items-center gap-2 rounded-[var(--radius-4)] bg-[var(--bg-inset)] px-3 py-2 md:bg-[var(--bg-canvas)]"
                        >
                          <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-full" />
                          <Skeleton
                            className="h-4 rounded-[var(--radius-4)]"
                            style={{ width: `${w}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'mat-khau' ? (
            <div className="mac-card max-w-md space-y-5 p-6">
              <div
                data-skeleton-surface="canvas"
                className="space-y-4 rounded-[var(--radius-10)] bg-[var(--bg-inset)] p-4 md:bg-[var(--bg-canvas)]"
              >
                {[124, 100, 148].map((labelW, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <Skeleton
                      className="h-4 rounded-[var(--radius-4)]"
                      style={{ width: labelW }}
                    />
                    <div className="flex h-[var(--control-h-field)] w-full items-center justify-between rounded-[var(--radius-field)] border border-[var(--border)] bg-[var(--bg-canvas)] px-3.5">
                      <Skeleton className="h-3.5 w-36 max-w-[75%] rounded-[var(--radius-4)]" />
                      <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
                    </div>
                    {idx === 1 ? (
                      <div className="space-y-1.5 pt-0.5">
                        <Skeleton className="h-3.5 w-full rounded-[var(--radius-4)] md:w-5/6" />
                        <Skeleton className="h-3.5 w-2/5 rounded-[var(--radius-4)] sm:hidden" />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Skeleton className="h-[var(--control-h-button-lg)] w-32 rounded-full" />
              </div>
            </div>
          ) : activeTab === 'mfa' ? (
            <div className="mac-card space-y-5 p-6">
              <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-4">
                <Skeleton className="h-4 w-48 max-w-full rounded-[var(--radius-4)]" />
              </div>
              <div className="space-y-2.5 pt-1">
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-72 max-w-full rounded-[var(--radius-4)]" />
                  <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)] sm:hidden" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    data-skeleton-surface="canvas"
                    className="flex h-[var(--control-h-field)] w-56 max-w-full items-center rounded-[var(--radius-field)] border border-[var(--border)] bg-[var(--bg-canvas)] px-3.5"
                  >
                    <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton className="h-[var(--control-h-button-lg)] w-44 max-w-full rounded-full" />
                </div>
              </div>
            </div>
          ) : activeTab === 'phien' ? (
            <div className="space-y-3">
              <HoSoPhienListSkeleton rows={1} treHienThi={false} />
              <div className="pt-2 space-y-2">
                <Skeleton className="h-4 w-48 rounded-[var(--radius-4)]" />
                <div className="mac-card space-y-1 p-2 sm:p-2.5">
                  <div className="px-3 pb-1.5 pt-2.5">
                    <Skeleton className="h-4 w-40 rounded-[var(--radius-4)]" />
                  </div>
                  {[88, 76, 92, 82].map((w, idx) => (
                    <div key={idx} className="flex min-h-[44px] items-center gap-3.5 px-3 py-2">
                      <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
                      <Skeleton
                        className="h-4 rounded-[var(--radius-4)]"
                        style={{ width: w }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Tab mặc định: Thông tin cá nhân — khớp 1:1 mac-card p-6 space-y-5 + lưới 2 cột + vai trò */
            <div className="mac-card relative min-w-0 overflow-hidden p-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[
                  { labelW: 72, valueW: 168 },
                  { labelW: 102, valueW: 124 },
                  { labelW: 48, valueW: 212 },
                  { labelW: 78, valueW: 156 },
                ].map((field, idx) => (
                  <div key={idx} className="min-w-0 space-y-1.5">
                    <Skeleton
                      className="h-[18px] rounded-[var(--radius-4)]"
                      style={{ width: field.labelW }}
                    />
                    <Skeleton
                      className="h-[21px] max-w-full rounded-[var(--radius-4)]"
                      style={{ width: field.valueW }}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                <Skeleton className="h-[18px] w-28 rounded-[var(--radius-4)]" />
                <div className="flex flex-wrap gap-2">
                  <Skeleton className="h-7 w-32 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SkeletonRegion>
  );
}
