// Gradle/通用文件下载器:跟随重定向
'use strict';
const https = require('https');
const fs = require('fs');

function download(url, dest, redirects) {
  redirects = redirects || 0;
  if (redirects > 6) { console.log('重定向过多'); process.exit(1); }
  const f = fs.createWriteStream(dest);
  const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
    if (res.statusCode >= 300 && res.headers.location) {
      console.log('跟随重定向:', res.statusCode, '->', res.headers.location.slice(0, 80) + '...');
      res.destroy();
      f.close();
      download(res.headers.location, dest, redirects + 1);
      return;
    }
    if (res.statusCode !== 200) { console.log('HTTP', res.statusCode); process.exit(1); }
    let total = 0;
    res.on('data', c => total += c.length);
    res.pipe(f);
    f.on('finish', () => { f.close(); console.log('下载完成:', Math.round(total / 1024 / 1024 * 10) / 10, 'MB'); });
  });
  req.on('error', e => { console.log('请求失败:', e.message); process.exit(1); });
  f.on('error', e => { console.log('写文件失败:', e.message); process.exit(1); });
  setTimeout(() => { console.log('超时'); process.exit(1); }, 600000);
}

const url = process.argv[2];
const dest = process.argv[3];
console.log('开始下载:', url.slice(0, 90));
download(url, dest);
