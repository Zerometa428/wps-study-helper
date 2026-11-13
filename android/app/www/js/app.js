/* ============================================================
 * WPS 学习助手 —— 应用逻辑
 * 功能:课程学习 / 知识库检索 / 函数库案例 / 1000+题库练习 / 成就系统
 * ============================================================ */
(function () {
  'use strict';

  /* ---------- 存储管理 ---------- */
  const LS_KEY = 'wps_learn_progress_v1';
  const LS_QUIZ = 'wps_learn_quiz_v1';
  const LS_BADGE_SEEN = 'wps_learn_badgeseen_v1';
  const LS_PRACTICE = 'wps_learn_practice_v1';
  const LS_WRONG = 'wps_learn_wrong_v1';

  /* ---------- 版本与在线更新 ---------- */
  const APP_VERSION = '1.11.0';                 // 发版时同步修改 android/app/build.gradle 的 versionName
  const UPDATE_REPO = 'Zerometa428/wps-study-helper';
  const UPDATE_API = 'https://api.github.com/repos/' + UPDATE_REPO + '/releases/latest';
  const UPDATE_PAGE = 'https://github.com/' + UPDATE_REPO + '/releases/latest';
  const LS_UPDATE_LAST = 'wps_update_checked_at';
  const LS_UPDATE_SKIP = 'wps_update_skip_ver';
  const UPDATE_INTERVAL = 6 * 60 * 60 * 1000;  // 自动检查间隔:6 小时

  const store = {
    getProgress() {
      try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
      catch (e) { return {}; }
    },
    saveProgress(p) { localStorage.setItem(LS_KEY, JSON.stringify(p)); },
    getQuizScores() {
      try { return JSON.parse(localStorage.getItem(LS_QUIZ)) || {}; }
      catch (e) { return {}; }
    },
    saveQuizScore(id, score) {
      const s = this.getQuizScores();
      s[id] = Math.max(score, s[id] || 0);
      localStorage.setItem(LS_QUIZ, JSON.stringify(s));
    },
    getSeenBadges() {
      try { return JSON.parse(localStorage.getItem(LS_BADGE_SEEN)) || []; }
      catch (e) { return []; }
    },
    markBadgeSeen(id) {
      const s = this.getSeenBadges();
      if (s.indexOf(id) === -1) { s.push(id); localStorage.setItem(LS_BADGE_SEEN, JSON.stringify(s)); }
    },
    getPractice() {
      try {
        const p = JSON.parse(localStorage.getItem(LS_PRACTICE));
        if (!p || typeof p.total !== 'number' || typeof p.correct !== 'number') {
          return { total: 0, correct: 0 };
        }
        return p;
      }
      catch (e) { return { total: 0, correct: 0 }; }
    },
    addPractice(correct, total) {
      if (!total) return;
      const p = this.getPractice();
      p.total = (p.total || 0) + total;
      p.correct = (p.correct || 0) + (correct || 0);
      localStorage.setItem(LS_PRACTICE, JSON.stringify(p));
    },
    /* ---------- 错题本 ---------- */
    getWrong() {
      try { return JSON.parse(localStorage.getItem(LS_WRONG)) || {}; }
      catch (e) { return {}; }
    },
    saveWrong(w) { localStorage.setItem(LS_WRONG, JSON.stringify(w)); },
    // 记录一道错题:key 用题目内容做唯一标识
    addWrong(q, o, a, src) {
      const w = this.getWrong();
      const key = 'w_' + q;
      if (w[key]) {
        w[key].count++;
        w[key].lastAt = Date.now();
      } else {
        w[key] = { q, o, a, src, count: 1, lastAt: Date.now() };
      }
      this.saveWrong(w);
    },
    removeWrong(key) {
      const w = this.getWrong();
      delete w[key];
      this.saveWrong(w);
    },
    wrongCount() {
      return Object.keys(this.getWrong()).length;
    },
    resetAll() {
      localStorage.removeItem(LS_KEY);
      localStorage.removeItem(LS_QUIZ);
      localStorage.removeItem(LS_BADGE_SEEN);
      localStorage.removeItem(LS_PRACTICE);
      localStorage.removeItem(LS_WRONG);
    }
  };

  /* ---------- 派生数据 ---------- */
  function lessonKey(mid, lid) { return mid + '/' + lid; }

  function isLessonDone(mid, lid) {
    return !!store.getProgress()[lessonKey(mid, lid)];
  }

  function markLessonDone(mid, lid) {
    const p = store.getProgress();
    p[lessonKey(mid, lid)] = true;
    store.saveProgress(p);
  }

  function totalLessons() {
    return MODULES.reduce((n, m) => n + m.lessons.length, 0);
  }

  function doneLessons() {
    return Object.keys(store.getProgress()).filter(k => store.getProgress()[k]).length;
  }

  function moduleDoneCount(mid) {
    const m = MODULES.find(x => x.id === mid);
    if (!m) return 0;
    return m.lessons.filter(l => isLessonDone(mid, l.id)).length;
  }

  /* ---------- 成就系统 ---------- */
  function getBadges() {
    const done = doneLessons();
    const total = totalLessons();
    const scores = store.getQuizScores();
    const practice = store.getPractice();
    const badges = [];
    const add = (id, name, ico, unlocked) => badges.push({ id, name, ico, unlocked });

    add('b1', '初出茅庐', '🐣', done >= 1);
    add('b2', '小有成就', '📚', done >= 5);
    add('b3', '勤奋好学', '✏️', done >= 10);
    add('b4', '学富五车', '🎓', done >= total);
    add('b5', '满分学霸', '💯', Object.values(scores).some(v => v === 100));
    add('b6', '百题斩', '🗡️', practice.total >= 100);
    add('b7', '万事通', '🧠', practice.total >= 500);
    return badges;
  }

  /* ---------- 工具 ---------- */
  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const LETTERS = ['A', 'B', 'C', 'D'];

  function fmtPct(n, d) { return d === 0 ? 0 : Math.round((n / d) * 100); }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 打乱选项顺序并同步正确答案下标,避免「答案总在 A」
  function shuffleOpts(q) {
    const order = shuffle(q.o.map((_, i) => i));
    return { ...q, o: order.map(i => q.o[i]), a: order.indexOf(q.a) };
  }

  // 章节测验的题目字段是 options/answer,单独处理
  function shuffleQuizOpts(q) {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
  }

  /* ---------- 页面容器 ---------- */
  const app = document.getElementById('app');

  /* 动态测量底部导航真实高度,保证正文不被遮挡 */
  function syncTabbarHeight() {
    const bar = document.getElementById('tabbar');
    if (!bar) return;
    const h = Math.ceil(bar.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--tabbar-h', h + 'px');
    document.body.style.paddingBottom = (h + 14) + 'px';
  }

  /* 顶部安全区:防止返回按钮被手机状态栏(时间/电量)遮挡 */
  function syncSafeTop() {
    let top = 0;
    try {
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding-top:env(safe-area-inset-top,0px);';
      document.body.appendChild(probe);
      top = parseFloat(getComputedStyle(probe).paddingTop) || 0;
      probe.remove();
    } catch (e) { top = 0; }
    // 独立窗口(已安装 App / PWA 全屏)且系统未报告安全区时,给一个保守留白
    let standalone = false;
    try {
      standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true ||
        (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    } catch (e) { standalone = false; }
    if (standalone && top < 8) top = 26;
    if (top > 0) document.documentElement.style.setProperty('--safe-top', top + 'px');
  }

  window.addEventListener('resize', function () { syncTabbarHeight(); syncSafeTop(); });
  window.addEventListener('orientationchange', () => setTimeout(function () { syncTabbarHeight(); syncSafeTop(); }, 120));

  function render(html, title, opts) {
    opts = opts || {};
    const back = opts.back || '';
    const top = opts.noTop ? '' :
      `<div class="topbar">
        ${back ? `<div class="back-btn" data-back="${esc(back)}">‹</div>` : '<div class="back-btn" style="visibility:hidden">‹</div>'}
        <h1>${esc(title)}</h1>
        <div style="width:34px"></div>
      </div>`;
    app.innerHTML = top + `<div class="view-anim">${html}</div>`;
    app.querySelectorAll('[data-back]').forEach(b => {
      b.addEventListener('click', () => location.hash = b.getAttribute('data-back'));
    });
    app.scrollTop = 0;
    window.scrollTo(0, 0);
    updateTabbar(opts.tab || '');
    // 导航栏渲染后测量高度(下一帧确保布局完成)
    requestAnimationFrame(syncTabbarHeight);
    setTimeout(syncTabbarHeight, 260);
  }

  /* ---------- 底部导航(6 tab) ---------- */
  function updateTabbar(active) {
    const items = [
      { id: 'home', ico: '🏠', name: '首页' },
      { id: 'learn', ico: '📖', name: '课程' },
      { id: 'kb', ico: '🔍', name: '知识库' },
      { id: 'exam', ico: '🎓', name: '二级WPS' },
      { id: 'quiz', ico: '📝', name: '题库' },
      { id: 'mine', ico: '👤', name: '我的' }
    ];
    document.getElementById('tabbar').innerHTML = items.map(t =>
      `<div class="tab-item ${active === t.id ? 'active' : ''}" data-tab="${t.id}">
        <span class="ti">${t.ico}</span>${t.name}
      </div>`
    ).join('');
    document.querySelectorAll('.tab-item').forEach(x => {
      x.addEventListener('click', () => {
        location.hash = x.getAttribute('data-tab') === 'home' ? '#/' : '#/' + x.getAttribute('data-tab');
      });
    });
  }

  /* ---------- 完成弹窗 ---------- */
  function showModal(ico, title, text, btnText, cb) {
    const mask = el(`
      <div class="modal-mask">
        <div class="modal">
          <div class="m-ico">${ico}</div>
          <h3>${esc(title)}</h3>
          <p>${esc(text)}</p>
          <div class="btn-row">
            <button class="btn-ghost" data-m-cancel>关闭</button>
            <button class="btn-primary" data-m-ok>${esc(btnText)}</button>
          </div>
        </div>
      </div>`);
    mask.querySelector('[data-m-cancel]').addEventListener('click', () => mask.remove());
    mask.querySelector('[data-m-ok]').addEventListener('click', () => { mask.remove(); cb && cb(); });
    mask.addEventListener('click', e => { if (e.target === mask) mask.remove(); });
    document.body.appendChild(mask);
  }

  /* ---------- 在线更新(GitHub Releases) ---------- */
  function parseVer(s) {
    return String(s || '').replace(/^v/i, '').trim()
      .split(/[.\-+_]/)
      .map(function (n) { return parseInt(n, 10) || 0; });
  }

  function isNewerVer(latest, current) {
    const a = parseVer(latest), b = parseVer(current);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const x = a[i] || 0, y = b[i] || 0;
      if (x !== y) return x > y;
    }
    return false;
  }

  // 用系统浏览器打开链接(APK 下载走浏览器,避免 WebView 无法下载)
  function openExternal(url) {
    try {
      const isNative = window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function'
        && window.Capacitor.isNativePlatform();
      if (isNative) {
        const a = document.createElement('a');
        a.href = url;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }
      const w = window.open(url, '_blank');
      if (!w) location.href = url;
    } catch (e) {
      try { location.href = url; } catch (e2) { /* 忽略 */ }
    }
  }

  function fetchLatestRelease() {
    return new Promise(function (resolve, reject) {
      if (typeof fetch !== 'function') { reject(new Error('当前环境不支持联网检查')); return; }
      let ctrl = null, timer = null;
      try {
        if (typeof AbortController === 'function') ctrl = new AbortController();
      } catch (e) { ctrl = null; }
      if (ctrl) timer = setTimeout(function () { ctrl.abort(); }, 12000);
      fetch(UPDATE_API, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'Accept': 'application/vnd.github+json' },
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(resolve).catch(function (e) {
        if (timer) clearTimeout(timer);
        reject(e);
      });
    });
  }

  function releaseApkUrl(rel) {
    const assets = (rel && rel.assets) || [];
    for (let i = 0; i < assets.length; i++) {
      if (/\.apk$/i.test(assets[i].name || '') && assets[i].browser_download_url) {
        return assets[i].browser_download_url;
      }
    }
    return (rel && rel.html_url) || UPDATE_PAGE;
  }

  // App 内原生更新插件(Android 壳内置):存在时可在应用内下载 APK 并调起系统安装器
  function nativeUpdater() {
    try {
      const C = window.Capacitor;
      if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return null;
      if (!C.Plugins || !C.Plugins.ApkUpdater) return null;
      return C.Plugins.ApkUpdater;
    } catch (e) { return null; }
  }

  function downloadAndInstallInApp(rel) {
    const up = nativeUpdater();
    if (!up) return false;
    const latest = String(rel.tag_name || '').replace(/^v/i, '');
    const url = releaseApkUrl(rel);
    const mask = el(`
      <div class="modal-mask">
        <div class="modal update-modal">
          <div class="m-ico">📥</div>
          <h3>正在下载 v${esc(latest)}</h3>
          <p class="up-ver" data-dl-text>正在连接服务器…</p>
          <div class="dl-bar"><i data-dl-bar style="width:0%"></i></div>
          <div class="btn-row">
            <button class="btn-ghost" data-dl-cancel>取消</button>
          </div>
        </div>
      </div>`);
    document.body.appendChild(mask);
    const textEl = mask.querySelector('[data-dl-text]');
    const barEl = mask.querySelector('[data-dl-bar]');
    let cancelled = false;
    let listener = null;

    function cleanup() {
      if (listener) { try { listener.remove(); } catch (e) { /* 忽略 */ } listener = null; }
      if (mask.parentNode) mask.remove();
    }

    try {
      listener = up.addListener('progress', function (p) {
        if (cancelled) return;
        const pct = (p && typeof p.percent === 'number') ? p.percent : -1;
        if (pct >= 0) {
          textEl.textContent = '已下载 ' + pct + '%';
          barEl.style.width = Math.max(2, Math.min(100, pct)) + '%';
        } else if (p && p.loaded) {
          textEl.textContent = '已下载 ' + (p.loaded / 1048576).toFixed(1) + ' MB';
        }
      });
    } catch (e) { listener = null; }

    up.downloadAndInstall({ url: url, version: latest }).then(function (res) {
      if (cancelled) return;
      cleanup();
      if (res && res.status === 'need_permission') {
        try { up.requestInstallPermission(); } catch (e) { /* 忽略 */ }
        showModal('🔐', '需要安装权限',
          '系统还没允许「WPS学习助手」安装应用。已打开设置页,请开启「允许安装未知应用」,然后回到 App 重新点击「立即更新」。',
          '去设置', function () {
            try { up.requestInstallPermission(); } catch (e) { /* 忽略 */ }
          });
        return;
      }
      showModal('📲', '下载完成',
        '新版本安装包已下载好,系统会自动弹出安装界面,确认安装即可。若没弹出,请再点一次「立即更新」。',
        '知道了');
    }).catch(function (e) {
      if (cancelled) return;
      cleanup();
      showModal('⚠️', '下载失败',
        '下载新版本失败:' + ((e && e.message) || '网络错误') + '。稍后可重试,或改用浏览器下载。',
        '知道了', function () { openExternal(url); });
    });

    mask.querySelector('[data-dl-cancel]').addEventListener('click', function () {
      cancelled = true;
      try { up.cancelDownload(); } catch (e) { /* 忽略 */ }
      cleanup();
    });
    mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
    return true;
  }

  function showUpdateDialog(rel) {
    const latest = String(rel.tag_name || '').replace(/^v/i, '');
    let notes = String(rel.body || '').replace(/\r/g, '').trim();
    if (notes.length > 800) notes = notes.slice(0, 800) + '…';
    if (!notes) notes = '本次更新优化了学习体验,建议更新到最新版本。';

    const mask = el(`
      <div class="modal-mask">
        <div class="modal update-modal">
          <div class="m-ico">🎉</div>
          <h3>发现新版本 v${esc(latest)}</h3>
          <p class="up-ver">当前版本 v${esc(APP_VERSION)}</p>
          <div class="up-notes">${esc(notes)}</div>
          <div class="btn-row">
            <button class="btn-ghost" data-u-later>稍后</button>
            <button class="btn-primary" data-u-go>立即更新</button>
          </div>
        </div>
      </div>`);

    mask.querySelector('[data-u-later]').addEventListener('click', function () {
      try { localStorage.setItem(LS_UPDATE_SKIP, latest); } catch (e) { /* 忽略 */ }
      mask.remove();
    });
    mask.querySelector('[data-u-go]').addEventListener('click', function () {
      if (downloadAndInstallInApp(rel)) { mask.remove(); return; }
      mask.remove();
      openExternal(releaseApkUrl(rel));
      showModal('📥', '已打开下载页面',
        '浏览器将下载新版本 APK。下载完成后点击安装;若提示「禁止安装未知应用」,请允许浏览器安装应用后重试。',
        '知道了');
    });
    mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
    document.body.appendChild(mask);
  }

  function runUpdateCheck(silent) {
    if (navigator.onLine === false) {
      if (!silent) showModal('📶', '当前无网络', '请连接网络后再检查更新。', '知道了');
      return Promise.resolve(null);
    }
    return fetchLatestRelease().then(function (rel) {
      try { localStorage.setItem(LS_UPDATE_LAST, String(Date.now())); } catch (e) { /* 忽略 */ }
      const latest = String((rel && rel.tag_name) || '').replace(/^v/i, '');
      if (!latest) throw new Error('版本信息为空');
      if (isNewerVer(latest, APP_VERSION)) {
        let skipped = '';
        try { skipped = localStorage.getItem(LS_UPDATE_SKIP) || ''; } catch (e) { skipped = ''; }
        if (silent && skipped === latest) return null;
        showUpdateDialog(rel);
        return rel;
      }
      if (!silent) {
        showModal('✅', '已是最新版本', '当前版本 v' + APP_VERSION + ',已是最新版。', '好的');
      }
      return null;
    }).catch(function (e) {
      if (!silent) {
        showModal('⚠️', '检查更新失败',
          '暂时无法连接到 GitHub,请检查网络后重试。(' + ((e && e.message) || '网络错误') + ')', '知道了');
      }
      return null;
    });
  }

  function autoCheckUpdate() {
    try {
      if (navigator.onLine === false) return;
      const last = parseInt(localStorage.getItem(LS_UPDATE_LAST) || '0', 10);
      if (last && Date.now() - last < UPDATE_INTERVAL) return;
      runUpdateCheck(true);
    } catch (e) { /* 忽略 */ }
  }

  /* ============================================================
   * 页面:首页
   * ============================================================ */
  function pageHome() {
    const done = doneLessons();
    const total = totalLessons();
    const pct = fmtPct(done, total);
    const scores = store.getQuizScores();
    const quizDone = Object.keys(scores).length;
    const practice = store.getPractice();
    const tip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];
    const hour = new Date().getHours();
    const greet = hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';

    const mods = MODULES.map(m => {
      const dc = moduleDoneCount(m.id);
      const mp = fmtPct(dc, m.lessons.length);
      return `
        <div class="module-card" data-nav="#/module/${m.id}">
          <div class="icon" style="background:${m.color}">${m.icon}</div>
          <div class="name">${esc(m.name)}</div>
          <div class="desc">${esc(m.desc)}</div>
          <div class="prog"><i style="width:${mp}%;background:${m.color}"></i></div>
        </div>`;
    }).join('');

    const circumference = 2 * Math.PI * 33;
    const offset = circumference * (1 - pct / 100);
    const bankCount = Object.keys(QUESTION_BANK).reduce((n, k) => n + QUESTION_BANK[k].length, 0);

    render(`
      <div class="home-hero">
        <div class="greet">${greet},欢迎回来 👋</div>
        <div class="big">一起学会 WPS Office</div>
        <div class="stats-row">
          <span>✅ 已完成 ${done}/${total} 课</span>
          <span>🎯 已练 ${practice.total} 题 · ${fmtPct(practice.correct, practice.total)}%</span>
        </div>
        <div class="hero-cta" data-nav="#/learn">继续学习 →</div>
      </div>

      <div class="daily-tip"><span class="tip-icon">💡</span><span>今日技巧:${esc(tip)}</span></div>

      <div class="ring-wrap">
        <div class="ring">
          <svg width="72" height="72" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="33" fill="none" stroke="#eef1f7" stroke-width="8"/>
            <circle cx="36" cy="36" r="33" fill="none" stroke="#4A7CF7" stroke-width="8"
              stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="ring-num">${pct}%<small>学习进度</small></div>
        </div>
        <div class="ring-info">
          <div class="t1">坚持就是胜利!</div>
          <div class="t2">题库共 ${bankCount} 题,完成全部 ${total} 节课程解锁「学富五车」</div>
        </div>
      </div>

      <div class="section-title">📚 学习模块</div>
      <div class="module-scroll">${mods}</div>

      <div class="section-title">⚡ 快捷入口</div>
      <div class="quick-grid">
        <div class="quick-item" data-nav="#/learn"><div class="qi">📖</div><div class="qt">全部课程</div></div>
        <div class="quick-item" data-nav="#/kb"><div class="qi">🔍</div><div class="qt">知识库</div></div>
        <div class="quick-item" data-nav="#/exam"><div class="qi">🎓</div><div class="qt">二级WPS</div></div>
        <div class="quick-item" data-nav="#/funcs"><div class="qi">🧮</div><div class="qt">函数库</div></div>
        <div class="quick-item" data-nav="#/quiz/random"><div class="qi">🎲</div><div class="qt">随机10题</div></div>
        <div class="quick-item" data-nav="#/mine"><div class="qi">🏆</div><div class="qt">我的成就</div></div>
      </div>
    `, 'WPS 学习助手', { tab: 'home' });

    bindNav();
  }

  /* ---------- 通用导航绑定 ---------- */
  function bindNav() {
    app.querySelectorAll('[data-nav]').forEach(x => {
      x.addEventListener('click', () => location.hash = x.getAttribute('data-nav'));
    });
  }

  /* ============================================================
   * 页面:课程列表
   * ============================================================ */
  function pageLearn() {
    const items = MODULES.map(m => {
      const dc = moduleDoneCount(m.id);
      const mp = fmtPct(dc, m.lessons.length);
      return `
        <div class="list-item" data-nav="#/module/${m.id}">
          <div class="li-icon" style="background:${m.color}20">${m.icon}</div>
          <div class="li-main">
            <div class="li-title">${esc(m.name)}</div>
            <div class="li-sub">${dc}/${m.lessons.length} 课时完成 · ${esc(m.desc)}</div>
          </div>
          <div class="li-arrow">›</div>
        </div>`;
    }).join('');

    render(`
      <div class="section-title" style="margin-top:6px">选择模块开始学习</div>
      <div class="list">${items}</div>
      <div style="height:16px"></div>
    `, '课程', { tab: 'learn' });
    bindNav();
  }

  /* ============================================================
   * 页面:模块详情
   * ============================================================ */
  function pageModule(mid) {
    const m = MODULES.find(x => x.id === mid);
    if (!m) { location.hash = '#/learn'; return; }

    const rows = m.lessons.map((l, i) => {
      const done = isLessonDone(mid, l.id);
      return `
        <div class="list-item lesson-row" data-nav="#/lesson/${mid}/${l.id}">
          <div class="li-icon ${done ? 'done' : 'todo'}">
            ${done ? '<i>✓</i>' : (i + 1)}
          </div>
          <div class="li-main">
            <div class="li-title">${esc(l.title)}</div>
            <div class="li-sub">⏱ ${l.mins} 分钟${done ? ' · 已完成' : ''}</div>
          </div>
          <div class="li-arrow">›</div>
        </div>`;
    }).join('');

    const dc = moduleDoneCount(mid);
    const mp = fmtPct(dc, m.lessons.length);
    const quiz = QUIZZES.find(q => q.id === mid);
    const best = quiz ? store.getQuizScores()[quiz.id] : null;
    const bankCount = QUESTION_BANK[mid] ? QUESTION_BANK[mid].length : 0;

    render(`
      <div class="list-item" style="background:${m.color};color:#fff;border-radius:14px;margin:8px 14px 14px;padding:18px;cursor:default;box-shadow:var(--shadow)">
        <div style="font-size:34px">${m.icon}</div>
        <div style="flex:1">
          <div style="font-weight:700;font-size:17px">${esc(m.name)}</div>
          <div style="font-size:13px;opacity:.9;margin-top:2px">${esc(m.desc)}</div>
          <div style="font-size:12.5px;opacity:.85;margin-top:6px">${dc}/${m.lessons.length} 课时 · ${mp}%</div>
        </div>
      </div>
      <div class="list">${rows}</div>
      <div style="height:14px"></div>
      ${quiz ? `
        <div class="section-title">📝 章节测验</div>
        <div class="list">
          <div class="list-item" data-nav="#/quiz/${quiz.id}">
            <div class="li-icon" style="background:#eaf0ff">${quiz.icon}</div>
            <div class="li-main">
              <div class="li-title">${esc(quiz.title)}</div>
              <div class="li-sub">${quiz.questions.length} 道题${best !== null ? ` · 最高 ${best} 分` : ' · 未作答'}</div>
            </div>
            <div class="li-arrow">›</div>
          </div>
        </div>
      ` : ''}
      ${bankCount > 0 ? `
        <div class="section-title">🎯 题库练习</div>
        <div class="list">
          <div class="list-item" data-nav="#/practice/${mid}">
            <div class="li-icon" style="background:#fff3e0">🎯</div>
            <div class="li-main">
              <div class="li-title">本模块题库</div>
              <div class="li-sub">${bankCount} 道题 · 随机抽 10 题练习</div>
            </div>
            <div class="li-arrow">›</div>
          </div>
        </div>
      ` : ''}
    `, m.name, { back: '#/learn', tab: 'learn' });
    bindNav();
  }

  /* ============================================================
   * 页面:课时详情
   * ============================================================ */
  function pageLesson(mid, lid) {
    const m = MODULES.find(x => x.id === mid);
    const l = m && m.lessons.find(x => x.id === lid);
    if (!m || !l) { location.hash = '#/module/' + mid; return; }

    const done = isLessonDone(mid, lid);
    const sections = l.sections.map(s => `
      <div class="section-block">
        <h3>${esc(s.heading)}</h3>
        <p>${esc(s.body)}</p>
        ${s.tips ? s.tips.map(t => `<div class="tip-box">💡 ${esc(t)}</div>`).join('') : ''}
      </div>
    `).join('');

    render(`
      <div class="lesson-view">
        <div class="lesson-head">
          <span class="lh-tag">${esc(m.name)}</span>
          <h2>${esc(l.title)}</h2>
          <div class="lh-meta">⏱ 约 ${l.mins} 分钟读完</div>
        </div>
        ${sections}
        <button class="btn-complete ${done ? 'done' : ''}" data-complete>
          ${done ? '✓ 已完成本课' : '完成学习 ✓'}
        </button>
        <div style="height:10px"></div>
      </div>
    `, l.title, { back: '#/module/' + mid, tab: 'learn' });

    app.querySelector('[data-complete]').addEventListener('click', function () {
      if (isLessonDone(mid, lid)) { location.hash = '#/module/' + mid; return; }
      markLessonDone(mid, lid);
      this.textContent = '✓ 已完成本课';
      this.classList.add('done');
      const pct = fmtPct(doneLessons(), totalLessons());
      const b = getBadges().filter(x => x.unlocked);
      const newly = b.filter(x => store.getSeenBadges().indexOf(x.id) === -1);
      newly.forEach(x => store.markBadgeSeen(x.id));
      if (newly.length) {
        showModal(newly[0].ico, '解锁成就:「' + newly[0].name + '」', `学习进度已达 ${pct}%,继续加油!`, '去我的成就', () => location.hash = '#/mine');
      }
    });
  }

  /* ============================================================
   * 页面:知识库(搜索 + 分类)
   * ============================================================ */
  let kbState = { cat: 'all', kw: '' };

  function pageKb() {
    const catChips = [{ id: 'all', name: '全部', icon: '🗂️' }].concat(KB_CATS.map(c => ({ id: c.id, name: c.name, icon: c.icon })));

    const chips = catChips.map(c =>
      `<div class="chip ${kbState.cat === c.id ? 'active' : ''}" data-kb-cat="${c.id}">${c.icon} ${esc(c.name)}</div>`
    ).join('');

    render(`
      <div class="search-box">
        <span class="s-ico">🔍</span>
        <input type="search" placeholder="搜索知识点,如:样式、SUM、页眉页脚…" value="${esc(kbState.kw)}" data-kb-search>
      </div>
      <div class="chip-row">${chips}</div>
      <div class="section-title" style="margin-top:2px">共 ${kbFiltered().length} 条知识点</div>
      <div class="list">${kbListHtml()}</div>
      <div style="height:16px"></div>
    `, '知识库', { tab: 'kb' });

    // 分类切换
    app.querySelectorAll('[data-kb-cat]').forEach(c => {
      c.addEventListener('click', () => {
        kbState.cat = c.getAttribute('data-kb-cat');
        pageKb();
      });
    });
    // 搜索
    const input = app.querySelector('[data-kb-search]');
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        kbState.kw = input.value.trim();
        const list = app.querySelector('.list');
        list.innerHTML = kbListHtml() || '<div class="empty"><div class="e-ico">🤔</div>没有找到相关知识点,换个关键词试试</div>';
        bindKbItems();
      }, 250);
    });
    bindKbItems();
  }

  function kbFiltered() {
    const kw = kbState.kw.toLowerCase();
    return KNOWLEDGE.filter(k => {
      if (kbState.cat !== 'all' && k.cat !== kbState.cat) return false;
      if (!kw) return true;
      const hay = (k.title + ' ' + k.content + ' ' + k.keywords.join(' ')).toLowerCase();
      return kw.split(/\s+/).every(w => hay.indexOf(w) !== -1);
    });
  }

  function kbListHtml() {
    return kbFiltered().map(k => {
      const cat = KB_CATS.find(c => c.id === k.cat);
      return `
        <div class="kb-item" data-nav="#/kb-detail/${encodeURIComponent(k.title)}">
          <div class="kb-icon">${cat ? cat.icon : '📄'}</div>
          <div class="kb-main" style="flex:1;min-width:0">
            <div class="kb-title">${esc(k.title)}</div>
            <div class="kb-cat">${cat ? esc(cat.name) : ''} · ${esc(k.content.slice(0, 30))}…</div>
          </div>
          <div class="kb-arrow">›</div>
        </div>`;
    }).join('');
  }

  function bindKbItems() {
    app.querySelectorAll('[data-nav^="#/kb-detail/"]').forEach(x => {
      x.addEventListener('click', () => {
        location.hash = x.getAttribute('data-nav');
      });
    });
  }

  function pageKbDetail(k) {
    const cat = KB_CATS.find(c => c.id === k.cat);
    const tags = (k.keywords || []).map(t => `<span class="kb-tag">${esc(t)}</span>`).join('');
    render(`
      <div class="kb-detail">
        <div class="kb-head">
          <div style="font-size:24px;margin-bottom:4px">${cat ? cat.icon : '📄'} ${esc(cat ? cat.name : '')}</div>
          <h2>${esc(k.title)}</h2>
          <div class="kb-tags">${tags}</div>
        </div>
        <div class="kb-body">${esc(k.content)}</div>
        <div style="height:14px"></div>
        <button class="btn-ghost" style="width:100%" data-back="#/kb">← 返回知识库</button>
      </div>
    `, k.title, { back: '#/kb', tab: 'kb' });
  }

  /* ============================================================
   * 页面:函数库(按板块 + 案例)
   * ============================================================ */
  let funcState = { cat: 'all' };

  function pageFuncs() {
    const chips = [{ id: 'all', name: '全部' }].concat(FUNC_CATS.map(c => ({ id: c.id, name: c.name })));
    const chipHtml = chips.map(c =>
      `<div class="chip ${funcState.cat === c.id ? 'active' : ''}" data-func-cat="${c.id}">${esc(c.name)}</div>`
    ).join('');

    const list = FUNCTIONS.filter(f => funcState.cat === 'all' || f.cat === funcState.cat);
    const cards = list.map(f => `
      <div class="func-card" data-nav="#/func-detail/${encodeURIComponent(f.name)}">
        <div class="fc-top">
          <span class="fc-name">${esc(f.name)}</span>
          <span class="fc-zh">${esc(f.zh)}</span>
        </div>
        <div class="fc-desc">${esc(f.desc)}</div>
      </div>
    `).join('');

    render(`
      <div class="section-title" style="margin-top:6px">WPS 表格函数库 · 共 ${FUNCTIONS.length} 个常用函数</div>
      <div class="chip-row">${chipHtml}</div>
      ${cards || '<div class="empty">暂无函数</div>'}
      <div style="height:16px"></div>
    `, '函数库', { tab: 'kb' });

    app.querySelectorAll('[data-func-cat]').forEach(c => {
      c.addEventListener('click', () => {
        funcState.cat = c.getAttribute('data-func-cat');
        pageFuncs();
      });
    });
    bindNav();
  }

  function pageFuncDetail(name) {
    const f = FUNCTIONS.find(x => x.name === name);
    if (!f) { location.hash = '#/funcs'; return; }
    const cat = FUNC_CATS.find(c => c.id === f.cat);

    // 案例代码:把注释行标灰
    const codeLines = (f.code || f.example || '').split('\n').map(line => {
      const t = line.trim();
      if (t.startsWith('//')) return `<span class="cm">${esc(line)}</span>`;
      return esc(line);
    }).join('\n');

    render(`
      <div class="func-detail">
        <div class="func-head">
          <div class="fn-name">${esc(f.name)}</div>
          <div class="fn-zh">${esc(f.zh)}</div>
          <span class="fn-cat">${cat ? esc(cat.icon + ' ' + cat.name) : ''}</span>
        </div>
        <div class="func-syntax">${esc(f.syntax)}</div>

        <div class="func-block">
          <h4>说明</h4>
          <p>${esc(f.desc)}</p>
        </div>

        ${f.args ? `
        <div class="func-block">
          <h4>参数</h4>
          <p>${esc(f.args)}</p>
        </div>` : ''}

        ${f.example ? `
        <div class="func-block">
          <h4>示例</h4>
          <div class="fn-example-label">📌 ${esc(f.example)}</div>
        </div>` : ''}

        <div class="func-block">
          <h4>案例代码</h4>
          <div class="code-box">${codeLines}</div>
        </div>

        ${f.note ? `
        <div class="func-block">
          <h4>提示</h4>
          <p>${esc(f.note)}</p>
        </div>` : ''}
      </div>
    `, f.name + ' - ' + f.zh, { back: '#/funcs', tab: 'kb' });
  }

  /* ============================================================
   * 页面:题库练习列表
   * ============================================================ */
  function pageQuizList() {
    const bankTotal = Object.keys(QUESTION_BANK).reduce((n, k) => n + QUESTION_BANK[k].length, 0);
    const practice = store.getPractice();

    const modItems = MODULES.map(m => {
      const bankCount = QUESTION_BANK[m.id] ? QUESTION_BANK[m.id].length : 0;
      if (!bankCount) return '';
      return `
        <div class="list-item" data-nav="#/practice/${m.id}">
          <div class="li-icon" style="background:${m.color}20">${m.icon}</div>
          <div class="li-main">
            <div class="li-title">${esc(m.name)}题库</div>
            <div class="li-sub">${bankCount} 道题 · 随机抽 10 题</div>
          </div>
          <div class="li-arrow">›</div>
        </div>`;
    }).join('');

    const chapItems = QUIZZES.map(q => {
      const best = store.getQuizScores()[q.id];
      const mod = MODULES.find(m => m.id === q.id);
      const color = mod ? mod.color : '#4A7CF7';
      return `
        <div class="list-item" data-nav="#/quiz/${q.id}">
          <div class="li-icon" style="background:${color}20">${q.icon}</div>
          <div class="li-main">
            <div class="li-title">${esc(q.title)}</div>
            <div class="li-sub">${q.questions.length} 道题${best !== null ? ` · 最高 ${best} 分` : ' · 未作答'}</div>
          </div>
          <div class="li-arrow">›</div>
        </div>`;
    }).join('');

    render(`
      <div class="practice-bar" data-refresh-stats>
        <div class="pb-info">📚 题库共 <b>${bankTotal}</b> 题</div>
        <div class="pb-info">🎯 已练 <b>${practice.total}</b> 题 · 正确率 <b>${fmtPct(practice.correct, practice.total)}%</b></div>
      </div>

      <div class="list" style="margin-bottom:14px">
        <div class="list-item" data-nav="#/quiz/random">
          <div class="li-icon" style="background:#ffe8e8">🎲</div>
          <div class="li-main">
            <div class="li-title">随机练习 10 题</div>
            <div class="li-sub">从全部题库随机抽题</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
        <div class="list-item" data-nav="#/wrong">
          <div class="li-icon" style="background:#fdf0f0">📕</div>
          <div class="li-main">
            <div class="li-title">错题本</div>
            <div class="li-sub">${store.wrongCount()} 道错题 · 答错自动收录</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
      </div>

      <div class="section-title">📚 按模块练习</div>
      <div class="list">${modItems}</div>

      <div class="section-title">📝 章节测验</div>
      <div class="list">${chapItems}</div>
      <div style="height:16px"></div>
    `, '题库', { tab: 'quiz' });
    bindNav();
    // 点击统计栏刷新(兜底:重新读取 localStorage 渲染)
    const bar = app.querySelector('[data-refresh-stats]');
    if (bar) bar.addEventListener('click', () => pageQuizList());
  }

  /* ============================================================
   * 页面:练习(从题库抽题)
   * ============================================================ */
  let practiceState = null;

  function pagePractice(mid) {
    const pool = mid === 'random'
      ? Object.keys(QUESTION_BANK).reduce((arr, k) => arr.concat(QUESTION_BANK[k]), [])
      : (QUESTION_BANK[mid] || []);
    if (!pool.length) { location.hash = '#/quiz'; return; }
    const questions = shuffle(pool).slice(0, Math.min(10, pool.length)).map(shuffleOpts);
    const mod = MODULES.find(x => x.id === mid);
    practiceState = {
      questions,
      idx: 0,
      correct: 0,
      answered: false,
      selected: -1,
      mid,
      src: mod ? mod.name : (mid === 'random' ? '随机练习' : '题库')
    };
    renderPracticeFrame();
  }

  function renderPracticeFrame() {
    const s = practiceState;
    if (!s || !s.questions.length) { location.hash = '#/quiz'; return; }
    const q = s.questions[s.idx];
    const pct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);

    const options = q.o.map((opt, i) => {
      let cls = 'option';
      if (s.answered) {
        if (i === q.a) { cls += ' correct'; }
        else if (i === s.selected) { cls += ' wrong'; }
        cls += ' disabled';
      } else if (i === s.selected) {
        cls += ' selected';
      }
      return `<button class="${cls}" data-opt="${i}">
        <span class="opt-letter">${LETTERS[i]}</span>
        <span>${esc(opt)}</span>
      </button>`;
    }).join('');

    render(`
      <div class="quiz-question">
        <div class="qz-progress">
          <span>第 ${s.idx + 1} / ${s.questions.length} 题</span>
          <div class="qz-bar"><i style="width:${pct}%"></i></div>
          <span>${s.correct} 对</span>
        </div>
        <div class="qz-q">${esc(q.q)}</div>
        ${options}
        <div id="qz-feedback"></div>
        ${!s.answered ? `
          <button class="btn-submit" data-submit ${s.selected === -1 ? 'disabled' : ''}>提交答案</button>
        ` : `
          <button class="btn-primary" style="width:100%;margin-top:8px" data-next>${s.idx === s.questions.length - 1 ? '查看结果' : '下一题 →'}</button>
        `}
      </div>
    `, '题库练习', { back: '#/quiz', tab: 'quiz' });

    if (!s.answered) {
      // 点选项:仅选中高亮,不判题
      app.querySelectorAll('[data-opt]').forEach(b => {
        b.addEventListener('click', () => {
          s.selected = parseInt(b.getAttribute('data-opt'), 10);
          renderPracticeFrame();
        });
      });
      // 提交答案:判题并立即计入统计
      const submit = app.querySelector('[data-submit]');
      if (submit) submit.addEventListener('click', () => {
        if (s.selected === -1) return;
        s.answered = true;
        if (s.selected === q.a) {
          s.correct++;
          store.addPractice(1, 1);
        } else {
          store.addPractice(0, 1);
          store.addWrong(q.q, q.o, q.a, s.src || '题库');
        }
        renderPracticeFrame();
      });
    } else {
      const fb = app.querySelector('#qz-feedback');
      const isRight = s.selected === q.a;
      fb.innerHTML = `
        <div class="qz-explain">
          ${isRight
            ? '<b>✅ 回答正确!</b>'
            : `<b>❌ 回答错误</b> · 正确答案是 <b>${LETTERS[q.a]}. ${esc(q.o[q.a])}</b>`}
        </div>`;
      app.querySelector('[data-next]').addEventListener('click', () => {
        if (s.idx === s.questions.length - 1) {
          renderPracticeResult();
        } else {
          s.idx++;
          s.answered = false;
          s.selected = -1;
          renderPracticeFrame();
        }
      });
    }
  }

  function renderPracticeResult() {
    const s = practiceState;
    const total = s.questions.length;
    const score = Math.round((s.correct / total) * 100);

    let verdict, sub;
    if (score === 100) { verdict = '🏆 满分!'; sub = '太厉害了!'; }
    else if (score >= 80) { verdict = '🌟 非常棒!'; sub = '掌握得很好!'; }
    else if (score >= 60) { verdict = '👍 还不错'; sub = '再练练会更好!'; }
    else { verdict = '💪 继续加油'; sub = '建议先复习课程再练!'; }

    render(`
      <div class="quiz-result">
        <div class="qz-score"><span class="n">${score}</span><span class="t">分</span></div>
        <div class="qz-verdict">${verdict}</div>
        <div class="qz-sub">${esc(sub)} · 答对 ${s.correct}/${total} 题</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="btn-ghost" data-nav="#/quiz">返回题库</button>
          <button class="btn-primary" data-retry>再练一次</button>
        </div>
      </div>
    `, '练习结果', { back: '#/quiz', tab: 'quiz' });
    bindNav();
    const retry = app.querySelector('[data-retry]');
    if (retry) retry.addEventListener('click', () => pagePractice(s.mid));
  }

  /* ============================================================
   * 页面:章节测验(固定 5 题)
   * ============================================================ */
  let quizState = null;

  function pageQuizRun(qid) {
    const quiz = QUIZZES.find(q => q.id === qid);
    if (!quiz) { location.hash = '#/quiz'; return; }
    quizState = { quiz, questions: quiz.questions.map(shuffleQuizOpts), idx: 0, correct: 0, answered: false, selected: -1 };
    renderQuizFrame();
  }

  function renderQuizFrame() {
    const s = quizState;
    const q = s.questions[s.idx];
    const mod = MODULES.find(m => m.id === s.quiz.id);
    const color = mod ? mod.color : '#4A7CF7';
    const pct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);

    const options = q.options.map((opt, i) => {
      let cls = 'option';
      if (s.answered) {
        if (i === q.answer) { cls += ' correct'; }
        else if (i === s.selected) { cls += ' wrong'; }
        cls += ' disabled';
      } else if (i === s.selected) {
        cls += ' selected';
      }
      return `<button class="${cls}" data-opt="${i}">
        <span class="opt-letter">${LETTERS[i]}</span>
        <span>${esc(opt)}</span>
      </button>`;
    }).join('');

    render(`
      <div class="quiz-question">
        <div class="qz-progress">
          <span>第 ${s.idx + 1} / ${s.questions.length} 题</span>
          <div class="qz-bar"><i style="width:${pct}%"></i></div>
          <span>${s.correct} 对</span>
        </div>
        <div class="qz-q">${esc(q.q)}</div>
        ${options}
        <div id="qz-feedback"></div>
        ${!s.answered ? `
          <button class="btn-submit" data-submit ${s.selected === -1 ? 'disabled' : ''}>提交答案</button>
        ` : `
          <button class="btn-primary" style="width:100%;margin-top:8px" data-next>${s.idx === s.questions.length - 1 ? '查看结果' : '下一题 →'}</button>
        `}
      </div>
    `, s.quiz.title, { back: '#/quiz', tab: 'quiz' });

    if (!s.answered) {
      app.querySelectorAll('[data-opt]').forEach(b => {
        b.addEventListener('click', () => {
          s.selected = parseInt(b.getAttribute('data-opt'), 10);
          renderQuizFrame();
        });
      });
      const submit = app.querySelector('[data-submit]');
      if (submit) submit.addEventListener('click', () => {
        if (s.selected === -1) return;
        s.answered = true;
        if (s.selected === q.answer) {
          s.correct++;
          store.addPractice(1, 1);
        } else {
          store.addPractice(0, 1);
          store.addWrong(q.q, q.options, q.answer, '章节测验-' + s.quiz.title);
        }
        renderQuizFrame();
      });
    } else {
      const fb = app.querySelector('#qz-feedback');
      const isRight = s.selected === q.answer;
      fb.innerHTML = `
        <div class="qz-explain">
          ${isRight
            ? '<b>✅ 回答正确!</b>'
            : `<b>❌ 回答错误</b> · 正确答案是 <b>${LETTERS[q.answer]}. ${esc(q.options[q.answer])}</b>`}
        </div>`;
      app.querySelector('[data-next]').addEventListener('click', () => {
        if (s.idx === s.questions.length - 1) {
          renderQuizResult();
        } else {
          s.idx++;
          s.answered = false;
          s.selected = -1;
          renderQuizFrame();
        }
      });
    }
  }

  function renderQuizResult() {
    const s = quizState;
    const total = s.questions.length;
    const score = Math.round((s.correct / total) * 100);
    store.saveQuizScore(s.quiz.id, score);

    let verdict, sub;
    if (score === 100) { verdict = '🏆 满分!'; sub = '太厉害了,你是 WPS 专家!'; }
    else if (score >= 80) { verdict = '🌟 非常棒!'; sub = '掌握得很好,可以挑战下一模块!'; }
    else if (score >= 60) { verdict = '👍 还不错'; sub = '再复习一下课程,争取更高分!'; }
    else { verdict = '💪 继续加油'; sub = '建议重新学习本模块课程再试一次!'; }

    render(`
      <div class="quiz-result">
        <div class="qz-score"><span class="n">${score}</span><span class="t">分</span></div>
        <div class="qz-verdict">${verdict}</div>
        <div class="qz-sub">${esc(sub)} · 答对 ${s.correct}/${total} 题</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="btn-ghost" data-nav="#/quiz">返回列表</button>
          <button class="btn-primary" data-retry>重新测验</button>
        </div>
        ${score === 100 ? '<div style="margin-top:16px;font-size:13px;color:var(--text-2)">成就「满分学霸」已解锁 🎉</div>' : ''}
      </div>
    `, s.quiz.title, { back: '#/quiz', tab: 'quiz' });
    bindNav();
    const retry = app.querySelector('[data-retry]');
    if (retry) retry.addEventListener('click', () => pageQuizRun(s.quiz.id));
  }

  /* ============================================================
   * 页面:计算机二级考试首页
   * ============================================================ */
  function pageExamHome() {
    const totalPoints = EXAM_POINTS.reduce((n, c) => n + c.points.length, 0);
    const pastStats = EXAM_PAST_STATS || { total: 0, choice: 0, adapted: 0, years: {} };
    const yearKeys = Object.keys(pastStats.years || {}).sort().reverse();

    // 考点分类卡片
    const catCards = EXAM_POINTS.map(c => `
      <div class="list-item" data-nav="#/exam/point/${c.id}">
        <div class="li-icon" style="background:${c.color}20">${c.icon}</div>
        <div class="li-main">
          <div class="li-title">${esc(c.name)}</div>
          <div class="li-sub">${c.points.length} 个考点 · ${esc(c.desc)}</div>
        </div>
        <div class="li-arrow">›</div>
      </div>`).join('');

    // 真题年份入口
    const yearItems = yearKeys.map(y => `
      <div class="list-item" data-nav="#/exam/past/${y}">
        <div class="li-icon" style="background:#fff3e0">📄</div>
        <div class="li-main">
          <div class="li-title">${y} 年真题改编</div>
          <div class="li-sub">${pastStats.years[y]} 道题 · 选择题 + 大题改编</div>
        </div>
        <div class="li-arrow">›</div>
      </div>`).join('');

    render(`
      <div class="home-hero" style="background:linear-gradient(135deg,#E04444 0%,#f56a5a 100%)">
        <div class="greet">NCRE 二级 · WPS Office 高级应用与设计</div>
        <div class="big">计算机二级 WPS 备考</div>
        <div class="stats-row">
          <span>📋 考点 ${totalPoints} 个</span>
          <span>📄 真题改编 ${pastStats.total} 道</span>
          <span>⏱ 120 分钟 · 60 分及格</span>
        </div>
      </div>

      <div class="section-title">📚 考点精讲(知识点讲解)</div>
      <div class="list">${catCards}</div>

      <div class="section-title">📄 历年真题改编(2023-2026 考向)</div>
      <div class="list" style="margin-bottom:12px">
        <div class="list-item" data-nav="#/exam/past/all">
          <div class="li-icon" style="background:#ffe8e8">🎲</div>
          <div class="li-main">
            <div class="li-title">全部真题改编随机练习</div>
            <div class="li-sub">${pastStats.choice} 道选择题 + ${pastStats.adapted} 道大题改编题</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
      </div>
      <div class="list">${yearItems}</div>

      <div class="section-title">🧭 其他入口</div>
      <div class="list" style="margin-bottom:16px">
        <div class="list-item" data-nav="#/module/exam">
          <div class="li-icon" style="background:#eaf0ff">📖</div>
          <div class="li-main">
            <div class="li-title">考试课程(章节讲解)</div>
            <div class="li-sub">7 节课:考试介绍、大纲解读、备考攻略</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
        <div class="list-item" data-nav="#/practice/exam">
          <div class="li-icon" style="background:#eef9f2">🎯</div>
          <div class="li-main">
            <div class="li-title">考试题库练习(129 题)</div>
            <div class="li-sub">随机抽 10 题巩固</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
      </div>
    `, '计算机二级 WPS', { tab: 'exam' });
    bindNav();
  }

  /* ---------- 考点分类详情 ---------- */
  function pageExamPointCat(catId) {
    const cat = EXAM_POINTS.find(c => c.id === catId);
    if (!cat) { location.hash = '#/exam'; return; }

    const pointItems = cat.points.map((p, i) => {
      const firstSection = p.sections[0];
      return `
        <div class="list-item" data-nav="#/exam/point/${cat.id}/${i}">
          <div class="li-icon ${'todo'}" style="background:${cat.color}20;color:${cat.color}">${i + 1}</div>
          <div class="li-main">
            <div class="li-title">${esc(p.title)}</div>
            <div class="li-sub">${p.sections.length} 个小节 · ${esc(firstSection ? firstSection.heading : '')}</div>
          </div>
          <div class="li-arrow">›</div>
        </div>`;
    }).join('');

    render(`
      <div class="list-item" style="background:${cat.color};color:#fff;border-radius:14px;margin:8px 14px 14px;padding:18px;cursor:default;box-shadow:var(--shadow)">
        <div style="font-size:34px">${cat.icon}</div>
        <div style="flex:1">
          <div style="font-weight:700;font-size:17px">${esc(cat.name)}</div>
          <div style="font-size:13px;opacity:.9;margin-top:2px">${esc(cat.desc)}</div>
        </div>
      </div>
      <div class="list">${pointItems}</div>
      <div style="height:16px"></div>
    `, cat.name, { back: '#/exam', tab: 'exam' });
    bindNav();
  }

  /* ---------- 考点知识点详情 ---------- */
  function pageExamPointDetail(catId, idx) {
    const cat = EXAM_POINTS.find(c => c.id === catId);
    const p = cat && cat.points[parseInt(idx, 10)];
    if (!cat || !p) { location.hash = '#/exam'; return; }

    const sections = p.sections.map(s => `
      <div class="section-block">
        <h3>${esc(s.heading)}</h3>
        <p>${esc(s.body)}</p>
        ${s.tips ? s.tips.map(t => `<div class="tip-box">💡 ${esc(t)}</div>`).join('') : ''}
      </div>`).join('');

    render(`
      <div class="lesson-view">
        <div class="lesson-head">
          <span class="lh-tag" style="background:${cat.color}20;color:${cat.color}">${esc(cat.icon)} ${esc(cat.name)}</span>
          <h2>${esc(p.title)}</h2>
          <div class="lh-meta">考点精讲 · ${p.sections.length} 个小节</div>
        </div>
        ${sections}
        <div style="height:10px"></div>
      </div>
    `, p.title, { back: '#/exam/point/' + cat.id, tab: 'exam' });
  }

  /* ---------- 真题练习 ---------- */
  let pastState = null;

  function pageExamPast(year) {
    const pool = year === 'all'
      ? EXAM_PAST_QUESTIONS
      : EXAM_PAST_QUESTIONS.filter(q => q.year === year);
    if (!pool.length) { location.hash = '#/exam'; return; }

    const questions = shuffle(pool).slice(0, Math.min(10, pool.length)).map(shuffleOpts);
    pastState = {
      questions,
      idx: 0,
      correct: 0,
      answered: false,
      selected: -1,
      year,
      label: year === 'all' ? '历年真题改编' : year + ' 年真题改编'
    };
    renderPastFrame();
  }

  function renderPastFrame() {
    const s = pastState;
    const q = s.questions[s.idx];
    const pct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);

    const options = q.o.map((opt, i) => {
      let cls = 'option';
      if (s.answered) {
        if (i === q.a) { cls += ' correct'; }
        else if (i === s.selected) { cls += ' wrong'; }
        cls += ' disabled';
      } else if (i === s.selected) {
        cls += ' selected';
      }
      return `<button class="${cls}" data-opt="${i}">
        <span class="opt-letter">${LETTERS[i]}</span>
        <span>${esc(opt)}</span>
      </button>`;
    }).join('');

    render(`
      <div class="quiz-question">
        <div class="qz-progress">
          <span>第 ${s.idx + 1} / ${s.questions.length} 题</span>
          <div class="qz-bar"><i style="width:${pct}%"></i></div>
          <span>${s.correct} 对</span>
        </div>
        <div class="qz-q">${esc(q.q)}</div>
        ${options}
        <div id="qz-feedback"></div>
        ${!s.answered ? `
          <button class="btn-submit" data-submit ${s.selected === -1 ? 'disabled' : ''}>提交答案</button>
        ` : `
          <button class="btn-primary" style="width:100%;margin-top:8px" data-next>${s.idx === s.questions.length - 1 ? '查看结果' : '下一题 →'}</button>
        `}
      </div>
    `, s.label + ' · ' + (q.tag === '大题改编' ? '大题改编' : '选择题'), { back: '#/exam', tab: 'exam' });

    if (!s.answered) {
      app.querySelectorAll('[data-opt]').forEach(b => {
        b.addEventListener('click', () => {
          s.selected = parseInt(b.getAttribute('data-opt'), 10);
          renderPastFrame();
        });
      });
      const submit = app.querySelector('[data-submit]');
      if (submit) submit.addEventListener('click', () => {
        if (s.selected === -1) return;
        s.answered = true;
        if (s.selected === q.a) {
          s.correct++;
          store.addPractice(1, 1);
        } else {
          store.addPractice(0, 1);
          store.addWrong(q.q, q.o, q.a, s.label + '-' + (q.tag === '大题改编' ? '大题改编' : '选择题'));
        }
        renderPastFrame();
      });
    } else {
      const fb = app.querySelector('#qz-feedback');
      const isRight = s.selected === q.a;
      fb.innerHTML = `
        <div class="qz-explain">
          ${isRight
            ? '<b>✅ 回答正确!</b>'
            : `<b>❌ 回答错误</b> · 正确答案是 <b>${LETTERS[q.a]}. ${esc(q.o[q.a])}</b>`}
        </div>`;
      app.querySelector('[data-next]').addEventListener('click', () => {
        if (s.idx === s.questions.length - 1) {
          renderPastResult();
        } else {
          s.idx++;
          s.answered = false;
          s.selected = -1;
          renderPastFrame();
        }
      });
    }
  }

  function renderPastResult() {
    const s = pastState;
    const total = s.questions.length;
    const score = Math.round((s.correct / total) * 100);

    let verdict, sub;
    if (score === 100) { verdict = '🏆 满分!'; sub = '真题改编全对,考试稳了!'; }
    else if (score >= 80) { verdict = '🌟 非常棒!'; sub = '真题改编掌握得很好!'; }
    else if (score >= 60) { verdict = '👍 及格线以上'; sub = '继续巩固,冲刺更高分!'; }
    else { verdict = '💪 继续加油'; sub = '回看考点精讲再练!'; }

    render(`
      <div class="quiz-result">
        <div class="qz-score"><span class="n">${score}</span><span class="t">分</span></div>
        <div class="qz-verdict">${verdict}</div>
        <div class="qz-sub">${esc(sub)} · 答对 ${s.correct}/${total} 题</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="btn-ghost" data-nav="#/exam">返回首页</button>
          <button class="btn-primary" data-retry>再练一次</button>
        </div>
      </div>
    `, s.label + ' · 练习结果', { back: '#/exam', tab: 'exam' });
    bindNav();
    const retry = app.querySelector('[data-retry]');
    if (retry) retry.addEventListener('click', () => pageExamPast(s.year));
  }

  /* ============================================================
   * 页面:错题本
   * ============================================================ */
  function pageWrongList() {
    const wrong = store.getWrong();
    const keys = Object.keys(wrong).sort((a, b) => wrong[b].lastAt - wrong[a].lastAt);
    const total = keys.length;

    const items = keys.map(k => {
      const w = wrong[k];
      const srcLabel = w.src || '题库';
      return `
        <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:8px">
          <div style="width:100%;display:flex;align-items:center;gap:10px">
            <div class="li-icon" style="background:#fdf0f0;color:var(--danger)">✗</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:14px;font-weight:600;line-height:1.5">${esc(w.q)}</div>
              <div style="font-size:12px;color:var(--text-2);margin-top:3px">
                ${esc(srcLabel)} · 错了 ${w.count} 次 · ${fmtTime(w.lastAt)}
              </div>
            </div>
          </div>
          <div style="width:100%;padding-left:50px;font-size:13px;color:var(--success)">
            ✅ 正确答案:${esc(LETTERS[w.a])}. ${esc(w.o[w.a])}
          </div>
          <div style="width:100%;display:flex;gap:8px;padding-left:50px">
            <button class="btn-ghost" style="padding:6px 14px;font-size:12.5px" data-wrong-del="${esc(k)}">移除</button>
          </div>
        </div>`;
    }).join('');

    render(`
      <div class="practice-bar">
        <div class="pb-info">📕 错题本共 <b>${total}</b> 题</div>
        ${total ? '<div class="btn-primary" style="padding:8px 16px;font-size:13px" data-wrong-practice>重新练习</div>' : ''}
      </div>
      ${total ? `
        <div class="list">${items}</div>
      ` : `
        <div class="empty"><div class="e-ico">🎉</div>错题本是空的!<br>做题时答错的题目会自动收进来,方便复习巩固</div>
      `}
      <div style="height:16px"></div>
    `, '错题本', { back: '#/mine', tab: 'mine' });

    // 移除错题
    app.querySelectorAll('[data-wrong-del]').forEach(b => {
      b.addEventListener('click', () => {
        store.removeWrong(b.getAttribute('data-wrong-del'));
        pageWrongList();
      });
    });
    // 重新练习:走 hash 路由,保证返回按钮可用
    const btn = app.querySelector('[data-wrong-practice]');
    if (btn) btn.addEventListener('click', () => { location.hash = '#/wrong/practice'; });
  }

  function fmtTime(ts) {
    const d = new Date(ts);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const pad = n => String(n).padStart(2, '0');
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (sameDay) return '今天 ' + hm;
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
  }

  /* ---------- 错题重新练习 ---------- */
  let wrongState = null;

  function pageWrongPractice() {
    const wrong = store.getWrong();
    const pool = Object.keys(wrong).map(k => ({ key: k, q: wrong[k].q, o: wrong[k].o, a: wrong[k].a }));
    if (!pool.length) { location.hash = '#/wrong'; return; }
    const questions = shuffle(pool).slice(0, Math.min(10, pool.length)).map(shuffleOpts);
    wrongState = {
      questions,
      idx: 0,
      correct: 0,
      answered: false,
      selected: -1
    };
    renderWrongFrame();
  }

  function renderWrongFrame() {
    const s = wrongState;
    const q = s.questions[s.idx];
    const pct = Math.round(((s.idx + (s.answered ? 1 : 0)) / s.questions.length) * 100);

    const options = q.o.map((opt, i) => {
      let cls = 'option';
      if (s.answered) {
        if (i === q.a) { cls += ' correct'; }
        else if (i === s.selected) { cls += ' wrong'; }
        cls += ' disabled';
      } else if (i === s.selected) {
        cls += ' selected';
      }
      return `<button class="${cls}" data-opt="${i}">
        <span class="opt-letter">${LETTERS[i]}</span>
        <span>${esc(opt)}</span>
      </button>`;
    }).join('');

    render(`
      <div class="quiz-question">
        <div class="qz-progress">
          <span>错题第 ${s.idx + 1} / ${s.questions.length} 题</span>
          <div class="qz-bar"><i style="width:${pct}%"></i></div>
          <span>${s.correct} 对</span>
        </div>
        <div class="qz-q">${esc(q.q)}</div>
        ${options}
        <div id="qz-feedback"></div>
        ${!s.answered ? `
          <button class="btn-submit" data-submit ${s.selected === -1 ? 'disabled' : ''}>提交答案</button>
        ` : `
          <button class="btn-primary" style="width:100%;margin-top:8px" data-next>${s.idx === s.questions.length - 1 ? '完成' : '下一题 →'}</button>
        `}
      </div>
    `, '错题练习', { back: '#/wrong', tab: 'mine' });

    if (!s.answered) {
      app.querySelectorAll('[data-opt]').forEach(b => {
        b.addEventListener('click', () => {
          s.selected = parseInt(b.getAttribute('data-opt'), 10);
          renderWrongFrame();
        });
      });
      const submit = app.querySelector('[data-submit]');
      if (submit) submit.addEventListener('click', () => {
        if (s.selected === -1) return;
        s.answered = true;
        if (s.selected === q.a) {
          s.correct++;
          store.addPractice(1, 1);
          // 答对了就从错题本移除
          store.removeWrong(q.key);
        } else {
          store.addPractice(0, 1);
          store.addWrong(q.q, q.o, q.a, '错题重练');
        }
        renderWrongFrame();
      });
    } else {
      const fb = app.querySelector('#qz-feedback');
      const isRight = s.selected === q.a;
      fb.innerHTML = `
        <div class="qz-explain">
          ${isRight
            ? '<b>✅ 回答正确!已从错题本移除 🎉</b>'
            : `<b>❌ 仍未答对</b> · 正确答案是 <b>${LETTERS[q.a]}. ${esc(q.o[q.a])}</b>`}
        </div>`;
      app.querySelector('[data-next]').addEventListener('click', () => {
        if (s.idx === s.questions.length - 1) {
          const left = store.wrongCount();
          showModal('📕', '错题练习完成', `本次答对 ${s.correct} 题,已从错题本移除。错题本还剩 ${left} 题。`, '返回错题本', () => location.hash = '#/wrong');
        } else {
          s.idx++;
          s.answered = false;
          s.selected = -1;
          renderWrongFrame();
        }
      });
    }
  }

  /* ============================================================
   * 页面:我的
   * ============================================================ */
  function pageMine() {
    const done = doneLessons();
    const total = totalLessons();
    const pct = fmtPct(done, total);
    const scores = store.getQuizScores();
    const practice = store.getPractice();
    const wrongCount = store.wrongCount();
    const avg = practice.total
      ? Math.round((practice.correct / practice.total) * 100)
      : 0;
    const badges = getBadges();
    const unlocked = badges.filter(b => b.unlocked).length;

    const badgeHtml = badges.map(b => `
      <div class="badge ${b.unlocked ? 'unlocked' : 'locked'}" title="${esc(b.name)}">
        <div class="b-ico">${b.ico}</div>
        <div class="b-name">${esc(b.name)}</div>
      </div>`).join('');

    render(`
      <div class="profile-card">
        <div class="profile-avatar">🧑‍🎓</div>
        <div>
          <div class="p-name">WPS 学习者</div>
          <div class="p-sub">已解锁 ${unlocked}/${badges.length} 个成就</div>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-box"><div class="s-n">${pct}%</div><div class="s-t">课程进度</div></div>
        <div class="stat-box"><div class="s-n">${practice.total}</div><div class="s-t">累计做题</div></div>
        <div class="stat-box"><div class="s-n">${avg}%</div><div class="s-t">练习正确率</div></div>
      </div>

      <div class="section-title">📕 错题本</div>
      <div class="list" style="margin-bottom:6px">
        <div class="list-item" data-nav="#/wrong">
          <div class="li-icon" style="background:#fdf0f0">📕</div>
          <div class="li-main">
            <div class="li-title">我的错题</div>
            <div class="li-sub">${wrongCount} 道错题 · 答错自动收录,可重新练习</div>
          </div>
          ${wrongCount > 0 ? `<span style="background:var(--danger);color:#fff;border-radius:999px;padding:2px 10px;font-size:12px">${wrongCount}</span>` : ''}
          <div class="li-arrow">›</div>
        </div>
      </div>

      <div class="section-title">🏆 成就徽章</div>
      <div class="badge-grid">${badgeHtml}</div>

      <div class="section-title">⚙️ 其他</div>
      <div class="list menu-list">
        <div class="list-item" data-nav="#/kb"><div class="li-icon">🔍</div><div class="li-main"><div class="li-title">知识库检索</div></div><div class="li-arrow">›</div></div>
        <div class="list-item" data-nav="#/funcs"><div class="li-icon">🧮</div><div class="li-main"><div class="li-title">函数库案例</div></div><div class="li-arrow">›</div></div>
        <div class="list-item" data-update>
          <div class="li-icon">🔄</div>
          <div class="li-main">
            <div class="li-title">检查更新</div>
            <div class="li-sub">当前版本 v${esc(APP_VERSION)}${navigator.onLine === false ? ' · 当前离线' : ''}</div>
          </div>
          <div class="li-arrow">›</div>
        </div>
        <div class="list-item" data-reset>
          <div class="li-icon">🗑️</div>
          <div class="li-main"><div class="li-title">重置学习进度</div></div>
          <div class="li-arrow">›</div>
        </div>
      </div>
    `, '我的', { tab: 'mine' });

    bindNav();
    app.querySelector('[data-reset]').addEventListener('click', () => {
      showModal('⚠️', '确认重置?', '将清空所有学习进度、练习记录和测验成绩,且不可恢复。', '确定重置', () => {
        store.resetAll();
        pageMine();
      });
    });

    const upItem = app.querySelector('[data-update]');
    if (upItem) {
      upItem.addEventListener('click', function () {
        const sub = upItem.querySelector('.li-sub');
        if (sub) sub.textContent = '正在检查更新…';
        runUpdateCheck(false).then(function () {
          if (sub && document.body.contains(sub)) {
            sub.textContent = '当前版本 v' + APP_VERSION + (navigator.onLine === false ? ' · 当前离线' : '');
          }
        });
      });
    }
  }

  /* ---------- 路由 ---------- */
  function router() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    const route = parts[0] || 'home';

    if (route === 'home' || route === '') return pageHome();
    if (route === 'learn') return pageLearn();
    if (route === 'module' && parts[1]) return pageModule(parts[1]);
    if (route === 'lesson' && parts[1] && parts[2]) return pageLesson(parts[1], parts[2]);
    if (route === 'kb') return pageKb();
    if (route === 'kb-detail' && parts[1]) {
      const k = KNOWLEDGE.find(x => x.title === decodeURIComponent(parts[1]));
      if (k) return pageKbDetail(k);
      return pageKb();
    }
    if (route === 'funcs') return pageFuncs();
    if (route === 'func-detail' && parts[1]) return pageFuncDetail(decodeURIComponent(parts[1]));
    if (route === 'exam' && parts[1] === 'point' && parts[2] && parts[3]) return pageExamPointDetail(parts[2], parts[3]);
    if (route === 'exam' && parts[1] === 'point' && parts[2]) return pageExamPointCat(parts[2]);
    if (route === 'exam' && parts[1] === 'past' && parts[2]) return pageExamPast(parts[2]);
    if (route === 'exam') return pageExamHome();
    if (route === 'quiz' && parts[1] === 'random') return pagePractice('random');
    if (route === 'quiz' && parts[1]) return pageQuizRun(parts[1]);
    if (route === 'practice' && parts[1]) return pagePractice(parts[1]);
    if (route === 'wrong' && parts[1] === 'practice') return pageWrongPractice();
    if (route === 'wrong') return pageWrongList();
    if (route === 'quiz') return pageQuizList();
    if (route === 'mine') return pageMine();
    return pageHome();
  }

  window.addEventListener('hashchange', router);
  if (!location.hash) location.hash = '#/';
  syncSafeTop();
  router();

  // 启动后联网检查更新(有网且距上次检查超过 6 小时才会请求)
  setTimeout(autoCheckUpdate, 3000);
})();
