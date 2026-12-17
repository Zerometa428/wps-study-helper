# WPS 学习助手

> 面向计算机二级 WPS Office 高级应用与设计备考的学习助手，提供考点精讲、操作练习、知识速查与错题回顾，也保留完整的 WPS 入门课程。

## 📋 项目简介

「WPS 学习助手」是一款面向零基础用户的 WPS Office 学习应用,采用**纯前端 + 本地存储**架构,无后端、无框架依赖(原生 HTML/CSS/JavaScript)。它同时覆盖两条学习路径:

1. **计算机二级备考** —— 面向全国计算机等级考试(NCRE)二级「WPS Office 高级应用与设计」科目，提供考点精讲、考向改编练习、章节练习和错题复习;
2. **日常办公入门** —— 从认识电脑开始，系统学习 WPS 文字 / 表格 / 演示 / PDF 的常用操作。

应用以 PWA(Progressive Web App)形式发布,支持安装到桌面/手机、离线缓存;同时通过 Capacitor 打包为 Android 原生应用(`WPS学习助手.apk`)。

## ✨ 功能特性

| 模块 | 说明 |
| --- | --- |
| 🏠 首页 | 二级备考主入口、练题快捷入口、备考课程进度、知识速查与函数公式入口 |
| 📖 课程 | 11 个模块 × 57 节零基础课程;每节含知识点讲解、分步操作(steps)与实用贴士(tips),完成可标记进度 |
| 🔍 知识库 | 8 大分类共 209 个知识点条目，包含二级 WPS 高频操作流程与考前检查清单，支持检索 |
| 🧮 函数库 | 7 大分类共 91 个 WPS 表格函数,每个含语法、参数、说明、案例代码与易错提示 |
| 🎓 二级 WPS | 考点精讲(6 大板块:考试常识、计算机基础、公共基础、文字/表格/演示考点)+ 2023–2026 考向改编练习(90 题) |
| 📝 题库 | 11 套分模块练习 + 随机练习;支持错题自动收集到「错题本」并反复重练 |
| 👤 我的 | 7 枚成就徽章(初出茅庐→万事通)、答题统计、错题本管理、一键重置进度 |

**其它特性**

- 答题练习记录正确率与最高分,成绩本地持久化;
- 纯前端 SPA,Hash 路由,无网络依赖,数据全部存于 `localStorage`;
- PWA 离线支持:`sw.js` 采用「网络优先、失败回退缓存」策略,并内置版本强制更新机制。

## 🛠 技术栈

- **前端**:原生 HTML5 + CSS3 + JavaScript(ES5/ES6,IIFE 模块化,无框架、无构建步骤)
- **PWA**:`manifest.json` + Service Worker(`sw.js`),支持离线缓存与安装
- **打包**:Capacitor 8(@capacitor/android)打包 Android APK
- **工具链**:Node.js(仅用于题库生成,`tools/gen-quiz.js`)

## 📁 目录结构

```
├── index.html              # 入口页(移动端 PWA,内置缓存版本强制更新 v12)
├── manifest.json           # PWA 清单
├── sw.js                   # Service Worker(网络优先,缓存名 wps-learn-v12)
├── css/
│   └── style.css           # 移动端样式(942 行,含深色变量体系)
├── js/
│   ├── data.js             # 课程数据:11 模块 57 课 + 11 套测验 + 每日技巧
│   ├── kb.js               # 知识库:8 分类 209 条
│   ├── functions.js        # 函数库:7 分类 91 个函数
│   ├── quiz-bank.js        # 自动生成的题库(1177 题,勿手改)
│   ├── exam-points.js      # 二级考试考点精讲(6 板块 23 个考点)
│   ├── exam-past.js        # 2023–2026 真题改编 90 题(选择 + 大题改编)
│   └── app.js              # 应用逻辑:路由、页面渲染、进度/成就/错题系统
├── icons/                  # PWA 图标(192/512)
├── tools/
│   ├── gen-quiz.js         # 题库生成器(读取 functions.js/kb.js → 生成 quiz-bank.js)
│   ├── publish-release.js  # 发布 GitHub Release 并上传 WPS.apk
│   ├── update-selftest.js  # 更新检查逻辑自测(版本比较 / 附件解析)
│   └── release-notes/      # 各版本更新说明(同时作为 Release 正文)
├── android/                # Capacitor Android 壳工程(见下方说明)
│   ├── app/wps-release.jks # 安卓签名证书(已 gitignore,务必备份)
│   └── .../ApkUpdaterPlugin.java # 应用内下载更新 APK 的原生插件(调起系统安装器)
└── WPS学习助手.apk         # 已构建的 Android 安装包
```

## 🚀 本地运行

项目为纯静态站点,无需安装依赖即可运行:

```bash
# 任意静态服务器均可,例如 Python:
python -m http.server 8080
# 或 Node:
npx serve .
```

浏览器访问 `http://localhost:8080` 即可。PWA 的 Service Worker 仅在 `https` 或 `localhost` 环境下生效。

### 重新生成题库

题库由脚本根据 `functions.js` 与 `kb.js` 自动生成,修改函数库/知识库后需重新生成:

```bash
node tools/gen-quiz.js   # 输出 js/quiz-bank.js(共 1177 题)
```

## 📱 Android 打包

`android/` 目录为 Capacitor 工程(应用 ID:`com.wps.learnassistant`),`android/app/www/` 与 `android/app/android/app/src/main/assets/public/` 是网页副本,构建时同步。

```bash
cd android/app
npx cap sync android     # 同步 www 到原生工程
npx cap open android     # 用 Android Studio 打开并构建
```

> 说明:`android/sdk`、`android/jdk*`、`android/gradle*` 为本地构建工具链(已被 `.gitignore` 忽略),`android/download.js` 是下载 Gradle 等工具的重定向跟随脚本。根目录的 `WPS学习助手.apk` 为最终产物。

本次源码更新到 1.12.0 并已同步至 Android 网页资源目录。根目录现有 `WPS学习助手.apk` 仍是原包，当前构建环境无法加载 Gradle Windows 原生组件，因此尚未生成包含本次更新的新 APK。

## 🔄 版本更新机制

### 1. 应用版本号

- `js/app.js` 顶部常量 `APP_VERSION`(当前 `1.12.0`)是展示给用户、并与 GitHub Release 比较的唯一版本号;
- 打包前必须同步 `android/app/android/app/build.gradle` 的 `versionName` 并递增 `versionCode`;
- `index.html` 中的 `V`、各资源 `?v=` 参数、`sw.js` 的 `CACHE_NAME` 是**缓存版本**(当前 `v12`),与 APP_VERSION 无关,但每次发版都要一起 +1,否则 WebView 仍会读到旧缓存。

发版时改动文件:修改资源后同步更新 `index.html` 中的 `V`、各资源的 `?v=` 参数、`sw.js` 中的 `CACHE_NAME` 与 `CORE_ASSETS`。

### 2. 在线检查更新(联网时)

App 启动 3 秒后静默检查 `https://api.github.com/repos/Zerometa428/wps-study-helper/releases/latest`,之后每 6 小时最多自动检查一次;离线或请求失败时完全静默,不打扰用户。

- 把 Release 的 `tag_name`(如 `v1.11`)与 `APP_VERSION` 比较,更新则弹窗展示新版本号与 Release 说明;
- 「立即更新」在 Android APK 内**不跳浏览器**:由原生插件 `ApkUpdaterPlugin`(Capacitor 插件名 `ApkUpdater`)在后台线程把 Release 里的 `*.apk` 下载到应用缓存目录,弹窗内实时显示百分比,下载完成后通过 `FileProvider` 调起**系统安装器**,用户确认即可覆盖安装;
- 首次使用需在系统设置里允许本应用「安装未知应用」(`REQUEST_INSTALL_PACKAGES` 权限,Android 8+ 由用户在设置页确认),插件会引导跳转;
- 浏览器/PWA 环境没有该插件,自动回退为「新标签页打开下载链接」;下载失败时也会提供浏览器下载兜底;
- 「稍后再说」把该版本记入 `localStorage['wps_update_skip_ver']`,同一版本不再自动打扰(手动检查仍会提示);
- 「我的 → 检查更新」可随时手动检查,并显示当前版本号。

> 说明:Android 不允许普通应用静默安装,所以「应用内更新」= 应用内下载 + 调起系统安装界面,最后一步仍需用户点「安装」确认。这是系统限制,不是实现偷懒。

### 3. 发布新版本流程

1. 改代码后:`APP_VERSION` 改为新版本号;`index.html` 的 `V` 与 `?v=`、`sw.js` 的 `CACHE_NAME` 一起 +1;`build.gradle` 的 `versionName` 同步、`versionCode` +1;
2. `npx cap sync android` 同步网页资源,再执行 `gradle :app:assembleRelease` 生成 APK,把产物复制成根目录 `WPS学习助手.apk`;
3. 在 GitHub 创建 Release:**tag 必须是 `vX.Y` 格式**(如 `v1.9`),上传 APK 并把附件命名为 `WPS.apk`(或任意 `*.apk`,App 取第一个 apk 附件)。仓库自带脚本可一次完成建 tag、写说明、传附件:

   ```bash
   set GITHUB_TOKEN=ghp_xxx        # 需要 repo 权限
   node tools/publish-release.js v1.9 "v1.9.0 联网自动检查更新" tools/release-notes/v1.9.md "WPS学习助手.apk"
   ```

4. Release 正文会原样显示在更新弹窗里(超过 800 字截断),写好「本次更新内容」;`tools/release-notes/` 下按版本保存更新说明。
5. 发布前可用 `node tools/update-selftest.js` 自测:校验版本比较、`*.apk` 附件解析,并打印线上最新版本与本地 `APP_VERSION` 的比较结果。

> ⚠️ **签名证书**:`android/app/wps-release.jks`(别名 `wps`,口令见 `build.gradle` 的 `signingConfigs.release`)是覆盖升级的唯一凭据,**务必备份且不要提交到仓库**。丢失后新包签名不同,老用户只能卸载重装,学习进度(localStorage)会丢。
> 历史遗留:v1.8 及更早的 APK 使用 debug 证书签名且私钥已丢失,所以从 v1.9 起是一次性签名变更 —— 老用户需卸载旧版再装 v1.9,之后所有版本都能正常覆盖升级。

## 💾 本地数据存储

所有学习数据保存在浏览器 `localStorage`,键名如下:

| 键 | 内容 |
| --- | --- |
| `wps_learn_progress_v1` | 课程完成进度 |
| `wps_learn_quiz_v1` | 各套测验最高分 |
| `wps_learn_badgeseen_v1` | 已展示过的成就徽章 |
| `wps_learn_practice_v1` | 累计练习总数 / 正确数 |
| `wps_learn_wrong_v1` | 错题本(按题目内容去重,含错次与时间) |

## 📊 内容数据一览

| 数据 | 数量 |
| --- | --- |
| 课程模块 | 11 |
| 课程小节 | 57 |
| 知识库分类 / 条目 | 8 / 209 |
| 函数分类 / 函数 | 7 / 91 |
| 测验套数 | 11 |
| 练习题库 | 1177 题 |
| 考点板块 / 考点 | 6 / 23 |
| 真题改编(2023–2026) | 90 题 |


