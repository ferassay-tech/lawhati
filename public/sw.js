// Bump VERSION on every release, or installed apps keep the old files.
const VERSION = 'p7';
const CACHE = 'lawhati-' + VERSION;
const FILES = [
  './', // not index.html: Cloudflare Pages redirects it, and a redirected response can't be used offline
  'style.css',
  'manifest.webmanifest',
  'js/app.js',
  'js/colour.js',
  'js/audio.js',
  'js/i18n.js',
  'js/install.js',
  'js/map.js',
  'js/parent.js',
  'js/puzzle.js',
  'js/stickers.js',
  'js/store.js',
  'js/trace.js',
  'js/levels/index.js',
  'js/levels/shapes.js',
  'js/levels/w1.js',
  'js/levels/w2.js',
  'js/levels/w3.js',
  'js/levels/w4.js',
  'js/levels/w5.js',
  'js/levels/w6.js',
  'js/levels/w7.js',
  'fonts/baloo-arabic.woff2',
  'fonts/baloo-latin.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

// A new version takes over in the background; the app shows it from the map or at the next launch, never during a drawing.
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lawhati-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fetch(e.request)));
});
