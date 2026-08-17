/* ============================================================
 * WPS 学习助手 —— Service Worker(离线缓存)
 * 安装后首次打开缓存全部资源,离线也能使用
 * ============================================================ */
const CACHE_NAME = 'wps-learn-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/data.js',
  './js/kb.js',
  './js/functions.js',
  './js/quiz-bank.js',
  './js/exam-points.js',
  './js/exam-past.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// 安装:预缓存核心资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

// 激活:清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 请求:优先缓存,失败回退缓存
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // 只处理同源请求
  if (url.origin !== self.location.origin) return;
  // hash 路由不拦截
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
        return resp;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return resp;
      });
    })
  );
});
