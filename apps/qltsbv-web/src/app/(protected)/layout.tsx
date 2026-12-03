'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, type ReactNode } from 'react';
import { KhungUngDung } from '@/components/layout/khung-ung-dung';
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
      <div className="flex min-h-screen bg-[var(--bg-canvas)] p-6">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <Skeleton className="h-12 w-full rounded-[16px]" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Skeleton className="h-24 rounded-[var(--radius-12)]" />
            <Skeleton className="h-24 rounded-[var(--radius-12)]" />
            <Skeleton className="h-24 rounded-[var(--radius-12)]" />
            <Skeleton className="h-24 rounded-[var(--radius-12)]" />
          </div>
          <Skeleton className="h-80 w-full rounded-[var(--radius-12)]" />
        </div>
      </div>
    );
  }

  if (isError || !nguoiDung) {
    return (
      <div className="mac-backdrop-login flex min-h-screen items-center justify-center p-4 sm:p-6">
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

  return (
    <KhungUngDung nguoiDung={nguoiDung}>
      <Suspense fallback={null}>
        <TheoDoiLichSuDieuHuong />
      </Suspense>
      {children}
    </KhungUngDung>
  );
}
