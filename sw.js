/* 오프라인에서도 실행되도록 앱 파일을 휴대폰에 보관합니다.
   파일을 고쳐서 올릴 때는 아래 버전 숫자를 하나 올려 주세요 (예: v2 → v3). */
const CACHE = 'flash-anzan-v2';
const FILES = [
  './', './index.html', './css/style.css',
  './js/config.js', './js/problem.js', './js/items.js', './js/app.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 인터넷이 되면 새 파일을 받아 보관하고, 안 되면 보관해 둔 파일로 실행합니다. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
