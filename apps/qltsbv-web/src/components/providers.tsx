'use client';

import { TooltipProvider } from '@radix-ui/react-tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from 'next-themes';
import { useEffect, useState, type ReactNode } from 'react';
import { GlobalRipple } from '@/components/ui/global-ripple';
import { MacToaster } from '@/components/ui/mac-toaster';

function DongBoMauGiaoDien() {
  const { resolvedTheme } = useTheme();

  // Đồng bộ thanh địa chỉ / status bar di động (meta theme-color) khi đổi Sáng/Tối thủ công
  // Cập nhật tất cả thẻ theme-color hiện có (kể cả thẻ có media query từ Next.js viewport)
  // vì iOS Safari luôn chọn thẻ theme-color đầu tiên khớp điều kiện theo thứ tự DOM.
  useEffect(() => {
    const mauNen = resolvedTheme === 'dark' ? '#181818' : '#f5f5f7';
    document.documentElement.style.colorScheme = resolvedTheme === 'dark' ? 'dark' : 'light';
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
  }, [resolvedTheme]);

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
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={320} skipDelayDuration={400}>
          <DongBoMauGiaoDien />
          <GlobalRipple />
          {children}
          <MacToaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
