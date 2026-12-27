// Lucky Compass Service Worker
// 更新時は VERSION を上げる（古いキャッシュは自動で消える）
const VERSION = 'v4';
const CACHE = 'lucky-compass-' + VERSION;
const FONTS = 'lucky-compass-fonts';
const SHELL = ['./index.html', './manifest.webmanifest', './icon.svg?v=3', './icon-192.png?v=3', './icon-512.png?v=3', './icon-maskable-512.png?v=3', './apple-touch-icon.png?v=3'];
const NAV_TIMEOUT = 3000;

self.addEventListener('install', e => {
  // 1つでも取得に失敗したら導入しない（不完全なキャッシュで上書きすると、オフラインで開けなくなるため）
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('lucky-compass-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 画面: ネット優先。取得できたらキャッシュも最新に差し替え、3秒待っても来なければ保存済みを表示する
async function navigate(e) {
  const cache = await caches.open(CACHE);
  const net = fetch(e.request, { cache: 'no-cache' }).catch(() => fetch(e.request)).then(async res => {
    if (res.ok && !res.redirected) await cache.put('./index.html', res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = await cache.match('./index.html');
  if (!saved) return net;
  const late = new Promise(ok => setTimeout(() => ok(saved), NAV_TIMEOUT));
  return Promise.race([net.then(res => res.status < 500 ? res : saved).catch(() => saved), late]);
}

async function cacheFirst(e, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(e.request);
  if (hit) return hit;
  const res = await fetch(e.request);
  if (res.ok || res.type === 'opaque') e.waitUntil(cache.put(e.request, res.clone()));
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // アプリの画面だけを扱う（画像などを直接開いた時に、オフライン用の画面を上書きしないため）
  const root = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate') return url.pathname === root || url.pathname === root + 'index.html' ? e.respondWith(navigate(e)) : undefined;
  if (url.origin === location.origin) return e.respondWith(cacheFirst(e, CACHE));
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') return e.respondWith(cacheFirst(e, FONTS));
  // 地図API (Overpass/Nominatim) 等は常に最新を取得（キャッシュしない）
});
