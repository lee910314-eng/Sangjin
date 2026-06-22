const CACHE_NAME = 'diary-v1';
const STATIC_ASSETS = ['/', '/diary', '/manifest.json'];

// Install: cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate: remove old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: network-first for API, cache-first for static
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.url.includes('/api/')) {
    event.respondWith(fetch(request).catch(() => new Response('{}', { headers: { 'Content-Type': 'application/json' } })));
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((res) => {
      if (res.ok && request.method === 'GET') {
        caches.open(CACHE_NAME).then((cache) => cache.put(request, res.clone()));
      }
      return res;
    }))
  );
});

// Message: schedule daily alarm
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SCHEDULE_ALARM') {
    scheduleNextAlarm();
  }
});

// Push notification (for future server-side push)
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {};
  event.waitUntil(
    self.registration.showNotification(data.title ?? '오늘의 일기를 작성해요', {
      body: data.body ?? '하루를 기록하는 시간입니다.',
      icon: '/icons/pwa-192.png',
      badge: '/icons/pwa-192.png',
      tag: 'daily-diary',
      data: { url: '/diary' },
    })
  );
});

// Notification click: open diary page
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const diaryClient = clientList.find((c) => c.url.includes('/diary'));
      if (diaryClient) return diaryClient.focus();
      return clients.openWindow('/diary');
    })
  );
});

function scheduleNextAlarm() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(10, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  const delay = next.getTime() - now.getTime();

  setTimeout(() => {
    const today = new Date().toISOString().split('T')[0];
    // Notify all open clients to check & fire alarm
    self.clients.matchAll().then((clientList) => {
      if (clientList.length > 0) {
        clientList.forEach((c) => c.postMessage({ type: 'ALARM_FIRE', date: today }));
      } else {
        // No open window — show notification directly
        self.registration.showNotification('오늘의 일기를 작성해요', {
          body: '하루를 기록하는 시간입니다. 일기를 쓰러 가볼까요?',
          icon: '/icons/pwa-192.png',
          badge: '/icons/pwa-192.png',
          tag: 'daily-diary',
          data: { url: '/diary' },
        });
      }
    });
    scheduleNextAlarm();
  }, delay);
}
