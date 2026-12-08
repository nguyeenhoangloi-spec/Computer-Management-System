'use client';

import { TooltipProvider } from '@radix-ui/react-tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from 'next-themes';
import { useEffect, useState, type ReactNode } from 'react';
import { GlobalRipple } from '@/components/ui/global-ripple';
import { MacToaster } from '@/components/ui/mac-toaster';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

const GLASS_STORAGE_KEY = 'qltsbv-glass';

function DongBoCheDoKinh() {
  const { resolvedTheme } = useTheme();
  const cheDoKinh = useGiaoDienStore((s) => s.cheDoKinh);
  const setCheDoKinh = useGiaoDienStore((s) => s.setCheDoKinh);
  const [daTai, setDaTai] = useState(false);

  // Đồng bộ thanh địa chỉ / status bar di động (meta theme-color) khi đổi Sáng/Tối thủ công
  // Cập nhật tất cả thẻ theme-color hiện có (kể cả thẻ có media query từ Next.js viewport)
  // vì iOS Safari luôn chọn thẻ theme-color đầu tiên khớp điều kiện theo thứ tự DOM.
  useEffect(() => {
    const mauNen = resolvedTheme === 'dark' ? '#0b0b0d' : '#f5f5f7';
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

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GLASS_STORAGE_KEY);
      if (saved === 'glass' || saved === 'tinted') {
        setCheDoKinh(saved);
      }
    } catch {
      // Bo qua khi trinh duyet chan localStorage
    } finally {
      setDaTai(true);
    }
  }, [setCheDoKinh]);

  useEffect(() => {
    if (!daTai) return;
    document.documentElement.dataset.glass = cheDoKinh;
    try {
      window.localStorage.setItem(GLASS_STORAGE_KEY, cheDoKinh);
    } catch {
      // Bo qua khi trinh duyet chan localStorage
    }
  }, [cheDoKinh, daTai]);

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
          <DongBoCheDoKinh />
          <GlobalRipple />
          {children}
          <MacToaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
