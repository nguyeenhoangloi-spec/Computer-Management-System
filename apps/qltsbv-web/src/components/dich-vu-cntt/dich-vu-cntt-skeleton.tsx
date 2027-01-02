'use client';

import {
  Filter,
  ScanQrCode,
  Search,
} from '@/components/icons/qltsbv-icons';
import {
  MobileTopPillActions,
  MobileTopPillButton,
} from '@/components/layout/mobile-header-slot';
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '@/components/ui/data-table';
import { Skeleton } from '@/components/ui/empty-error-state';
import { SearchInputSkeleton, SkeletonRegion } from '@/components/ui/skeleton-patterns';
import { TEN_TRANG } from '@/lib/thuat-ngu';
import { cn } from '@/lib/utils';

const TAB_WIDTHS = [66, 54, 74, 56, 62] as const;
const EMPLOYEE_ROWS = [74, 62, 82, 68, 76, 60, 72, 66] as const;
const SERVICE_ROWS = [
  { nameW: '72%', accountW: '78%', subW: '52%', expW: 96, remW: 72, badgeW: 92 },
  { nameW: '62%', accountW: '70%', subW: '44%', expW: 88, remW: 64, badgeW: 84 },
  { nameW: '78%', accountW: '82%', subW: '58%', expW: 102, remW: 68, badgeW: 96 },
  { nameW: '66%', accountW: '64%', subW: '48%', expW: 92, remW: 58, badgeW: 82 },
  { nameW: '70%', accountW: '74%', subW: '50%', expW: 96, remW: 66, badgeW: 88 },
] as const;

/**
 * Skeleton 1:1 cho trang Dịch vụ CNTT (`/dich-vu-cntt`) trên Desktop (`>= 1280px`), Tablet (`768–1279px`) và Mobile (`320–767px`):
 * - Khóa chiều cao gốc `lg:h-[calc(100dvh-84px)] lg:min-h-[480px]` chống nhảy khung trên Desktop
 * - Khớp cụm 2 nút hành động chính `40px` trên Desktop (`Quét CCCD` + `Thêm nhân viên`)
 * - Thanh công cụ Desktop (`MacSearchInput` 350px + 1 nút lọc tròn 40px) vs 1 dòng đếm trên Mobile
 * - Cột trái Danh sách nhân viên giới hạn `max-h-[268px]` trên `< lg` (có icon 38px + chevron) và full-height 272px/288px trên `lg+/xl+`
 * - Cột phải: Mobile gồm đầu hồ sơ 44px + thẻ thông tin phụ inset 3 dòng + 2 nút hành động + danh sách dịch vụ xếp dọc;
 *   Desktop `>= xl` gồm đầu hồ sơ không avatar + bảng 5 cột `.noco-compat-table` thực tế
 */
export function DichVuCnttPageSkeleton({
  treHienThi = true,
  hienTieuDeThat = true,
}: {
  treHienThi?: boolean;
  /** Khi nằm trong App Shell Skeleton (`KhungUngDungSkeleton`), đặt `false` để không lộ chữ thật lẻ loi */
  hienTieuDeThat?: boolean;
}) {
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải dữ liệu dịch vụ"
      className="flex min-h-0 flex-1 flex-col gap-3 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]"
    >
      {/* Mobile (< 1024px): Giữ cố định đủ 3 nút (Quét CCCD + Tìm kiếm + Lọc) trên viên thuốc đỉnh phải để 0px CLS khi tải xong */}
      <MobileTopPillActions>
        <MobileTopPillButton ariaLabel="Quét mã QR CCCD" disabled>
          <ScanQrCode className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        <MobileTopPillButton ariaLabel="Tìm kiếm nhân viên" disabled>
          <Search className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
        <MobileTopPillButton ariaLabel="Bộ lọc nhân viên" disabled>
          <Filter className="h-[19px] w-[19px]" aria-hidden="true" />
        </MobileTopPillButton>
      </MobileTopPillActions>
      {/* Thanh tiêu đề + 5 tab segmented + cụm nút thao tác Desktop */}
      <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-2">
          {hienTieuDeThat ? (
            <h1
              title={TEN_TRANG.DICH_VU}
              className="sr-only min-w-0 whitespace-nowrap text-[length:var(--text-page-title)] font-semibold leading-snug tracking-tight text-[var(--text-primary)] lg:not-sr-only"
            >
              {TEN_TRANG.DICH_VU}
            </h1>
          ) : (
            <Skeleton
              aria-hidden="true"
              className="hidden h-8 w-[84px] shrink-0 rounded-[var(--radius-6)] lg:block"
            />
          )}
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
        </div>

        {/* Cụm nút hành động chính tab Nhân viên (chỉ Desktop >= md): Quét CCCD ghost + Thêm nhân viên primary */}
        <div aria-hidden="true" className="hidden items-center gap-2 md:flex">
          <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
            <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
            <Skeleton className="h-3.5 w-[68px] rounded-[var(--radius-4)]" />
          </span>
          <Skeleton className="h-[var(--control-h-toolbar)] w-[146px] rounded-full" />
        </div>
      </div>

      {/* Mobile (< 768px): 1 dòng đếm số nhân viên khớp bản thật */}
      <div className="flex items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-4 w-24 rounded-[var(--radius-4)]" />
      </div>

      {/* Desktop (>= 768px): TableToolbar — MacSearchInput 350px trái + 1 nút lọc tròn 40px phải */}
      <div className="mac-table-toolbar hidden min-w-0 shrink-0 md:block" aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <SearchInputSkeleton placeholderWidth={152} />
          <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
        </div>
      </div>

      {/* Bố cục chính: Mobile 2 thẻ tách rời | Desktop 2 cột split (272px / xl:288px | 1fr) */}
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-3.5 md:-mx-4 md:-mb-8 md:gap-0 md:border-t md:border-[var(--border)] md:bg-[var(--bg-canvas)] lg:-mx-6 lg:-mb-3 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[288px_minmax(0,1fr)]">
        {/* Cột trái: Danh sách nhân viên (khóa max-h-[268px] trên < lg giống bản thật) */}
        <div
          aria-hidden="true"
          data-skeleton-surface="canvas"
          className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:rounded-none md:border-b md:border-[var(--border)] md:bg-[var(--bg-canvas)] md:shadow-none lg:border-b-0 lg:border-r"
        >
          <div className="flex max-h-[268px] min-h-0 flex-1 flex-col divide-y divide-[var(--tg-mobile-hairline)] overflow-hidden py-1 md:divide-y-0 md:py-1.5 lg:max-h-none lg:pb-3">
            {EMPLOYEE_ROWS.map((w, index) => (
              <div
                key={index}
                className={cn(
                  'flex w-full min-w-0 shrink-0 items-center gap-3 px-4 py-3 md:py-2.5 lg:flex-col lg:items-stretch lg:gap-1 lg:pl-6 lg:pr-4',
                  index === 0 && 'lg:bg-[var(--bg-row-selected)]',
                )}
              >
                <Skeleton className="h-[38px] w-[38px] shrink-0 rounded-[var(--radius-4)] lg:hidden" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%` }} />
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: `${Math.max(44, w - 16)}%` }}
                  />
                </div>
                <Skeleton className="h-4 w-4 shrink-0 rounded-full lg:hidden" />
              </div>
            ))}
          </div>
        </div>

        {/* Cột phải: Hồ sơ nhân viên & danh sách / bảng dịch vụ CNTT */}
        <div
          aria-hidden="true"
          data-skeleton-surface="canvas"
          className="mb-14 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[var(--radius-mobile-card)] bg-[var(--tg-mobile-card)] shadow-[var(--tg-card-shadow)] md:mb-0 md:rounded-none md:bg-[var(--bg-canvas)] md:shadow-none"
        >
          {/* Đầu hồ sơ Mobile (< 768px): Avatar 44px + tên/mã + thẻ inset 3 dòng + 2 nút pill 44px */}
          <div className="space-y-3 px-4 py-4 md:hidden">
            <div className="flex items-start gap-3">
              <Skeleton className="mt-0.5 h-11 w-11 shrink-0 rounded-[var(--radius-6)]" />
              <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
                <Skeleton className="h-5 w-40 max-w-full rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-44 max-w-full rounded-[var(--radius-4)]" />
              </div>
              <div className="-mr-1 -mt-0.5 flex shrink-0 items-center gap-1">
                <span className="inline-flex h-9 w-9 items-center justify-center">
                  <Skeleton className="h-4 w-4 rounded-[var(--radius-4)]" />
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center">
                  <Skeleton className="h-4 w-4 rounded-[var(--radius-4)]" />
                </span>
              </div>
            </div>

            <div
              data-skeleton-surface="surface"
              className="divide-y divide-[var(--tg-mobile-hairline)] rounded-[var(--radius-8)] bg-[var(--tg-mobile-inset-bg)] px-3.5"
            >
              <div className="flex min-h-[42px] items-center justify-between gap-2 py-1.5">
                <Skeleton className="h-3.5 w-11 rounded-[var(--radius-4)]" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                  <span className="inline-flex h-6 w-6 items-center justify-center">
                    <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                  </span>
                  <span className="inline-flex h-6 w-6 items-center justify-center">
                    <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                  </span>
                </div>
              </div>
              <div className="flex min-h-[38px] items-center justify-between gap-3 py-1.5">
                <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
              </div>
              <div className="flex min-h-[38px] items-center justify-between gap-3 py-1.5">
                <Skeleton className="h-3.5 w-10 rounded-[var(--radius-4)]" />
                <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Skeleton className="h-11 min-w-0 flex-1 rounded-full" />
              <Skeleton className="h-11 min-w-0 flex-1 rounded-full" />
            </div>
          </div>

          {/* Đầu hồ sơ Tablet & Desktop (>= 768px): khớp chính xác chiều cao 3 dòng thật (25px tên + 6px + 24px NV/CCCD + 6px + 24px Khoa/Chức danh/SĐT) và cụm nút hành động ghost tinh gọn */}
          <div className="hidden shrink-0 flex-col gap-3 bg-[var(--bg-canvas)] px-4 py-4 md:flex sm:flex-row sm:items-center sm:justify-between lg:px-6">
            <div className="min-w-0">
              <div className="flex h-[26px] items-center">
                <Skeleton className="h-[20px] w-40 rounded-[var(--radius-4)]" />
              </div>
              <div className="mt-1.5 space-y-1.5">
                <div className="flex h-[24px] items-center gap-2.5">
                  <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-3.5 w-32 rounded-[var(--radius-4)]" />
                  <span className="inline-flex h-6 w-6 items-center justify-center">
                    <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                  </span>
                  <span className="inline-flex h-6 w-6 items-center justify-center">
                    <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                  </span>
                </div>
                <div className="flex h-[25px] flex-wrap items-center gap-x-3 gap-y-1">
                  <Skeleton className="h-3.5 w-40 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                  <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-[68px] rounded-[var(--radius-4)]" />
              </span>
              <span className="inline-flex h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] items-center justify-center">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
              </span>
              <span className="inline-flex h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] items-center justify-center">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
              </span>
              <span className="inline-flex h-[var(--control-h-toolbar)] items-center gap-1.5 px-3">
                <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                <Skeleton className="h-3.5 w-[82px] rounded-[var(--radius-4)]" />
              </span>
            </div>
          </div>

          {/* Bảng dịch vụ Desktop (>= 1280px): 5 cột khớp 1:1 DataTable table-fixed */}
          <div className="hidden min-h-0 flex-1 overflow-hidden bg-[var(--bg-canvas)] xl:block">
            <DataTable className="table-fixed">
              <DataTableHead>
                <tr>
                  <DataTableTh icon={false} className="w-[26%] pl-6 pr-3">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh icon={false} className="px-3">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh icon={false} className="w-[19%] px-3">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-16 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh icon={false} className="w-[148px] px-3">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                  <DataTableTh icon={false} className="w-[124px] pl-3 pr-5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Skeleton className="h-4 w-4 shrink-0 rounded-[var(--radius-4)]" />
                      <Skeleton className="h-3.5 w-14 rounded-[var(--radius-4)]" />
                    </div>
                  </DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody>
                {SERVICE_ROWS.map((row, idx) => (
                  <DataTableRow key={idx}>
                    <DataTableTd className="py-3 pl-6 pr-3">
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)]" />
                        <Skeleton className="h-[22px] w-[22px] shrink-0 rounded-[var(--radius-seg-inner)]" />
                        <Skeleton
                          className="h-4 rounded-[var(--radius-4)]"
                          style={{ width: row.nameW }}
                        />
                      </div>
                    </DataTableTd>
                    <DataTableTd className="px-3 py-3">
                      <div className="flex h-[20px] items-center">
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: row.accountW }}
                        />
                      </div>
                    </DataTableTd>
                    <DataTableTd className="px-3 py-3">
                      <div className="flex h-[20px] items-center">
                        <Skeleton
                          className="h-3.5 rounded-[var(--radius-4)]"
                          style={{ width: row.expW }}
                        />
                      </div>
                    </DataTableTd>
                    <DataTableTd className="px-3 py-3">
                      <Skeleton className="h-6 rounded-full" style={{ width: row.badgeW }} />
                    </DataTableTd>
                    <DataTableTd className="py-3 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <span className="inline-flex h-[var(--control-h-action-sm)] w-[var(--control-h-action-sm)] items-center justify-center">
                          <Skeleton className="h-3.5 w-3.5 rounded-[var(--radius-2)]" />
                        </span>
                      </div>
                    </DataTableTd>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          </div>

          {/* Danh sách dịch vụ xếp dọc Mobile & Tablet (< 1280px) */}
          <div className="flex-1 xl:hidden">
            {SERVICE_ROWS.map((row, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-3 border-t border-[var(--tg-mobile-hairline)] px-4 py-3.5 md:border-0 lg:px-6',
                  idx % 2 === 0
                    ? 'bg-transparent md:bg-[var(--bg-canvas)]'
                    : 'bg-transparent md:bg-[var(--bg-row-alt)]',
                )}
              >
                <Skeleton className="mt-[5px] h-[var(--checkbox-size)] w-[var(--checkbox-size)] shrink-0 rounded-[var(--radius-checkbox)] md:mt-0.5" />
                <Skeleton className="mt-0.5 h-[26px] w-[26px] shrink-0 rounded-[var(--radius-3)] md:hidden" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <Skeleton
                        className="h-4 max-w-[180px] rounded-[var(--radius-4)]"
                        style={{ width: row.nameW }}
                      />
                    </div>
                    <Skeleton
                      className="h-5 shrink-0 rounded-full"
                      style={{ width: row.badgeW - 10 }}
                    />
                  </div>
                  <Skeleton
                    className="h-3.5 rounded-[var(--radius-4)]"
                    style={{ width: row.accountW, maxWidth: 220 }}
                  />
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <Skeleton
                      className="h-3.5 rounded-[var(--radius-4)]"
                      style={{ width: row.expW + 24 }}
                    />
                    <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonRegion>
  );
}

/**
 * Skeleton 1:1 cho khu vực Xem trước trong hộp thoại Nhập Excel dịch vụ khoa phòng
 * (`NhapExcelDichVuKhoaDialog`) khi đang gọi API phân tích tệp (`kiemTraMutation.isPending`).
 */
export function NhapExcelDichVuPreviewSkeleton() {
  return (
    <SkeletonRegion
      treHienThi={false}
      surface="surface"
      ariaLabel="Đang phân tích dữ liệu tệp Excel"
      className="mac-inset space-y-4 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2" aria-hidden="true">
        <Skeleton className="h-5 w-40 rounded-[var(--radius-4)]" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2" aria-hidden="true">
        <div className="flex items-center gap-3">
          <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
          <Skeleton className="h-3.5 w-20 rounded-[var(--radius-4)]" />
        </div>
        <Skeleton className="h-4 w-44 max-w-full rounded-[var(--radius-4)]" />
      </div>

      <div
        aria-hidden="true"
        data-skeleton-surface="canvas"
        className="divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-item)] bg-[var(--tg-mobile-canvas)] md:border md:border-[var(--border)] md:bg-[var(--bg-canvas)]"
      >
        {[72, 64, 78, 60].map((w, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-1.5 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <Skeleton className="h-3.5 w-7 shrink-0 rounded-[var(--radius-4)]" />
                <Skeleton className="h-4 rounded-[var(--radius-4)]" style={{ width: `${w}%`, maxWidth: 220 }} />
              </div>
              <Skeleton
                className="h-3.5 rounded-[var(--radius-4)]"
                style={{ width: `${Math.max(40, w - 18)}%`, maxWidth: 180 }}
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}
