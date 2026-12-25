'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, type ReactNode } from 'react';
import { KhungUngDung } from '@/components/layout/khung-ung-dung';
import { BuocDoiMatKhauGate } from '@/components/phan-quyen/buoc-doi-mat-khau-gate';
import { HopThoaiTuChoiToanCuc } from '@/components/phan-quyen/hop-thoai-tu-choi-toan-cuc';
import { AnhMinhHoaLoi } from '@/components/ui/anh-minh-hoa-loi';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/empty-error-state';
import {
  DataTableSkeleton,
  MobileListSkeleton,
  type DataTableSkeletonColumn,
} from '@/components/ui/skeleton-patterns';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import { GlassPanel } from '@/components/ui/surface';
import { NGUOI_DUNG_QUERY_KEY, useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError } from '@/lib/api-client';
import { ghiNhanDieuHuong } from '@/lib/lich-su-dieu-huong';
import { xoaCookiePhienClient } from '@/lib/remember-login';

function TheoDoiLichSuDieuHuong() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    if (pathname) {
      ghiNhanDieuHuong(pathname, search);
    }
  }, [pathname, search]);

  return null;
}

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname() ?? '';
  const daChuyenDangNhapRef = useRef(false);
  const { nguoiDung, isLoading, isFetching, isError, error, refetch } = useNguoiDungHienTai();

  const isUnauthorized = error instanceof ApiClientError && error.status === 401;

  useEffect(() => {
    if (!isUnauthorized || daChuyenDangNhapRef.current) return;
    daChuyenDangNhapRef.current = true;
    // Clear client session marker and non-auth caches before redirecting so /dang-nhap cannot bounce back
    xoaCookiePhienClient();
    void queryClient.cancelQueries();
    queryClient.removeQueries({
      predicate: (q) => q.queryKey[0] !== NGUOI_DUNG_QUERY_KEY[0],
    });
    router.replace('/dang-nhap');
  }, [isUnauthorized, queryClient, router]);

  useEffect(() => {
    return () => {
      if (daChuyenDangNhapRef.current) {
        queryClient.clear();
      }
    };
  }, [queryClient]);

  if (isLoading || isUnauthorized) {
    const laTrangKpi = pathname === '/' || pathname.startsWith('/tong-quan');
    const laTrangTheLuoi =
      pathname.startsWith('/quan-tri/vai-tro') || pathname.startsWith('/nhom-tai-san');
    const laTrangCaiDat =
      pathname.startsWith('/ho-so') || pathname.startsWith('/quan-tri/cau-hinh');

    return (
      <div className="flex min-h-svh w-full max-w-full flex-col bg-[var(--tg-mobile-canvas)] lg:h-dvh lg:overflow-hidden lg:bg-[var(--bg-shell)]">
        {/* Skeleton Top Bar Mobile khớp 1:1 Header nổi không viền 44px chuẩn Telegram */}
        <div
          className="flex h-[calc(44px+max(0.625rem,env(safe-area-inset-top))+0.5rem)] items-center justify-between gap-2.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.625rem,env(safe-area-inset-top))] pb-2 lg:hidden"
          aria-hidden="true"
        >
          <Skeleton className="h-[44px] w-[44px] rounded-full" />
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-[44px] w-[84px] rounded-full" />
        </div>
        {/* Khớp kích thước Top Bar Desktop full-width (h-12) */}
        <div
          className="mac-docked-toolbar hidden h-12 shrink-0 items-center justify-between px-3.5 lg:flex"
          aria-hidden="true"
        >
          <div className="mac-skeleton-delayed flex items-center">
            <div className="flex items-center gap-1.5 lg:w-[230px]">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-7 w-7 rounded-full" />
            </div>
            <Skeleton className="h-4 w-32 rounded-full" />
          </div>
          <div className="mac-skeleton-delayed flex items-center gap-1">
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1">
          {/* Khớp kích thước Sidebar desktop (244px) nằm dưới Top Bar */}
          <aside className="hidden w-[244px] shrink-0 lg:block" aria-hidden="true">
            <div className="mac-skeleton-delayed h-full p-2.5 space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full rounded-full" />
              ))}
            </div>
          </aside>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:pb-2 lg:pr-2">
            <main className="min-w-0 flex-1 bg-[var(--tg-mobile-canvas)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[var(--tg-dock-clearance)] pt-2 sm:px-4 sm:pt-3 lg:h-full lg:overflow-hidden lg:bg-[var(--bg-canvas)] lg:[scrollbar-gutter:stable] lg:rounded-[var(--radius-8)] lg:px-6 lg:pb-3 lg:pt-4">
              <div className="mac-skeleton-delayed space-y-3 md:space-y-4">
                <div className="hidden min-h-9 items-center justify-between gap-2 md:flex">
                  <Skeleton className="h-7 w-40 rounded-[var(--radius-6)]" />
                  <Skeleton className="h-9 w-24 rounded-full" />
                </div>
                {laTrangKpi ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="apple-store-card flex h-[104px] flex-col justify-between p-4 lg:h-[116px] lg:p-5"
                        >
                          <Skeleton className="h-3.5 w-24 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-7 w-16 rounded-[var(--radius-6)]" />
                          <Skeleton className="h-3 w-28 rounded-[var(--radius-4)]" />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-3">
                      <div className="mac-card flex h-[320px] flex-col justify-between p-4 sm:h-[404px] sm:p-5 xl:col-span-2">
                        <Skeleton className="h-5 w-52 rounded-[var(--radius-4)]" />
                        <div className="mt-4 flex flex-1 flex-col justify-between py-2">
                          {[88, 72, 64, 52, 44, 34].map((w, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <Skeleton className="h-3.5 w-28 shrink-0 rounded-[var(--radius-4)] sm:w-36" />
                              <Skeleton className="h-3.5 rounded-r-full" style={{ width: `${w}%` }} />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mac-card flex h-[320px] flex-col justify-between p-4 sm:h-[404px] sm:p-5">
                        <Skeleton className="h-5 w-36 rounded-[var(--radius-4)]" />
                        <div className="flex flex-1 items-center justify-center">
                          <div className="relative flex h-36 w-36 items-center justify-center">
                            <Skeleton className="h-36 w-36 rounded-full" />
                            <div
                              aria-hidden="true"
                              className="absolute h-20 w-20 rounded-full bg-[var(--bg-surface)]"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Skeleton className="h-3.5 w-3/4 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-3.5 w-1/2 rounded-[var(--radius-4)]" />
                        </div>
                      </div>
                    </div>
                  </>
                ) : laTrangTheLuoi ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="mac-card space-y-3 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <Skeleton className="h-5 w-36 rounded-[var(--radius-4)]" />
                          <Skeleton className="h-6 w-20 rounded-full" />
                        </div>
                        <Skeleton className="h-4 w-full rounded-[var(--radius-4)]" />
                        <Skeleton className="h-4 w-2/3 rounded-[var(--radius-4)]" />
                      </div>
                    ))}
                  </div>
                ) : laTrangCaiDat ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className="mac-card flex items-center justify-between gap-3 p-4"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
                          <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-4 w-44 max-w-full rounded-[var(--radius-4)]" />
                            <Skeleton className="h-3.5 w-64 max-w-full rounded-[var(--radius-4)]" />
                          </div>
                        </div>
                        <Skeleton className="h-7 w-16 shrink-0 rounded-full" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="hidden items-center justify-between gap-2 md:flex">
                      <Skeleton className="h-9 flex-1 rounded-full sm:max-w-[320px]" />
                      <Skeleton className="h-9 w-32 shrink-0 rounded-full" />
                    </div>
                    <DataTableSkeleton
                      columns={
                        [
                          { width: '13%', variant: 'code' },
                          { width: '28%', variant: 'primary-sub' },
                          { width: '21%', variant: 'text' },
                          { width: '16%', variant: 'text' },
                          { width: '12%', variant: 'badge' },
                          { width: '10%', variant: 'actions', align: 'right' },
                        ] satisfies DataTableSkeletonColumn[]
                      }
                      rows={8}
                      className="hidden md:flex"
                    />
                    <MobileListSkeleton rows={5} className="md:hidden" />
                  </>
                )}
              </div>
            </main>
          </div>
        </div>
        {/* Skeleton Floating Bottom Dock 1 viên thuốc duy nhất trên Mobile */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-[var(--tg-dock-bottom)] z-[var(--z-mobile-dock)] flex items-center justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden"
        >
          <Skeleton className="h-[var(--tg-dock-h)] w-full max-w-[388px] rounded-full" />
        </div>
      </div>
    );
  }

  if (isError || !nguoiDung) {
    const laHetThoiGian =
      error instanceof ApiClientError && error.maLoi === 'YEU_CAU_HET_THOI_GIAN';
    const tieuDeLoi = laHetThoiGian ? 'Máy chủ phản hồi chậm' : 'Chưa kết nối được máy chủ';
    const noiDungLoi =
      error instanceof Error && error.message
        ? error.message
        : 'Hệ thống tạm thời chưa phản hồi.\nKiểm tra lại kết nối mạng nội bộ rồi thử lại.';

    return (
      <main className="mac-backdrop-login mac-login-page-bg flex min-h-svh items-center justify-center px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
        <GlassPanel
          radius="sheet"
          className="mac-empty-enter w-full max-w-[440px] p-6 text-center sm:p-9"
        >
          <div role="alert" className="flex flex-col items-center">
            <div className="w-full pt-1">
              <AnhMinhHoaLoi
                loai="mat-ket-noi"
                className="mx-auto h-auto w-full max-w-[296px]"
              />
            </div>
            <h1 className="mt-5 text-[length:var(--text-alert-title)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)] text-balance">
              {tieuDeLoi}
            </h1>
            <p className="mt-2 whitespace-pre-line text-[length:var(--text-label)] leading-relaxed text-[var(--text-primary)] opacity-75 text-pretty [overflow-wrap:anywhere]">
              {noiDungLoi}
            </p>
            <div className="mt-7 flex w-full flex-col gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="lg"
                dangTai={isFetching}
                className="w-full"
                onClick={() => void refetch()}
              >
                <RefreshSpinIcon className="h-[var(--icon-lg)] w-[var(--icon-lg)]" />
                Thử lại
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full">
                <Link href="/dang-nhap">Về trang đăng nhập</Link>
              </Button>
            </div>
          </div>
        </GlassPanel>
      </main>
    );
  }

  if (nguoiDung.buocDoiMatKhau) {
    return <BuocDoiMatKhauGate nguoiDung={nguoiDung} />;
  }

  return (
    <KhungUngDung nguoiDung={nguoiDung}>
      <Suspense fallback={null}>
        <TheoDoiLichSuDieuHuong />
      </Suspense>
      {children}
      <HopThoaiTuChoiToanCuc />
    </KhungUngDung>
  );
}
