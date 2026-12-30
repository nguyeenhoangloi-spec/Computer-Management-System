'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { ThemeProvider, useTheme } from 'next-themes';
import { useEffect, useState, type ReactNode } from 'react';
import { BreakUiDevToggle } from '@/components/dev/break-ui-toggle';
import { ChuyenTiepLogoDangNhap } from '@/components/layout/chuyen-tiep-logo-dang-nhap';
import { lamAmAnhMinhHoaLoi } from '@/components/ui/anh-minh-hoa-loi';
import { GlobalRipple } from '@/components/ui/global-ripple';
import { MacToaster } from '@/components/ui/mac-toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  STORAGE_KEY_BANG_TRUOT_PHAI,
  STORAGE_KEY_BO_BIEU_TUONG,
  STORAGE_KEY_KINH_NOI_HOP_THOAI,
  STORAGE_KEY_MUC_HIEU_UNG,
  chuyenKieuKinhSangDataset,
  useGiaoDienStore,
} from '@/stores/giao-dien.store';

function DongBoMauGiaoDien() {
  const { resolvedTheme, forcedTheme } = useTheme();
  const themeHienTai = forcedTheme ?? resolvedTheme;
  const mucHieuUng = useGiaoDienStore((s) => s.mucHieuUng);
  const daNapMucHieuUng = useGiaoDienStore((s) => s.daNapMucHieuUng);
  const napMucHieuUngTuBoNho = useGiaoDienStore((s) => s.napMucHieuUngTuBoNho);
  const bangTruotPhai = useGiaoDienStore((s) => s.bangTruotPhai);
  const daNapBangTruotPhai = useGiaoDienStore((s) => s.daNapBangTruotPhai);
  const napBangTruotPhaiTuBoNho = useGiaoDienStore((s) => s.napBangTruotPhaiTuBoNho);
  const boBieuTuong = useGiaoDienStore((s) => s.boBieuTuong);
  const daNapBoBieuTuong = useGiaoDienStore((s) => s.daNapBoBieuTuong);
  const napBoBieuTuongTuBoNho = useGiaoDienStore((s) => s.napBoBieuTuongTuBoNho);
  const kieuKinhHopThoai = useGiaoDienStore((s) => s.kieuKinhHopThoai);
  const daNapKinhNoiHopThoai = useGiaoDienStore((s) => s.daNapKinhNoiHopThoai);
  const napKinhNoiHopThoaiTuBoNho = useGiaoDienStore((s) => s.napKinhNoiHopThoaiTuBoNho);
  const dongBoTuyChonGiaoDienTuBoNho = useGiaoDienStore((s) => s.dongBoTuyChonGiaoDienTuBoNho);
  const napBoCucBangNocoTuBoNho = useGiaoDienStore((s) => s.napBoCucBangNocoTuBoNho);

  // Đồng bộ thanh địa chỉ / status bar di động (meta theme-color) khi đổi Sáng/Tối hoặc đổi ngưỡng Mobile ↔ Desktop
  // Cập nhật tất cả thẻ theme-color hiện có (kể cả thẻ có media query từ Next.js viewport)
  // vì iOS Safari luôn chọn thẻ theme-color đầu tiên khớp điều kiện theo thứ tự DOM.
  useEffect(() => {
    const laToi = themeHienTai === 'dark';
    document.documentElement.style.colorScheme = laToi ? 'dark' : 'light';
    const mqCompact = window.matchMedia('(max-width: 1023px)');

    const capNhatThemeColor = () => {
      const mauNen = mqCompact.matches
        ? laToi
          ? '#171d27'
          : '#f1f2f5'
        : laToi
          ? '#181818'
          : '#e6e6e6';
      const existingMetas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
      if (existingMetas.length > 0) {
        existingMetas.forEach((m) => {
          m.content = mauNen;
        });
      } else {
        const meta = document.createElement('meta');
        meta.name = 'theme-color';
        meta.dataset.qltsbvTheme = 'true';
        meta.content = mauNen;
        document.head.appendChild(meta);
      }
    };

    capNhatThemeColor();
    mqCompact.addEventListener('change', capNhatThemeColor);
    return () => {
      mqCompact.removeEventListener('change', capNhatThemeColor);
    };
  }, [themeHienTai]);

  // Nạp và đồng bộ mức hiệu ứng, khung trượt phải, bộ biểu tượng và lớp kính hộp thoại từ localStorage
  useEffect(() => {
    napMucHieuUngTuBoNho();
    napBangTruotPhaiTuBoNho();
    napBoBieuTuongTuBoNho();
    napKinhNoiHopThoaiTuBoNho();
    napBoCucBangNocoTuBoNho();
  }, [
    napMucHieuUngTuBoNho,
    napBangTruotPhaiTuBoNho,
    napBoBieuTuongTuBoNho,
    napKinhNoiHopThoaiTuBoNho,
    napBoCucBangNocoTuBoNho,
  ]);

  // Đồng bộ tức thì khi người dùng đổi Hiệu ứng kính mờ / giao diện ở tab khác hoặc quay lại tab này
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === null ||
        e.key === STORAGE_KEY_KINH_NOI_HOP_THOAI ||
        e.key === STORAGE_KEY_MUC_HIEU_UNG ||
        e.key === STORAGE_KEY_BANG_TRUOT_PHAI ||
        e.key === STORAGE_KEY_BO_BIEU_TUONG
      ) {
        dongBoTuyChonGiaoDienTuBoNho();
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        dongBoTuyChonGiaoDienTuBoNho();
      }
    };
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [dongBoTuyChonGiaoDienTuBoNho]);

  // Làm ấm sẵn 2 ảnh minh họa lỗi (~35 KB) lúc trình duyệt rảnh để không vỡ ảnh khi máy chủ mất kết nối
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(() => {
        void lamAmAnhMinhHoaLoi();
      }, { timeout: 2500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = window.setTimeout(() => {
      void lamAmAnhMinhHoaLoi();
    }, 1000);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!daNapMucHieuUng) return;
    document.documentElement.dataset.uiLevel = String(mucHieuUng);
  }, [daNapMucHieuUng, mucHieuUng]);

  useEffect(() => {
    if (!daNapBangTruotPhai) return;
    document.documentElement.dataset.uiPanelMode = bangTruotPhai ? 'right' : 'center';
  }, [daNapBangTruotPhai, bangTruotPhai]);

  useEffect(() => {
    if (!daNapBoBieuTuong) return;
    document.documentElement.dataset.uiIconPack = boBieuTuong;
  }, [daNapBoBieuTuong, boBieuTuong]);

  useEffect(() => {
    if (!daNapKinhNoiHopThoai) return;
    document.documentElement.dataset.uiPopupGlass = chuyenKieuKinhSangDataset(kieuKinhHopThoai);
  }, [daNapKinhNoiHopThoai, kieuKinhHopThoai]);

  // Dọn dữ liệu chế độ nền đục cũ nếu trình duyệt từng lưu trước đây
  useEffect(() => {
    delete document.documentElement.dataset.glass;
    try {
      window.localStorage.removeItem('qltsbv-glass');
    } catch {
      // Bo qua khi trinh duyet chan localStorage
    }
  }, []);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const forcedTheme =
    pathname === '/dang-nhap' ||
    pathname?.startsWith('/dang-nhap/') ||
    pathname === '/quen-mat-khau' ||
    pathname?.startsWith('/quen-mat-khau/')
      ? 'light'
      : undefined;
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      forcedTheme={forcedTheme}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={240} skipDelayDuration={350}>
          <DongBoMauGiaoDien />
          <GlobalRipple />
          {children}
          <ChuyenTiepLogoDangNhap />
          <MacToaster />
          {process.env.NODE_ENV === 'development' ? <BreakUiDevToggle /> : null}
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
