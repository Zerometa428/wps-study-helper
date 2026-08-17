# WPS 学习助手

> 零基础学 WPS Office:课程、知识库、函数库、计算机二级(WPS)考试题库 —— 一个纯前端、移动端优先的 PWA 学习应用。

## 📋 项目简介

「WPS 学习助手」是一款面向零基础用户的 WPS Office 学习应用,采用**纯前端 + 本地存储**架构,无后端、无框架依赖(原生 HTML/CSS/JavaScript)。它同时覆盖两条学习路径:

1. **日常办公入门** —— 从认识电脑开始,系统学习 WPS 文字 / 表格 / 演示 / PDF 的完整操作;
2. **计算机二级备考** —— 针对全国计算机等级考试(NCRE)二级「WPS Office 高级应用与设计」科目,提供考点精讲、近三年真题与 1149 道练习题库。

应用以 PWA(Progressive Web App)形式发布,支持安装到桌面/手机、离线缓存;同时通过 Capacitor 打包为 Android 原生应用(`WPS学习助手.apk`)。

## ✨ 功能特性

| 模块 | 说明 |
| --- | --- |
| 🏠 首页 | 问候语、学习进度环、各模块进度卡片、每日技巧(DAILY_TIPS)、继续学习入口 |
| 📖 课程 | 11 个模块 × 57 节零基础课程;每节含知识点讲解、分步操作(steps)与实用贴士(tips),完成可标记进度 |
| 🔍 知识库 | 8 大分类共 192 个知识点条目,支持按标题/关键词检索 |
| 🧮 函数库 | 7 大分类共 87 个 WPS 表格函数,每个含语法、参数、说明、案例代码与易错提示 |
| 🎓 二级 WPS | 考点精讲(6 大板块:考试常识、计算机基础、公共基础、文字/表格/演示考点)+ 2023–2026 真题演练(90 题) |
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
├── index.html              # 入口页(移动端 PWA,内置版本强制更新 v6)
├── manifest.json           # PWA 清单
├── sw.js                   # Service Worker(网络优先,缓存名 wps-learn-v6)
├── css/
│   └── style.css           # 移动端样式(942 行,含深色变量体系)
├── js/
│   ├── data.js             # 课程数据:11 模块 57 课 + 11 套测验 + 每日技巧
│   ├── kb.js               # 知识库:8 分类 192 条
│   ├── functions.js        # 函数库:7 分类 87 个函数
│   ├── quiz-bank.js        # 自动生成的题库(1149 题,勿手改)
│   ├── exam-points.js      # 二级考试考点精讲(6 板块 23 个考点)
│   ├── exam-past.js        # 2023–2026 真题 90 题(选择 + 大题改编)
│   └── app.js              # 应用逻辑:路由、页面渲染、进度/成就/错题系统
├── icons/                  # PWA 图标(192/512)
├── tools/
│   └── gen-quiz.js         # 题库生成器(读取 functions.js/kb.js → 生成 quiz-bank.js)
├── android/                # Capacitor Android 壳工程(见下方说明)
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
node tools/gen-quiz.js   # 输出 js/quiz-bank.js(共 1149 题)
```

## 📱 Android 打包

`android/` 目录为 Capacitor 工程(应用 ID:`com.wps.learnassistant`),`android/app/www/` 与 `android/app/android/app/src/main/assets/public/` 是网页副本,构建时同步。

```bash
cd android/app
npx cap sync android     # 同步 www 到原生工程
npx cap open android     # 用 Android Studio 打开并构建
```

> 说明:`android/sdk`、`android/jdk*`、`android/gradle*` 为本地构建工具链(已被 `.gitignore` 忽略),`android/download.js` 是下载 Gradle 等工具的重定向跟随脚本。根目录的 `WPS学习助手.apk` 为最终产物。

## 🔄 版本更新机制

`index.html` 与 `sw.js` 中带有版本号(当前 `v6`):

- 页面加载时读取 `localStorage['wps_app_ver']`,发现版本变化会**注销所有 Service Worker、清空缓存并强制刷新**;
- 发版流程:修改资源后同步更新 `index.html` 中的 `V`、各资源的 `?v=` 参数、`sw.js` 中的 `CACHE_NAME` 与 `CORE_ASSETS`。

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
| 知识库分类 / 条目 | 8 / 192 |
| 函数分类 / 函数 | 7 / 87 |
| 测验套数 | 11 |
| 练习题库 | 1149 题 |
| 考点板块 / 考点 | 6 / 23 |
| 真题(2023–2026) | 90 题 |

## 📄 许可

项目仓库内未附带 LICENSE 文件,版权归作者所有。内容数据(课程、知识库、函数库)为原创整理,真题改编自公开考试资料,仅供学习交流使用。
