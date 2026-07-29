/**
 * service-worker.js — Caches the app shell so the whole app works offline
 * after the first visit. Uses a cache-first strategy for shell assets and
 * a network-first strategy for anything else (e.g. Google Fonts), falling
 * back to cache when offline.
 */
const CACHE_NAME = 'mpp-shell-v1';

const SHELL_FILES = [
  'index.html', 'dashboard.html', 'calendar.html', 'day.html', 'finance.html',
  'prayer.html', 'quran.html', 'goals.html', 'reports.html', 'settings.html', 'backup.html',
  'manifest.json',
  'css/variables.css', 'css/style.css', 'css/dark.css', 'css/components.css',
  'css/animations.css', 'css/mobile.css', 'css/tablet.css', 'css/desktop.css',
  'js/app.js', 'js/router.js', 'js/dashboard.js', 'js/calendar.js', 'js/day.js',
  'js/tasks.js', 'js/finance.js', 'js/goals.js', 'js/reports.js', 'js/settings.js',
  'js/backup.js', 'js/storage.js', 'js/theme.js', 'js/charts.js', 'js/notifications.js',
  'js/search.js', 'js/validation.js', 'js/helpers.js', 'js/prayer.js', 'js/quran.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if(request.method !== 'GET') return;

  const isShellRequest = SHELL_FILES.some((f) => request.url.endsWith(f)) || request.mode === 'navigate';

  if(isShellRequest){
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return res;
      }).catch(() => caches.match('dashboard.html')))
    );
    return;
  }

  // Network-first for third-party assets (fonts, icons CDN), cache fallback when offline
  event.respondWith(
    fetch(request).then((res) => {
      const clone = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      return res;
    }).catch(() => caches.match(request))
  );
});
