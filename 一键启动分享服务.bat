@echo off
chcp 65001 >nul
title WPS学习助手 - 一键启动分享服务

echo ============================================================
echo            WPS 学习助手 - 一键启动分享服务
echo ============================================================
echo.
echo 即将打开两个窗口:
echo   1) 本地网页服务(端口 8000)
echo   2) 公网隧道(生成手机可访问的链接)
echo.
echo 【重要】这两个窗口在分享期间不能关闭,关闭后别人就打不开了。
echo.
pause

echo [1/2] 启动本地网页服务...
start "WPS-本地网页服务(勿关)" cmd /k "cd /d D:\deepseek工作目录\学习WPS && python -m http.server 8000 --bind 0.0.0.0"

timeout /t 3 /nobreak >nul

echo [2/2] 启动公网隧道...
start "WPS-公网隧道(勿关)" cmd /k "cd /d D:\deepseek工作目录\学习WPS\tools && set PATH=E:\nodejs;%PATH% && npx lt --port 8000 --subdomain wps-learn"

echo.
echo ============================================================
echo  启动完成!
echo.
echo  · 本机访问:   http://127.0.0.1:8000
echo  · 手机/别人访问: 看"公网隧道"窗口里显示的 https:// 开头的地址
echo  · 同一Wi-Fi下也可用: http://192.168.8.134:8000
echo.
echo  把这个 https 地址发给别人,手机浏览器打开即可使用。
echo ============================================================
echo.
pause
