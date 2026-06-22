'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileUploadModal } from '@/features/upload/components/FileUploadModal';

const NAV_ITEMS = [
  { href: '/', label: '타임라인', icon: '▦' },
  { href: '/overview', label: '과정 개요', icon: '☰' },
  { href: '/result', label: '과정 결과', icon: '▤' },
  { href: '/diary', label: '나의 일기', icon: null },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showUpload, setShowUpload] = useState(false);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar nav */}
      <nav style={{ width: 56, flexShrink: 0, background: '#0A0F1E', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12, gap: 4, zIndex: 20 }}>
        {/* Logo */}
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="2" y="2" width="6" height="6" rx="1.5" fill="white" />
            <rect x="10" y="2" width="6" height="6" rx="1.5" fill="white" opacity="0.6" />
            <rect x="2" y="10" width="6" height="6" rx="1.5" fill="white" opacity="0.6" />
            <rect x="10" y="10" width="6" height="6" rx="1.5" fill="white" opacity="0.4" />
          </svg>
        </div>

        {NAV_ITEMS.map(({ href, label, icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} title={label}
              style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, textDecoration: 'none', fontSize: 16, background: active ? 'var(--color-primary)' : 'transparent', color: active ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'all 0.15s' }}>
              {icon ?? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </Link>
          );
        })}

        {/* Upload button */}
        <div style={{ marginTop: 'auto', marginBottom: 12 }}>
          <button onClick={() => setShowUpload(true)} title="파일 업로드"
            style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, border: '1.5px dashed rgba(255,255,255,0.3)', background: 'transparent', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 20, transition: 'all 0.15s' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2v8M4 6l4-4 4 4M2 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>{children}</div>

      {showUpload && <FileUploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}
