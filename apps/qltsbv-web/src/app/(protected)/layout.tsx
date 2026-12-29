'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, type ReactNode } from 'react';
import { KhungUngDung } from '@/components/layout/khung-ung-dung';
import { KhungUngDungSkeleton } from '@/components/layout/khung-ung-dung-skeleton';
import { BuocDoiMatKhauGate } from '@/components/phan-quyen/buoc-doi-mat-khau-gate';
import { HopThoaiTuChoiToanCuc } from '@/components/phan-quyen/hop-thoai-tu-choi-toan-cuc';
import { AnhMinhHoaLoi } from '@/components/ui/anh-minh-hoa-loi';
import { Button } from '@/components/ui/button';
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

function KhungUngDungSkeletonTheoUrl({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  return <KhungUngDungSkeleton pathname={pathname} search={searchParams.toString()} />;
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
    return (
      <Suspense fallback={<KhungUngDungSkeleton pathname={pathname} />}>
        <KhungUngDungSkeletonTheoUrl pathname={pathname} />
      </Suspense>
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
