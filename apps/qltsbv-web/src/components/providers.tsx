'use client';

import { TooltipProvider } from '@radix-ui/react-tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useEffect, useState, type ReactNode } from 'react';
import { MacToaster } from '@/components/ui/mac-toaster';
import { useGiaoDienStore } from '@/stores/giao-dien.store';

const GLASS_STORAGE_KEY = 'qltsbv-glass';

function DongBoCheDoKinh() {
  const cheDoKinh = useGiaoDienStore((s) => s.cheDoKinh);
  const setCheDoKinh = useGiaoDienStore((s) => s.setCheDoKinh);
  const [daTai, setDaTai] = useState(false);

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
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={250}>
          <DongBoCheDoKinh />
          {children}
          <MacToaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
