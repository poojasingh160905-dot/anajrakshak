@echo off
title Push AnajRakshak to GitHub
echo ========================================================
echo    AnajRakshak - Push Project to GitHub Repository
echo ========================================================
echo.

set "GIT_EXE=C:\Users\MSI\AppData\Local\github-copilot-git-2.53.0-4\cmd\git.exe"
if not exist "%GIT_EXE%" (
    set "GIT_EXE=git"
)

echo IMPORTANT: Do NOT push to IMovies-Movie-Ticket-Booking.git.
echo Create a NEW empty repository on GitHub named "anajrakshak" first.
echo.
set /p REPO_URL="Paste your new GitHub Repository URL (e.g. https://github.com/poojasingh160905-dot/anajrakshak.git): "

if "%REPO_URL%"=="" (
    echo [ERROR] No GitHub URL provided. Exiting.
    pause
    exit /b 1
)

"%GIT_EXE%" add -A
"%GIT_EXE%" commit -m "Update AnajRakshak" >nul 2>&1
"%GIT_EXE%" remote remove anajrakshak >nul 2>&1
"%GIT_EXE%" remote add anajrakshak %REPO_URL%
"%GIT_EXE%" push -u anajrakshak anajrakshak:main

echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================================
    echo  SUCCESS! AnajRakshak pushed to GitHub!
    echo  Next: Import this repo on https://vercel.com/new to deploy.
    echo ========================================================
) else (
    echo ========================================================
    echo  Push failed or awaiting browser sign-in.
    echo  Ensure the empty repository exists on GitHub first.
    echo ========================================================
)
pause
