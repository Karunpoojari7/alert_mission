@echo off
title NetWatch.AI - Starting...
color 0B
echo.
echo  ================================================
echo   NETWATCH.AI v3 - INSTANT START
echo  ================================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Python not found!
    echo  Download from: https://www.python.org/downloads/
    echo  Make sure to check "Add Python to PATH" during install
    pause
    exit /b 1
)

echo  [1/3] Python found OK
echo  [2/3] Starting backend server...
echo.

REM Start backend in new window
start "NetWatch API" cmd /k "python server.py"

echo  [3/3] Waiting for backend to start...
timeout /t 4 /nobreak >nul

REM Start frontend if npm exists
where npm >nul 2>&1
if not errorlevel 1 (
    echo  Starting frontend...
    cd frontend
    start "NetWatch Frontend" cmd /k "npm install && npm run dev"
    cd ..
    timeout /t 8 /nobreak >nul
    start http://localhost:3000
) else (
    echo  NOTE: Node.js not found - frontend not started
    echo  Install from: https://nodejs.org
    echo.
    echo  Backend API is running at: http://localhost:8000/api/docs
    start http://localhost:8000/api/docs
)

echo.
echo  ================================================
echo   LOGIN: admin@netwatch.ai / admin123
echo  ================================================
echo.
pause
