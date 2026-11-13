#!/usr/bin/env node
/**
 * 发布 GitHub Release 并上传 APK。
 *
 * 用法:
 *   set GITHUB_TOKEN=ghp_xxx
 *   node tools/publish-release.js v1.9 "v1.9.0 在线更新检查" notes.md WPS学习助手.apk
 *
 * 参数:
 *   tag       必填,tag 名(必须是 vX.Y 形式,App 会用 tag 与 APP_VERSION 比较)
 *   name      可选,Release 标题
 *   notesFile 可选,更新说明 Markdown 文件
 *   apk       可选,要上传的 APK 文件(默认 WPS学习助手.apk,上传名固定为 WPS.apk)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');

const REPO = 'Zerometa428/wps-study-helper';
const token = process.env.GITHUB_TOKEN || '';
const [tag, name, notesFile, apkArg] = process.argv.slice(2);
const apkPath = path.resolve(apkArg || 'WPS学习助手.apk');

if (!token) {
  console.error('缺少环境变量 GITHUB_TOKEN');
  process.exit(1);
}
if (!tag || !/^v?\d+(\.\d+)*$/.test(tag)) {
  console.error('tag 必须是 vX.Y 形式,例如 v1.9');
  process.exit(1);
}

function request(method, urlPath, { headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        method,
        hostname: 'api.github.com',
        path: urlPath,
        headers: Object.assign(
          {
            'User-Agent': 'wps-study-helper-release',
            'Accept': 'application/vnd.github+json',
            'Authorization': 'Bearer ' + token,
            'X-GitHub-Api-Version': '2022-11-28'
          },
          headers
        )
      },
      (res) => {
        let data = '';
        res.setEncoding('utf8');
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          let json = null;
          try { json = data ? JSON.parse(data) : null; } catch (e) { /* 非 JSON */ }
          resolve({ status: res.statusCode, body: data, json });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function uploadAsset(uploadUrl, file) {
  const base = uploadUrl.replace('{?name,label}', '');
  const url = new URL(base + '?name=' + encodeURIComponent('WPS.apk'));
  const size = fs.statSync(file).size;
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        method: 'POST',
        hostname: url.hostname,
        path: url.pathname + url.search,
        headers: {
          'User-Agent': 'wps-study-helper-release',
          'Accept': 'application/vnd.github+json',
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/vnd.android.package-archive',
          'Content-Length': size
        }
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          let json = null;
          try { json = JSON.parse(data); } catch (e) { /* 非 JSON */ }
          resolve({ status: res.statusCode, body: data, json });
        });
      }
    );
    req.on('error', reject);
    fs.createReadStream(file).pipe(req);
  });
}

(async () => {
  const notes = notesFile && fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8') : '';

  let rel = null;
  const created = await request('POST', `/repos/${REPO}/releases`, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tag_name: tag,
      name: name || tag,
      body: notes,
      target_commitish: 'main',
      draft: false,
      prerelease: false
    })
  });

  if (created.status === 201) {
    rel = created.json;
    console.log('已创建 Release:', rel.html_url);
  } else if (created.status === 422) {
    const existing = await request('GET', `/repos/${REPO}/releases/tags/${encodeURIComponent(tag)}`);
    if (existing.status !== 200) {
      console.error('Release 已存在但读取失败:', existing.status, existing.body.slice(0, 300));
      process.exit(1);
    }
    rel = existing.json;
    console.log('Release 已存在,复用:', rel.html_url);
  } else {
    console.error('创建 Release 失败:', created.status, created.body.slice(0, 500));
    process.exit(1);
  }

  if (!fs.existsSync(apkPath)) {
    console.log('未找到 APK,跳过上传:', apkPath);
    return;
  }

  const already = (rel.assets || []).some((a) => a.name === 'WPS.apk');
  if (already) {
    // 先删旧附件,保证 WPS.apk 指向最新构建
    for (const a of rel.assets.filter((x) => x.name === 'WPS.apk')) {
      const del = await request('DELETE', `/repos/${REPO}/releases/assets/${a.id}`);
      console.log('删除旧附件', a.id, del.status);
    }
  }

  const up = await uploadAsset(rel.upload_url, apkPath);
  if (up.status === 201) {
    console.log('已上传 WPS.apk:', up.json.browser_download_url);
  } else {
    console.error('上传附件失败:', up.status, up.body.slice(0, 500));
    process.exit(1);
  }
})().catch((e) => {
  console.error('出错:', e.message);
  process.exit(1);
});
