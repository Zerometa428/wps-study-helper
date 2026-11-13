/* ============================================================
 * WPS 学习助手 —— Service Worker(离线缓存)
 * 策略:网络优先,失败回退缓存 —— 保证每次打开都拿到最新版本
 * ============================================================ */
const CACHE_NAME = 'wps-learn-v10';

const CORE_ASSETS = [
  './',
  './index.html?v=10',
  './manifest.json?v=10',
  './css/style.css?v=10',
  './js/data.js?v=10',
  './js/kb.js?v=10',
  './js/functions.js?v=10',
  './js/quiz-bank.js?v=10',
  './js/exam-points.js?v=10',
  './js/exam-past.js?v=10',
  './js/app.js?v=10',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// 安装:预缓存核心资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

// 激活:清理旧缓存,立即接管页面
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 请求:网络优先(stale-while-revalidate),失败回退缓存
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // 只处理同源请求
  if (url.origin !== self.location.origin) return;

  // 导航请求:网络优先,失败回退缓存的 index.html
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

  // 静态资源:网络优先,同时后台更新缓存;离线时用缓存
  event.respondWith(
    fetch(event.request).then((resp) => {
      if (resp && resp.status === 200) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
      }
      return resp;
    }).catch(() => caches.match(event.request))
  );
});
