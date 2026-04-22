import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { AppShell } from './components/AppShell';

export const metadata: Metadata = {
  title: '교육과정 관리 에이전트',
  description: '전략, 재무, HR, SCM, 마케팅 교육과정 통합 관리',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </head>
      <body className="min-h-full">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
