'use client';

import { useEffect, useState } from 'react';

export function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        // Tell SW to schedule the alarm
        const send = () => reg.active?.postMessage({ type: 'SCHEDULE_ALARM' });
        if (reg.active) {
          send();
        } else {
          reg.addEventListener('updatefound', () => {
            reg.installing?.addEventListener('statechange', () => {
              if (reg.active) send();
            });
          });
        }

        // Listen for alarm fire from SW
        navigator.serviceWorker.addEventListener('message', (e) => {
          if (e.data?.type === 'ALARM_FIRE') {
            const today = new Date().toISOString().split('T')[0];
            const key = 'diary-alarm-last-fired';
            if (localStorage.getItem(key) !== today) {
              localStorage.setItem(key, today);
              new Notification('오늘의 일기를 작성해요', {
                body: '하루를 기록하는 시간입니다. 일기를 쓰러 가볼까요?',
                icon: '/icons/pwa-192.png',
                tag: 'daily-diary',
              });
            }
          }
        });
      });
    }

    // Capture install prompt (Android Chrome)
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setInstalled(true));

    // Check if already running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    const prompt = installPrompt as BeforeInstallPromptEvent;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };

  if (installed || !installPrompt) return null;

  return (
    <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 100, background: 'white', borderRadius: 16, border: '1px solid rgba(112,115,124,0.16)', boxShadow: '0 12px 32px rgba(23,23,23,0.10)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12, minWidth: 280 }}>
      <img src="/icons/pwa-192.png" width={36} height={36} alt="" style={{ borderRadius: 8 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#171719' }}>홈 화면에 추가</div>
        <div style={{ fontSize: 12, fontWeight: 500, color: '#70737C' }}>앱처럼 설치해서 사용해요</div>
      </div>
      <button
        onClick={handleInstall}
        style={{ padding: '7px 14px', borderRadius: 10, background: '#0066FF', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}
      >
        설치
      </button>
    </div>
  );
}

// Type augmentation for beforeinstallprompt
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
