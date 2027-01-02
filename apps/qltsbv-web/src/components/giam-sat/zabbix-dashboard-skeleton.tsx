'use client';

import { Skeleton } from '@/components/ui/empty-error-state';
import { SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { ZabbixWidgetCard } from '@/components/giam-sat/zabbix-shared';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const TAB_WIDTHS = [68, 62, 46, 98] as const;
const SYS_HOST_WIDTHS = [104, 72, 98] as const;
const DISK_HOST_WIDTHS = [104, 72, 98] as const;
const PROBLEM_ROWS = [
  { hostW: 96, probW: '96%', durW: 72, tags: [64, 108] },
  { hostW: 96, probW: '86%', durW: 72, tags: [64, 108] },
  { hostW: 96, probW: '90%', durW: 72, tags: [64, 108] },
] as const;

/** Mô phỏng chính xác cặp thanh LED 16 vạch + nhãn % của `ZabbixLedBar` */
function LedBarSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('inline-flex w-full max-w-[164px] items-center gap-1 2xl:gap-1.5', className)}
      aria-hidden="true"
    >
      <Skeleton className="h-[16px] min-w-[44px] flex-1 rounded-[var(--radius-1)] 2xl:min-w-[56px]" />
      <Skeleton className="h-3.5 w-[44px] shrink-0 rounded-[var(--radius-4)] 2xl:w-[48px]" />
    </div>
  );
}

/**
 * Skeleton 1:1 cho trang Giám sát Zabbix (`/giam-sat`) — khớp chính xác từng khung hình
 * trên cả Desktop (`>= 1024px`), Tablet (`768px`) và Mobile (`320–767px`) để triệt tiêu Layout Shift:
 * - Thanh 4 tab segmented + dòng mốc cập nhật bên phải
 * - Hàng 1: Mức sử dụng hệ thống (bảng 3 cột desktop / xếp dọc mobile) | Dung lượng đĩa (4 cột desktop / xếp dọc mobile) | Đồng hồ (giờ lớn + thành phố)
 * - Hàng 2: Tình trạng máy chủ (5 ô) | Sự cố theo mức độ (6 ô)
 * - Hàng 3: Sự cố đang mở (bảng 6 cột có trục thời gian desktop / thẻ dọc mobile)
 */
export function ZabbixDashboardSkeleton({
  anThanhTab = false,
  treHienThi = true,
  className,
}: {
  /** Ẩn thanh tab trên cùng nếu nơi gọi đã tự vẽ thanh tab */
  anThanhTab?: boolean;
  /** Trì hoãn hiện 160ms mặc định để không chớp xám khi tải nhanh */
  treHienThi?: boolean;
  className?: string;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải dữ liệu giám sát hệ thống"
      className={cn('flex min-h-0 flex-1 flex-col gap-3', className)}
    >
      {/* Thanh chuyển 4 Tab (Tổng quan | Máy chủ | Sự cố | Nhóm máy chủ) + mốc cập nhật phải */}
      {!anThanhTab ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            aria-hidden="true"
            data-skeleton-surface="surface"
            className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--bg-track)] p-1 sm:gap-1"
          >
            {TAB_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                className={cn(
                  'inline-flex min-h-[var(--control-h-toolbar)] shrink-0 items-center justify-center rounded-[var(--radius-pill)] px-3 sm:px-3.5 md:h-[var(--control-h-action-sm)] md:min-h-[var(--control-h-action-sm)]',
                  idx === 0 && 'bg-[var(--bg-track-thumb)] shadow-[var(--shadow-track-thumb)]',
                )}
              >
                <Skeleton className="h-3.5 rounded-[var(--radius-4)]" style={{ width: w }} />
              </span>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 md:inline-flex" aria-hidden="true">
            <Skeleton className="h-[18px] w-[166px] rounded-[var(--radius-4)]" />
            <span className="h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)]" />
            <Skeleton className="h-[18px] w-[144px] rounded-[var(--radius-4)]" />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-3.5 xl:gap-4">
        {/* Hàng 1: Mức sử dụng hệ thống | Dung lượng đĩa | Đồng hồ */}
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 xl:grid-cols-[minmax(0,4.25fr)_minmax(0,5.85fr)_minmax(0,1.9fr)] xl:gap-4 2xl:grid-cols-[minmax(0,4.1fr)_minmax(0,5.8fr)_minmax(0,2.1fr)]">
          {/* Widget 1: Mức sử dụng hệ thống */}
          <div className="min-w-0 lg:col-span-8 xl:col-span-1">
            <ZabbixWidgetCard
              title="Mức sử dụng hệ thống"
              className="lg:min-h-[248px] xl:min-h-[288px] 2xl:min-h-[336px]"
            >
              {/* Desktop & Tablet (>= 640px): bảng 3 cột Máy chủ | CPU | RAM khớp 1:1 */}
              <div className="hidden overflow-hidden sm:block" data-skeleton-surface="canvas">
                <table className="w-full border-collapse text-left" aria-hidden="true">
                  <thead>
                    <tr className="border-b border-[var(--zbx-widget-divider)]">
                      <th className="py-2 pl-3.5 pr-1.5 2xl:pl-4 2xl:pr-2.5">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                      <th className="px-1.5 py-2 2xl:px-2.5">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-8 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                      <th className="py-2 pl-1.5 pr-3.5 2xl:pl-2.5 2xl:pr-4">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-9 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SYS_HOST_WIDTHS.map((w, idx) => (
                      <tr key={idx} className="border-b border-[var(--zbx-widget-divider)]">
                        <td className="py-2.5 pl-3.5 pr-1.5 align-middle 2xl:pl-4 2xl:pr-2.5">
                          <Skeleton
                            className="h-3.5 rounded-[var(--radius-4)]"
                            style={{ width: w }}
                          />
                        </td>
                        <td className="px-1.5 py-2.5 align-middle 2xl:px-2.5">
                          <LedBarSkeleton />
                        </td>
                        <td className="py-2.5 pl-1.5 pr-3.5 align-middle 2xl:pl-2.5 2xl:pr-4">
                          <LedBarSkeleton />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile (< 640px): danh sách xếp dọc khớp 1:1 ZabbixGlobalView */}
              <div
                className="divide-y divide-[var(--zbx-widget-divider)] sm:hidden"
                data-skeleton-surface="canvas"
                aria-hidden="true"
              >
                {SYS_HOST_WIDTHS.map((w, idx) => (
                  <div key={idx} className="space-y-2 px-3.5 py-3">
                    <div className="flex h-[20px] items-center">
                      <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: w + 18 }} />
                    </div>
                    <div className="flex h-[18px] items-center justify-between gap-2">
                      <Skeleton className="h-3.5 w-10 shrink-0 rounded-[var(--radius-4)]" />
                      <LedBarSkeleton />
                    </div>
                    <div className="flex h-[18px] items-center justify-between gap-2">
                      <Skeleton className="h-3.5 w-10 shrink-0 rounded-[var(--radius-4)]" />
                      <LedBarSkeleton />
                    </div>
                  </div>
                ))}
              </div>
            </ZabbixWidgetCard>
          </div>

          {/* Widget 2: Dung lượng đĩa */}
          <div className="min-w-0 lg:col-span-12 lg:order-3 xl:order-2 xl:col-span-1">
            <ZabbixWidgetCard
              title="Dung lượng đĩa"
              className="lg:min-h-[220px] xl:min-h-[288px] 2xl:min-h-[336px]"
            >
              {/* Desktop (>= 768px): bảng 4 cột Máy chủ | Ổ đĩa C | Ổ đĩa D | Ổ đĩa E khớp 1:1 */}
              <div className="hidden overflow-hidden md:block" data-skeleton-surface="canvas">
                <table className="w-full border-collapse text-left" aria-hidden="true">
                  <thead>
                    <tr className="border-b border-[var(--zbx-widget-divider)]">
                      <th className="py-2 pl-3.5 pr-1.5 2xl:pl-4 2xl:pr-2.5">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                      <th className="px-1.5 py-2 2xl:px-2.5">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                      <th className="px-1.5 py-2 2xl:px-2.5">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                      <th className="py-2 pl-1.5 pr-3.5 2xl:pl-2.5 2xl:pr-4">
                        <div className="flex h-[19.5px] items-center">
                          <Skeleton className="h-3.5 w-12 rounded-[var(--radius-4)]" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {DISK_HOST_WIDTHS.map((w, idx) => (
                      <tr key={idx} className="border-b border-[var(--zbx-widget-divider)]">
                        <td className="py-2.5 pl-3.5 pr-1.5 align-middle 2xl:pl-4 2xl:pr-2.5">
                          <Skeleton
                            className="h-3.5 rounded-[var(--radius-4)]"
                            style={{ width: w }}
                          />
                        </td>
                        <td className="px-1.5 py-2.5 align-middle 2xl:px-2.5">
                          <LedBarSkeleton />
                        </td>
                        <td className="px-1.5 py-2.5 align-middle 2xl:px-2.5">
                          <LedBarSkeleton />
                        </td>
                        <td className="py-2.5 pl-1.5 pr-3.5 align-middle 2xl:pl-2.5 2xl:pr-4">
                          <LedBarSkeleton />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile & nhỏ hơn md (< 768px): xếp dọc 3 ổ đĩa khớp 1:1 */}
              <div
                className="divide-y divide-[var(--zbx-widget-divider)] md:hidden"
                data-skeleton-surface="canvas"
                aria-hidden="true"
              >
                {DISK_HOST_WIDTHS.map((w, idx) => (
                  <div key={idx} className="space-y-1.5 px-3.5 py-2.5">
                    <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: w + 18 }} />
                    {Array.from({ length: 3 }).map((_, dIdx) => (
                      <div key={dIdx} className="flex items-center justify-between gap-2">
                        <Skeleton className="h-3.5 w-12 shrink-0 rounded-[var(--radius-4)]" />
                        <LedBarSkeleton />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </ZabbixWidgetCard>
          </div>

          {/* Widget 3: Đồng hồ (2 thành phần giờ lớn + tên thành phố khớp trạng thái nghỉ) */}
          <div className="min-w-0 lg:col-span-4 lg:order-2 xl:order-3 xl:col-span-1">
            <ZabbixWidgetCard
              className="min-h-[152px] lg:min-h-[248px] xl:min-h-[288px] 2xl:min-h-[336px]"
              bodyClassName="items-center justify-center px-4 py-8 text-center"
            >
              <div data-skeleton-surface="canvas" className="flex flex-col items-center" aria-hidden="true">
                <Skeleton className="h-[40px] w-[108px] rounded-[var(--radius-8)] lg:h-[44px] lg:w-[118px] xl:h-[52px] xl:w-[132px]" />
                <Skeleton className="mt-3 h-4 w-28 rounded-[var(--radius-4)]" />
              </div>
            </ZabbixWidgetCard>
          </div>
        </div>

        {/* Hàng 2: Tình trạng máy chủ (5 ô) | Sự cố theo mức độ (6 ô) */}
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 xl:gap-4">
          <div className="min-w-0 lg:col-span-5 xl:col-span-4">
            <ZabbixWidgetCard title="Tình trạng máy chủ" bodyClassName="p-0">
              <div
                aria-hidden="true"
                data-skeleton-surface="surface"
                className="grid flex-1 grid-cols-2 divide-x divide-y divide-[var(--zbx-widget-divider)] border-t border-[var(--zbx-widget-divider)] sm:grid-cols-5 sm:divide-y-0"
              >
                {[56, 62, 48, 52, 60].map((labelW, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex min-h-[104px] min-w-0 flex-col items-center justify-center px-1.5 py-5 sm:min-h-[144px] xl:min-h-[164px] 2xl:min-h-[184px] 2xl:px-2',
                      idx < 4
                        ? 'bg-[var(--bg-subtle)]/45'
                        : 'col-span-2 min-h-[84px] bg-[var(--zbx-avail-total-bg)] sm:col-span-1 sm:min-h-[144px] xl:min-h-[164px] 2xl:min-h-[184px]',
                    )}
                  >
                    <Skeleton className="h-7 w-7 rounded-[var(--radius-6)] xl:h-8 xl:w-8" />
                    <Skeleton
                      className="mt-2 h-3.5 max-w-full rounded-[var(--radius-4)]"
                      style={{ width: labelW }}
                    />
                  </div>
                ))}
              </div>
            </ZabbixWidgetCard>
          </div>

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <ZabbixWidgetCard title="Sự cố theo mức độ" bodyClassName="p-0">
              <div
                aria-hidden="true"
                data-skeleton-surface="surface"
                className="grid flex-1 grid-cols-2 divide-x divide-y divide-[var(--zbx-widget-divider)] border-t border-[var(--zbx-widget-divider)] sm:grid-cols-3 md:grid-cols-6 md:divide-y-0"
              >
                {[74, 34, 66, 56, 56, 78].map((labelW, idx) => (
                  <div
                    key={idx}
                    className="flex min-h-[104px] min-w-0 flex-col items-center justify-center bg-[var(--bg-subtle)]/45 px-1.5 py-5 sm:min-h-[144px] xl:min-h-[164px] 2xl:min-h-[184px] 2xl:px-2"
                  >
                    <Skeleton className="h-7 w-7 rounded-[var(--radius-6)] xl:h-8 xl:w-8" />
                    <Skeleton
                      className="mt-2 h-3.5 max-w-full rounded-[var(--radius-4)]"
                      style={{ width: labelW }}
                    />
                  </div>
                ))}
              </div>
            </ZabbixWidgetCard>
          </div>
        </div>

        {/* Hàng 3: Sự cố đang mở (6 cột có trục thời gian trên Desktop / thẻ dọc trên Mobile) */}
        <ZabbixWidgetCard
          title="Sự cố đang mở"
          className="flex-1 md:min-h-[240px] xl:min-h-[280px]"
        >
          {/* Desktop (>= 768px): bảng 6 cột khớp 1:1 Thời điểm | Trục | Máy chủ | Sự cố · Mức độ | Thời lượng | Thẻ */}
          <div className="hidden overflow-hidden md:block" data-skeleton-surface="canvas">
            <table className="w-full border-collapse text-left" aria-hidden="true">
              <thead>
                <tr className="border-b border-[var(--zbx-widget-divider)]">
                  <th className="w-[144px] py-2 pl-4 pr-2 text-right xl:w-[162px]">
                    <div className="flex h-[19.5px] items-center justify-end">
                      <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                  <th className="w-[18px] p-0 xl:w-[20px]" />
                  <th className="w-[116px] px-2.5 py-2 xl:w-[148px]">
                    <div className="flex h-[19.5px] items-center">
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                  <th className="px-2.5 py-2">
                    <div className="flex h-[19.5px] items-center">
                      <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                  <th className="w-[96px] px-2.5 py-2 xl:w-[116px]">
                    <div className="flex h-[19.5px] items-center">
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                  <th className="w-[24%] min-w-[148px] py-2 pl-2.5 pr-4 xl:w-[27%] xl:min-w-[220px]">
                    <div className="flex h-[19.5px] items-center">
                      <Skeleton className="h-3.5 w-10 rounded-[var(--radius-4)]" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PROBLEM_ROWS.map((row, idx) => (
                  <tr key={idx} className="border-b border-[var(--zbx-widget-divider)]">
                    <td className="py-2.5 pl-4 pr-2 text-right align-top">
                      <Skeleton className="ml-auto h-3.5 w-[112px] rounded-[var(--radius-4)]" />
                    </td>
                    <td className="relative w-[18px] p-0 align-top xl:w-[20px]">
                      <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--border)]" />
                      <span className="pointer-events-none absolute left-1/2 top-[15px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[var(--border-strong)]" />
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <Skeleton
                        className="h-3.5 rounded-[var(--radius-4)]"
                        style={{ width: row.hostW }}
                      />
                    </td>
                    <td
                      data-skeleton-surface="surface"
                      className="border-y border-[var(--zbx-widget-bg)] bg-[var(--bg-subtle)]/55 px-3 py-2.5 align-top"
                    >
                      <div className="space-y-1.5">
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: row.probW }}
                        />
                        <Skeleton className="h-3.5 w-3/5 rounded-[var(--radius-4)]" />
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <Skeleton
                        className="h-3.5 rounded-[var(--radius-4)]"
                        style={{ width: row.durW }}
                      />
                    </td>
                    <td className="py-2.5 pl-2.5 pr-4 align-top">
                      <div className="flex flex-wrap items-center gap-1">
                        {row.tags.map((tw, tIdx) => (
                          <Skeleton
                            key={tIdx}
                            className="h-5 rounded-[var(--radius-seg-inner)]"
                            style={{ width: tw }}
                          />
                        ))}
                        <Skeleton className="h-5 w-28 rounded-[var(--radius-seg-inner)]" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile (< 768px): thẻ sự cố xếp dọc khớp 1:1 ZabbixGlobalView */}
          <div
            className="divide-y divide-[var(--zbx-widget-divider)] md:hidden"
            data-skeleton-surface="canvas"
            aria-hidden="true"
          >
            {PROBLEM_ROWS.map((row, idx) => (
              <div key={idx} className="space-y-2 p-3">
                <Skeleton className="h-9 w-full rounded-[var(--radius-seg-inner)]" />
                <div className="flex items-center justify-between gap-3">
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: row.hostW + 14 }}
                  />
                  <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                </div>
                <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                <div className="flex items-center gap-1.5">
                  {row.tags.map((tw, tIdx) => (
                    <Skeleton
                      key={tIdx}
                      className="h-5 rounded-[var(--radius-seg-inner)]"
                      style={{ width: tw }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ZabbixWidgetCard>
      </div>
    </SkeletonRegion>
  );
}

/**
 * Fallback cấp trang cho `BaoVeTrang` của `/giam-sat` (hiện ngay ở frame 0):
 * khớp 1:1 dải trạng thái Mobile (< 768px) + PageHeader Desktop (>= 768px) + toàn bộ ZabbixDashboardSkeleton.
 */
export function GiamSatPageSuspenseSkeleton({
  hienTieuDeThat = true,
}: {
  hienTieuDeThat?: boolean;
} = {}) {
  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tải trang giám sát Zabbix"
      className="flex min-w-0 flex-col gap-3 md:min-h-[calc(100dvh-96px)] md:gap-3.5 lg:min-h-[calc(100dvh-84px)]"
    >
      {/* Mobile (< 768px): dòng trạng thái kết nối + phiên bản */}
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 px-1 md:hidden"
      >
        <span className="inline-flex items-center gap-1.5">
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
        </span>
        <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
      </div>

      {/* Desktop & Tablet (>= 768px): PageHeader */}
      <div className="hidden min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 md:flex">
        {hienTieuDeThat ? (
          <h1 className="sr-only min-w-0 line-clamp-2 text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only">
            {TEN_TRANG.GIAM_SAT}
          </h1>
        ) : (
          <Skeleton
            aria-hidden="true"
            className="hidden h-8 w-28 shrink-0 rounded-[var(--radius-6)] lg:block"
          />
        )}
        <div
          aria-hidden="true"
          className="flex w-full flex-wrap items-center justify-between gap-2 lg:w-auto lg:justify-end"
        >
          <span className="inline-flex items-center gap-2.5">
            <Skeleton className="h-4 w-20 rounded-[var(--radius-4)]" />
            <span className="hidden h-3.5 w-px shrink-0 bg-[var(--apple-gray-3)] sm:inline-block" />
            <Skeleton className="hidden h-4 w-24 rounded-[var(--radius-4)] sm:inline-block" />
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] items-center justify-center">
              <Skeleton className="h-4 w-4 rounded-[var(--radius-2)]" />
            </span>
            <span className="inline-flex h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] items-center justify-center">
              <Skeleton className="h-4 w-4 rounded-[var(--radius-2)]" />
            </span>
            <span className="inline-flex h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] items-center justify-center">
              <Skeleton className="h-4 w-4 rounded-[var(--radius-2)]" />
            </span>
            <Skeleton className="h-[var(--control-h-toolbar)] w-[112px] rounded-full" />
          </div>
        </div>
      </div>

      <ZabbixDashboardSkeleton treHienThi={false} />
    </SkeletonRegion>
  );
}
