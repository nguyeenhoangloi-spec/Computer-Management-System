'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, type ReactNode } from 'react';
import { KhungUngDung } from '@/components/layout/khung-ung-dung';
import { BuocDoiMatKhauGate } from '@/components/phan-quyen/buoc-doi-mat-khau-gate';
import { HopThoaiTuChoiToanCuc } from '@/components/phan-quyen/hop-thoai-tu-choi-toan-cuc';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
import { GlassPanel } from '@/components/ui/surface';
import { useNguoiDungHienTai } from '@/hooks/use-nguoi-dung-hien-tai';
import { ApiClientError } from '@/lib/api-client';
import { ghiNhanDieuHuong } from '@/lib/lich-su-dieu-huong';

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
  const pathname = usePathname() ?? '';
  const { nguoiDung, isLoading, isError, error, refetch } = useNguoiDungHienTai();

  const isUnauthorized = error instanceof ApiClientError && error.status === 401;

  useEffect(() => {
    if (isUnauthorized) {
      router.replace('/dang-nhap');
    }
  }, [isUnauthorized, router]);

  if (isLoading || isUnauthorized) {
    const laTrangKpi =
      pathname === '/' || pathname.startsWith('/tong-quan') || pathname.startsWith('/thiet-bi-cntt');
    const laTrangCaiDat =
      pathname.startsWith('/ho-so') ||
      pathname.startsWith('/quan-tri/cau-hinh') ||
      pathname.startsWith('/quan-tri/vai-tro') ||
      pathname.startsWith('/nhom-tai-san');

    return (
      <div className="mac-shell-frame flex min-h-svh w-full max-w-full flex-col lg:h-dvh lg:overflow-hidden">
        {/* Khớp kích thước Top Bar full-width (h-12) */}
        <div
          className="mac-docked-toolbar flex h-12 shrink-0 items-center justify-between px-3 sm:px-3.5"
          aria-hidden="true"
        >
          <div className="mac-skeleton-delayed flex items-center">
            <div className="flex items-center gap-1.5 lg:w-[230px]">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-7 w-7 rounded-full" />
            </div>
            <Skeleton className="ml-2 h-4 w-32 rounded-full lg:ml-0" />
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
            <main className="min-w-0 flex-1 bg-[var(--bg-canvas)] pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-4 sm:pt-3.5 lg:h-full lg:overflow-hidden lg:[scrollbar-gutter:stable] lg:rounded-[var(--radius-8)] lg:px-6 lg:pb-3 lg:pt-4">
              <div className="mac-skeleton-delayed space-y-4">
                <div className="flex min-h-9 items-center justify-between gap-2">
                  <Skeleton className="h-7 w-40 rounded-[var(--radius-6)]" />
                  <Skeleton className="h-9 w-24 rounded-full" />
                </div>
                {laTrangKpi ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                      <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                      <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                      <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                    </div>
                    <Skeleton className="h-[420px] w-full rounded-[var(--radius-12)]" />
                  </>
                ) : laTrangCaiDat ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-[var(--radius-12)]" />
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-11 flex-1 rounded-full sm:max-w-[320px] md:h-9" />
                      <Skeleton className="h-11 w-11 shrink-0 rounded-full sm:w-32 md:h-9" />
                    </div>
                    <div className="hidden space-y-2 md:block">
                      <Skeleton className="h-10 w-full rounded-[var(--radius-6)]" />
                      {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-11 w-full rounded-[var(--radius-6)]" />
                      ))}
                    </div>
                    <div className="space-y-2.5 md:hidden">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 w-full rounded-[var(--radius-12)]" />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !nguoiDung) {
    return (
      <div className="mac-backdrop-login mac-login-page-bg flex min-h-svh items-center justify-center p-4 sm:p-6">
        <GlassPanel radius="sheet" className="w-full max-w-md space-y-4 p-6 sm:p-7">
          <ErrorState
            tieuDe="Mất kết nối máy chủ"
            thongDiep={
              error instanceof Error
                ? error.message
                : 'Không thể kết nối tới máy chủ hệ thống. Vui lòng kiểm tra mạng nội bộ và thử lại.'
            }
            onThuLai={() => void refetch()}
          />
          <div className="flex justify-end">
            <Button asChild variant="primary" className="rounded-[var(--radius-control)]">
              <Link href="/dang-nhap">Đăng nhập</Link>
            </Button>
          </div>
        </GlassPanel>
      </div>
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
