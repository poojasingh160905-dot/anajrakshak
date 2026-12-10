@echo off
title AnajRakshak - Start Full-Stack Platform
echo ============================================================
echo   AnajRakshak - Post-Harvest Crop Protection Intelligence
echo ============================================================
echo.
echo Starting Backend API on http://localhost:5000 ...
start "AnajRakshak Backend" cmd /k "cd /d "%~dp0backend" && node server.js"
timeout /t 2 /nobreak >nul
echo Starting Frontend Vite Server on http://localhost:5173 ...
start "AnajRakshak Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"
echo.
echo Both servers started! Open http://localhost:5173 in your browser.
pause
