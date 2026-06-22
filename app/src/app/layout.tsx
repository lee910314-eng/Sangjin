import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { AppShell } from './components/AppShell';
import { PwaRegister } from './components/PwaRegister';

export const metadata: Metadata = {
  title: '교육과정 관리 에이전트',
  description: '전략, 재무, HR, SCM, 마케팅 교육과정 통합 관리',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '나의 일기',
  },
};

export const viewport: Viewport = {
  themeColor: '#0066FF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
        <link rel="apple-touch-icon" href="/icons/pwa-192.png" />
      </head>
      <body className="min-h-full">
        <Providers>
          <AppShell>{children}</AppShell>
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
