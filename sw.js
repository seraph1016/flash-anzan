/* 오프라인에서도 실행되도록 앱 파일을 휴대폰에 보관합니다.
   파일을 고쳐서 올릴 때는 아래 버전 숫자를 하나 올려 주세요 (예: v4 → v5).
   ※ 여기서 보관하는 것은 "앱 파일"뿐입니다. 별·캐릭터·시험 기록은 따로 저장되어
     버전이 바뀌어도 지워지지 않습니다. */
const CACHE = 'flash-anzan-v7';
const FILES = [
  './', './index.html', './css/style.css',
  './js/config.js', './js/problem.js', './js/items.js', './js/app.js', './js/sudoku.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', e => {
  // 새 버전 파일을 브라우저 임시 보관함이 아닌 서버에서 바로 받아 둡니다.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('flash-anzan-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 인터넷이 되면 서버에서 최신 파일을 받아 보관하고, 안 되면 보관해 둔 파일로 실행합니다. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(e.request, sameOrigin ? { cache: 'no-cache' } : undefined)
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
