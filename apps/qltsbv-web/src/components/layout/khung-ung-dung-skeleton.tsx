'use client';

import { GiamSatPageSuspenseSkeleton } from '@/components/giam-sat/zabbix-dashboard-skeleton';
import { DichVuCnttPageSkeleton } from '@/components/dich-vu-cntt/dich-vu-cntt-skeleton';
import { HoSoSkeleton } from '@/components/ho-so/ho-so-skeleton';
import { CauHinhPageSkeleton } from '@/components/quan-tri/cau-hinh-skeleton';
import { NguoiDungPageSkeleton } from '@/components/quan-tri/nguoi-dung-skeleton';
import { NhatKyPageSkeleton } from '@/components/quan-tri/nhat-ky-skeleton';
import { PhanQuyenPageSkeleton } from '@/components/quan-tri/phan-quyen-skeleton';
import { VaiTroPageSkeleton } from '@/components/quan-tri/vai-tro-skeleton';
import { KhoaPhongPageSuspenseSkeleton } from '@/app/(protected)/khoa-phong/khoa-phong-skeleton';
import { MayTinhChiTietPageSkeleton } from '@/app/(protected)/may-tinh/[id]/may-tinh-chi-tiet-skeleton';
import { MayTinhPageSuspenseSkeleton } from '@/app/(protected)/may-tinh/may-tinh-skeleton';
import { NhapExcelMayTinhPageSkeleton } from '@/components/may-tinh/nhap-excel-preview-skeleton';
import { NhomTaiSanPageSkeleton } from '@/app/(protected)/nhom-tai-san/nhom-tai-san-skeleton';
import { TaiSanPageSkeleton } from '@/app/(protected)/tai-san/tai-san-skeleton';
import { ThietBiCnttPageSkeleton } from '@/app/(protected)/thiet-bi-cntt/thiet-bi-cntt-skeleton';
import {
  TongQuanSuspenseSkeleton,
  type CheDoTongQuanSkeleton,
} from '@/app/(protected)/tong-quan/tong-quan-skeleton';
import { ViTriPageSuspenseSkeleton } from '@/app/(protected)/vi-tri/vi-tri-skeleton';
import { Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  SkeletonRegion,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { cn } from '@/lib/utils';

const SIDEBAR_GROUPS_SKELETON = [
  {
    headingW: 52,
    items: [
      { href: '/tong-quan', w: 68 },
      { href: '/giam-sat', w: 58 },
      { href: '/dich-vu-cntt', w: 52 },
    ],
  },
  {
    headingW: 48,
    items: [
      { href: '/tai-san', w: 62 },
      { href: '/may-tinh', w: 64 },
      { href: '/thiet-bi-cntt', w: 80 },
      { href: '/nhom-tai-san', w: 78 },
      { href: '/vi-tri', w: 46 },
    ],
  },
  {
    headingW: 56,
    items: [
      { href: '/khoa-phong', w: 72 },
      { href: '/quan-tri/nguoi-dung', w: 64 },
      { href: '/quan-tri/vai-tro', w: 50 },
      { href: '/quan-tri/phan-quyen', w: 70 },
      { href: '/quan-tri/nhat-ky', w: 56 },
      { href: '/quan-tri/cau-hinh', w: 88 },
    ],
  },
] as const;

function layTabDockMobileActive(pathname: string): 0 | 1 | 2 | 3 {
  if (!pathname || pathname === '/' || pathname.startsWith('/tong-quan')) return 0;
  if (pathname.startsWith('/may-tinh')) return 1;
  if (pathname.startsWith('/ho-so')) return 3;
  return 2;
}

function laySoNutVienThuocPhaiMobile(pathname: string, search: string): 1 | 2 | 3 {
  if (pathname.startsWith('/dich-vu-cntt')) return 3;
  if (pathname.startsWith('/may-tinh/nhap-excel')) return 1;
  if ((pathname === '/' || pathname.startsWith('/tong-quan')) && search.includes('cheDo=thong-ke')) {
    return 1;
  }
  return 2;
}
function khopMucSidebar(pathname: string, href: string): boolean {
  if (!pathname) return href === '/tong-quan';
  if (href === '/tong-quan') return pathname === '/' || pathname === '/tong-quan';
  return pathname === href || pathname.startsWith(`${href}/`);
}

const DEFAULT_TABLE_COLUMNS: ReadonlyArray<DataTableSkeletonColumn> = [
  { size: 156, pinned: 'left', variant: 'code', headerWidth: '72px' },
  { size: 224, variant: 'primary-sub', headerWidth: '88px' },
  { size: 204, variant: 'text', headerWidth: '78px' },
  { size: 174, variant: 'text', headerWidth: '90px' },
  { size: 154, variant: 'badge', headerWidth: '72px' },
  { size: 112, pinned: 'right', variant: 'actions', align: 'right', actionCount: 2, headerWidth: '56px' },
];

/**
 * Khung skeleton nội dung trang khớp 1:1 theo đúng route hiện tại (dùng chung cho `ProtectedLayout`
 * và `BaoVeTrang` khi chưa truyền `fallback` chuyên biệt).
 * Tái sử dụng trực tiếp component skeleton chuyên biệt của từng màn hình để chuyển tiếp từ App Shell
 * sang nội dung thật không lệch dù 1px ở cả Desktop (`1440`/`1024`) và Mobile (`375`/`320`).
 */
export function NoiDungTrangSkeleton({
  pathname,
  search = '',
  treHienThi = false,
  className,
}: {
  pathname: string;
  search?: string;
  treHienThi?: boolean;
  className?: string;
}) {
  const params = search ? new URLSearchParams(search) : null;

  if (pathname.startsWith('/ho-so')) {
    const tab = params?.get('tab') ?? 'thong-tin';
    return <HoSoSkeleton tab={tab} treHienThi={treHienThi} className={className} />;
  }

  if (pathname.startsWith('/giam-sat')) {
    return <GiamSatPageSuspenseSkeleton hienTieuDeThat={false} />;
  }

  if (pathname === '/' || pathname.startsWith('/tong-quan')) {
    const cheDoParam = params?.get('cheDo');
    const cheDo: CheDoTongQuanSkeleton =
      cheDoParam === 'so-do' || cheDoParam === 'thong-ke' ? cheDoParam : 'mo-hinh-3d';
    return <TongQuanSuspenseSkeleton cheDo={cheDo} treHienThi={treHienThi} />;
  }

  if (pathname === '/may-tinh') {
    return <MayTinhPageSuspenseSkeleton />;
  }

  if (pathname.startsWith('/may-tinh/nhap-excel')) {
    return <NhapExcelMayTinhPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/may-tinh/')) {
    return <MayTinhChiTietPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/tai-san')) {
    return <TaiSanPageSkeleton />;
  }

  if (pathname.startsWith('/thiet-bi-cntt')) {
    return <ThietBiCnttPageSkeleton />;
  }

  if (pathname.startsWith('/nhom-tai-san')) {
    return <NhomTaiSanPageSkeleton />;
  }

  if (pathname.startsWith('/vi-tri')) {
    const cheDo = params?.get('cheDo') === 'bang' ? 'bang' : 'theo-tang';
    return <ViTriPageSuspenseSkeleton cheDo={cheDo} hienTieuDeThat={false} />;
  }

  if (pathname.startsWith('/khoa-phong')) {
    const cheDoParam = params?.get('cheDo');
    const cheDo =
      cheDoParam === 'cay' || cheDoParam === 'bang' ? cheDoParam : 'mo-hinh-3d';
    return <KhoaPhongPageSuspenseSkeleton cheDo={cheDo} hienTieuDeThat={false} />;
  }

  if (pathname.startsWith('/dich-vu-cntt')) {
    return <DichVuCnttPageSkeleton treHienThi={treHienThi} hienTieuDeThat={false} />;
  }

  if (pathname.startsWith('/quan-tri/nguoi-dung')) {
    return <NguoiDungPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/quan-tri/vai-tro')) {
    return <VaiTroPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/quan-tri/phan-quyen')) {
    return <PhanQuyenPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/quan-tri/nhat-ky')) {
    return <NhatKyPageSkeleton treHienThi={treHienThi} />;
  }

  if (pathname.startsWith('/quan-tri/cau-hinh')) {
    return <CauHinhPageSkeleton treHienThi={treHienThi} />;
  }

  // Fallback mặc định cho các route bảng khác: đủ dòng tóm tắt Mobile (khớp top=112px) và DataTableSkeleton có gutter 88px
  return (
    <SkeletonRegion
      treHienThi={treHienThi}
      ariaLabel="Đang tải nội dung trang"
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-3 md:gap-4 lg:h-[calc(100dvh-84px)] lg:min-h-[480px]',
        className,
      )}
    >
      {/* Mobile (< 768px): dòng tóm tắt 1 hàng khớp chiều cao 21px + gap của các trang danh sách */}
      <div className="flex h-[21px] items-center justify-between gap-2 px-1 md:hidden" aria-hidden="true">
        <Skeleton className="h-3.5 w-28 rounded-[var(--radius-4)]" />
      </div>

      {/* Desktop (>= 1024px): PageHeader */}
      <div className="hidden min-h-9 shrink-0 items-center justify-between gap-2 lg:flex" aria-hidden="true">
        <Skeleton className="h-8 w-40 rounded-[var(--radius-6)]" />
        <Skeleton className="h-[var(--control-h-toolbar)] w-28 rounded-full" />
      </div>

      {/* Desktop & Tablet (>= 768px): TableToolbar */}
      <div className="hidden shrink-0 items-center justify-between gap-2 md:flex" aria-hidden="true">
        <Skeleton className="h-[var(--control-h-toolbar)] w-full max-w-[var(--control-w-search)] rounded-full" />
        <Skeleton className="h-[var(--control-h-toolbar)] w-[var(--control-h-toolbar)] shrink-0 rounded-full" />
      </div>

      <DataTableSkeleton
        columns={DEFAULT_TABLE_COLUMNS}
        rows={10}
        hasIndexGutter
        hasExpand
        treHienThi={false}
        className="hidden md:flex"
      />
      <MobileListSkeleton
        rows={6}
        hasPagination
        hasPageSize
        treHienThi={false}
        className="md:hidden"
      />
    </SkeletonRegion>
  );
}

/**
 * Khung App Shell Skeleton khớp 1:1 với `KhungUngDung` trên cả Desktop (>= 1024px) và Mobile (< 1024px):
 * - Dùng đúng bộ class hệ thống (`mac-shell-frame`, `mac-docked-toolbar`, `mac-split-body`, `mac-desktop-sidebar-track`,
 *   `mac-main-stage`, `mac-main-clip`, `mac-main-canvas`, `tg-glass-top-pill`, `tg-dock-fixed-stage`, `tg-glass-dock`)
 *   để chuyển đổi sang vỏ ứng dụng thật với 0px Layout Shift trên mọi viewport (320px, 375px, 1024px, 1440px).
 * - Hiển thị tức thì ở frame 0 (`mac-skeleton-group`) để không chớp nền trắng khi xác thực phiên.
 */
export function KhungUngDungSkeleton({
  pathname,
  search = '',
}: {
  pathname: string;
  search?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải không gian làm việc"
      className="mac-skeleton-group mac-shell-frame tg-push-canvas relative flex h-dvh w-full max-w-full flex-col overflow-hidden text-[var(--text-primary)] lg:bg-[var(--bg-shell)]"
    >
      {/* Mobile / Tablet Top Header (< 1024px) — khớp 1:1 vị trí tuyệt đối & viên thuốc 44px của KhungUngDung */}
      <header
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[46] pt-[max(0.625rem,env(safe-area-inset-top))] pb-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden"
      >
        <div className="relative z-10 flex h-[44px] w-full items-center justify-between gap-2.5">
          {/* Nút trái tròn 44px nổi */}
          <div className="tg-glass-top-pill inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full">
            <Skeleton surface="canvas" className="h-[18px] w-[18px] rounded-[4px]" />
          </div>

          {/* Tiêu đề trang căn giữa khớp inset-x-[96px] sm:inset-x-[136px] */}
          <div className="absolute inset-y-0 inset-x-[96px] flex items-center justify-center sm:inset-x-[136px]">
            <Skeleton surface="canvas" className="h-5 w-28 max-w-full rounded-full" />
          </div>

          {/* Viên thuốc thao tác góc phải 44px — khớp đúng số nút thực tế của từng màn hình (1 / 2 / 3 nút) */}
          <div className="tg-glass-top-pill inline-flex h-[44px] shrink-0 items-center rounded-full px-[2px]">
            {Array.from({ length: laySoNutVienThuocPhaiMobile(pathname, search) }).map((_, btnIdx) => (
              <span key={btnIdx} className="inline-flex h-10 w-10 items-center justify-center">
                <Skeleton surface="canvas" className="h-[18px] w-[18px] rounded-full" />
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Desktop Full-Width Top Bar (>= 1024px) — khớp 1:1 h-12, cụm trái 5 nút, tiêu đề căn giữa, nút phải */}
      <header
        aria-hidden="true"
        className="mac-docked-toolbar sticky top-0 z-40 hidden shrink-0 pt-[env(safe-area-inset-top)] lg:block"
      >
        <div className="relative flex h-12 items-center justify-between gap-2 overflow-x-clip px-3.5">
          <div className="relative z-10 flex shrink-0 items-center gap-0.5">
            <Skeleton surface="surface" className="mr-1 h-8 w-8 rounded-full" />
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-[228px] right-[228px] z-0 flex items-center justify-center">
            <Skeleton surface="surface" className="h-5 w-36 rounded-full" />
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-0.5">
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
            <Skeleton surface="surface" className="h-8 w-8 rounded-full" />
          </div>
        </div>
      </header>

      {/* Thân Split View: Sidebar 244px + Main Stage khớp 1:1 với KhungUngDung */}
      <div
        data-sidebar-open="true"
        className="mac-split-body relative flex min-h-0 min-w-0 flex-1 overflow-x-clip lg:grid"
      >
        {/* Sidebar Desktop (>= 1024px) — 3 nhóm điều hướng + khối tài khoản dưới đáy */}
        <aside aria-hidden="true" className="mac-desktop-sidebar-track hidden lg:flex">
          <div className="mac-desktop-sidebar-inner h-full overflow-hidden">
            <div className="flex h-full flex-col bg-[var(--bg-shell)]">
              <div className="flex-1 space-y-3 overflow-hidden px-2.5 pb-2 pt-1">
                {SIDEBAR_GROUPS_SKELETON.map((group, gIdx) => (
                  <div key={gIdx}>
                    <div className="flex h-6 items-center px-3">
                      <Skeleton
                        surface="surface"
                        className="h-3 rounded-[var(--radius-4)]"
                        style={{ width: group.headingW }}
                      />
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item, iIdx) => {
                        const isActive = khopMucSidebar(pathname, item.href);
                        return (
                          <div
                            key={iIdx}
                            className={cn(
                              'flex h-9 items-center gap-2.5 rounded-full px-3',
                              isActive && 'bg-[var(--sidebar-item-active)]',
                            )}
                          >
                            <Skeleton
                              surface="surface"
                              className="h-[17px] w-[17px] shrink-0 rounded-[5px]"
                            />
                            <Skeleton
                              surface="surface"
                              className="h-3.5 rounded-[var(--radius-4)]"
                              style={{ width: `${item.w}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Khối tài khoản dưới đáy sidebar */}
              <div className="shrink-0 p-2.5">
                <div className="flex items-center gap-2.5 rounded-full px-2 py-1.5">
                  <Skeleton surface="surface" className="h-8 w-8 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton surface="surface" className="h-3.5 w-28 rounded-[var(--radius-4)]" />
                    <Skeleton surface="surface" className="h-3 w-20 rounded-[var(--radius-4)]" />
                  </div>
                  <Skeleton surface="surface" className="h-4 w-4 shrink-0 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Vùng nội dung chính khớp 1:1 padding Mobile & Desktop của KhungUngDung */}
        <div className="mac-main-stage flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="mac-main-clip flex min-h-0 min-w-0 flex-1 flex-col">
            <main className="mac-main-canvas mac-scroll-clean h-full min-w-0 flex-1 overflow-hidden bg-[var(--bg-canvas)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(var(--tg-dock-clearance)+0.75rem)] pt-[calc(68px+env(safe-area-inset-top))] sm:px-4 lg:[scrollbar-gutter:stable] lg:px-6 lg:pb-3 lg:pt-4">
              <div data-route-stage="true" className="min-w-0">
                <NoiDungTrangSkeleton pathname={pathname} search={search} treHienThi={false} />
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Floating Bottom Dock 4 tab trên Mobile (< 1024px) — khớp 1:1 MobileFloatingDock & làm nổi đúng tab hiện tại */}
      <div
        aria-hidden="true"
        className="tg-dock-fixed-stage pointer-events-none fixed inset-0 z-[48] lg:hidden"
      >
        <div className="tg-dock-bar-wrap pointer-events-none absolute inset-x-0 bottom-[var(--tg-dock-bottom)] z-10 flex items-center justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <div className="tg-glass-dock flex h-[var(--tg-dock-h)] w-full max-w-[388px] items-center rounded-full p-1">
            {[0, 1, 2, 3].map((slotIdx) => {
              const isActive = slotIdx === layTabDockMobileActive(pathname);
              return (
                <div
                  key={slotIdx}
                  className={cn(
                    'flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full px-1',
                    isActive && 'bg-[var(--primary-soft)]',
                  )}
                >
                  <Skeleton
                    surface="canvas"
                    className={
                      slotIdx === 3
                        ? 'h-[24px] w-[24px] shrink-0 rounded-full'
                        : 'h-[20px] w-[20px] shrink-0 rounded-[6px]'
                    }
                  />
                  <Skeleton surface="canvas" className="h-2.5 w-11 max-w-full rounded-full" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Khung skeleton kết quả tìm kiếm toàn hệ thống cho Desktop Command Palette (`Ctrl+K`)
 * và Mobile Global Search Overlay (`tg-search-overlay-stage`).
 */
export function TimKiemToanCucSkeleton({
  variant,
  rows = 4,
}: {
  variant: 'desktop' | 'mobile';
  rows?: number;
}) {
  if (variant === 'mobile') {
    return (
      <MobileListSkeleton
        rows={rows}
        leading="sm-square"
        lines={2}
        trailing="chevron"
        density="compact"
        treHienThi={false}
        ariaLabel="Đang tìm kiếm trên toàn hệ thống"
      />
    );
  }

  return (
    <SkeletonRegion
      treHienThi={false}
      ariaLabel="Đang tìm kiếm trên toàn hệ thống"
      className="space-y-0.5 py-1"
    >
      <div className="px-3.5 pb-1 pt-1.5">
        <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
      </div>
      {[
        { titleW: '48%', subW: '34%' },
        { titleW: '62%', subW: '42%' },
        { titleW: '54%', subW: '30%' },
        { titleW: '44%', subW: '38%' },
      ]
        .slice(0, rows)
        .map((row, idx) => (
          <div
            key={idx}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[var(--radius-8)] px-3.5 py-1.5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Skeleton className="h-4 w-4 shrink-0 rounded-[4px]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton
                  className="h-4 rounded-[var(--radius-4)]"
                  style={{ width: row.titleW }}
                />
                <Skeleton
                  className="h-3.5 rounded-[var(--radius-4)]"
                  style={{ width: row.subW }}
                />
              </div>
            </div>
            <Skeleton className="h-3.5 w-14 shrink-0 rounded-[var(--radius-4)]" />
          </div>
        ))}
    </SkeletonRegion>
  );
}
