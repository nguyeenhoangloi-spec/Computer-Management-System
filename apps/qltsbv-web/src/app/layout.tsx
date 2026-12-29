import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { Roboto } from 'next/font/google';
import type { ReactNode } from 'react';
import messages from '../../messages/vi.json';
import { Providers } from '../components/providers';
import { TEN_HE_THONG_NGAN } from '../lib/thuat-ngu';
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
    { media: '(prefers-color-scheme: light)', color: '#f1f2f5' },
    { media: '(prefers-color-scheme: dark)', color: '#171d27' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: TEN_HE_THONG_NGAN,
    template: `%s | ${TEN_HE_THONG_NGAN}`,
  },
  description:
    'Hệ thống Quản lý Hạ tầng CNTT Bệnh viện (QLHT-IT) — Quản trị tập trung máy tính, thiết bị, dịch vụ và giám sát hạ tầng.',
  icons: {
    icon: [{ url: '/brand/logo-bvdnc.png', type: 'image/png', sizes: '180x180' }],
    shortcut: '/brand/logo-bvdnc.png',
    apple: [{ url: '/brand/logo-bvdnc.png', type: 'image/png', sizes: '180x180' }],
  },
};

const UI_LEVEL_INIT_SCRIPT = `(function(){try{var v=localStorage.getItem('qltsbv-ui-level-v1');if(v!=='0'&&v!=='1'&&v!=='2'){if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){v='0';}else if(window.matchMedia&&window.matchMedia('(prefers-reduced-transparency: reduce)').matches){v='1';}else{v='2';}}document.documentElement.dataset.uiLevel=v;document.documentElement.dataset.uiPanelMode=localStorage.getItem('qltsbv-right-sheet-v1')==='1'?'right':'center';var ip=localStorage.getItem('qltsbv-icon-pack-v1');document.documentElement.dataset.uiIconPack=ip==='toi-gian'?'toi-gian':'kinh-mo';var pg=localStorage.getItem('qltsbv-popup-glass-v1');document.documentElement.dataset.uiPopupGlass=(pg==='2'||pg==='kinh-xanh-ngoc'||pg==='ngoc')?'ngoc':(pg==='1'||pg==='kinh-trong'||pg==='qlht')?'qlht':'default';}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={roboto.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: UI_LEVEL_INIT_SCRIPT }} />
      </head>
      <body className="min-h-svh bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <NextIntlClientProvider locale="vi" messages={messages} timeZone="Asia/Ho_Chi_Minh">
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
