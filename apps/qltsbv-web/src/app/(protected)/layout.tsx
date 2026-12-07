'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, type ReactNode } from 'react';
import { KhungUngDung } from '@/components/layout/khung-ung-dung';
import { BuocDoiMatKhauGate } from '@/components/phan-quyen/buoc-doi-mat-khau-gate';
import { HopThoaiTuChoiToanCuc } from '@/components/phan-quyen/hop-thoai-tu-choi-toan-cuc';
import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/empty-error-state';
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
  const { nguoiDung, isLoading, isError, error, refetch } = useNguoiDungHienTai();

  const isUnauthorized = error instanceof ApiClientError && error.status === 401;

  useEffect(() => {
    if (isUnauthorized) {
      router.replace('/dang-nhap');
    }
  }, [isUnauthorized, router]);

  if (isLoading || isUnauthorized) {
    return (
      <div className="mac-desktop-canvas flex min-h-dvh w-full max-w-full bg-[var(--bg-canvas)]">
        {/* Khớp kích thước Sidebar desktop (264px) để tránh nhảy ngang khi phiên xác thực xong */}
        <aside className="hidden w-[264px] shrink-0 py-3 pl-3 lg:block" aria-hidden="true">
          <div className="mac-glass-sidebar sticky top-3 h-[calc(100dvh-1.5rem)] rounded-[var(--radius-window)] p-3 space-y-4">
            <Skeleton className="h-9 w-36 rounded-[var(--radius-6)]" />
            <div className="space-y-2 pt-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full rounded-[var(--radius-4)]" />
              ))}
            </div>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Khớp kích thước Toolbar nổi (h-13) và lề Main */}
          <div
            className="mac-glass-toolbar mx-3.5 mt-3 flex h-13 items-center justify-between rounded-[var(--radius-toolbar)] px-3 sm:mx-4 sm:px-3.5 lg:mx-6 lg:px-4"
            aria-hidden="true"
          >
            <Skeleton className="h-5 w-32 rounded-full" />
            <div className="flex items-center gap-2">
              <Skeleton className="hidden h-8 w-28 rounded-full sm:block" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
          </div>
          <main className="min-w-0 flex-1 px-3.5 pb-8 pt-5 sm:px-4 sm:pt-6 lg:px-6 lg:pt-6">
            <div className="space-y-4">
              <Skeleton className="h-8 w-52 rounded-[var(--radius-6)]" />
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                <Skeleton className="h-24 rounded-[var(--radius-12)]" />
                <Skeleton className="h-24 rounded-[var(--radius-12)]" />
              </div>
              <Skeleton className="h-[460px] w-full rounded-[var(--radius-12)]" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (isError || !nguoiDung) {
    return (
      <div className="mac-backdrop-login flex min-h-dvh items-center justify-center p-4 sm:p-6">
        <div className="mac-glass-surface w-full max-w-md space-y-4 rounded-[var(--radius-window)] p-6">
          <ErrorState
            tieuDe="Mất kết nối máy chủ"
            thongDiep={
              error instanceof Error ? error.message : 'Không thể kết nối API QLTSBV.'
            }
            onThuLai={() => void refetch()}
          />
          <div className="flex justify-end">
            <Button asChild variant="primary" className="rounded-[12px]">
              <Link href="/dang-nhap">Đăng nhập</Link>
            </Button>
          </div>
        </div>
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
