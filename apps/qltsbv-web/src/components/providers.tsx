'use client';

import { TooltipProvider } from '@radix-ui/react-tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from 'next-themes';
import { useEffect, useState, type ReactNode } from 'react';
import { MacToaster } from '@/components/ui/mac-toaster';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

const GLASS_STORAGE_KEY = 'qltsbv-glass';

function DongBoCheDoKinh() {
  const { resolvedTheme } = useTheme();
  const cheDoKinh = useGiaoDienStore((s) => s.cheDoKinh);
  const setCheDoKinh = useGiaoDienStore((s) => s.setCheDoKinh);
  const [daTai, setDaTai] = useState(false);

  // Đồng bộ thanh địa chỉ / status bar di động (meta theme-color) khi đổi Sáng/Tối thủ công
  useEffect(() => {
    const mauNen = resolvedTheme === 'dark' ? '#0b0b0d' : '#f5f5f7';
    document.documentElement.style.colorScheme = resolvedTheme === 'dark' ? 'dark' : 'light';
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][data-qltsbv-theme]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.dataset.qltsbvTheme = 'true';
      document.head.appendChild(meta);
    }
    meta.content = mauNen;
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
        <TooltipProvider delayDuration={250} skipDelayDuration={250}>
          <DongBoCheDoKinh />
          {children}
          <MacToaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
