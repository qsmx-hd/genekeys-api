@echo off
chcp 65001 >nul
title GenKeys API 服务器

echo.
echo ╔══════════════════════════════════════╗
echo ║   🧬 GenKeys API 服务器启动中...    ║
echo ╚══════════════════════════════════════╝
echo.

:: 1. 先杀掉占用 8001 端口的旧进程
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8001.*LISTENING" 2^>nul') do (
    echo [清理] 终止旧进程 PID=%%a ...
    taskkill /PID %%a /F >nul 2>&1
    timeout /t 1 /nobreak >nul
)

:: 2. 切换到 GenKeys 目录
cd /d "C:\Users\user\WorkBuddy\2026-06-01-task-24\GenKeys"

:: 3. 设置环境变量并启动
set RUN_SERVER=1
echo [启动] Gene Keys Profiler API ...
echo.
"C:\Users\user\.workbuddy\binaries\node\versions\22.12.0\node.exe" server.js

:: 如果 Node 退出了
echo.
echo [结束] 服务器已停止。
pause
