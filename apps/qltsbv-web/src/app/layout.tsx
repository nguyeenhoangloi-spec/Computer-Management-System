import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { Roboto } from 'next/font/google';
import type { ReactNode } from 'react';
import messages from '../../messages/vi.json';
import { Providers } from '../components/providers';
import '@qltsbv/ui/tokens.css';
import './globals.css';

const roboto = Roboto({
  subsets: ['vietnamese', 'latin', 'latin-ext'],
  weight: 'variable',
  variable: '--font-roboto',
  display: 'optional',
  preload: true,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f5f7' },
    { media: '(prefers-color-scheme: dark)', color: '#181818' },
  ],
};

export const metadata: Metadata = {
  title: 'Phòng CNTT — Quản lý Tài sản Bệnh viện',
  description:
    'Hệ thống Quản lý Tài sản và Hạ tầng CNTT Bệnh viện — Quản trị tập trung thiết bị, cấu hình và vòng đời tài sản.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={roboto.variable}
    >
      <body className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <NextIntlClientProvider locale="vi" messages={messages} timeZone="Asia/Ho_Chi_Minh">
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
