@echo off
echo =======================================
echo     Starting BookNest Application
echo =======================================

echo.
echo Cleaning up old processes so the latest updates apply...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
echo Done!

echo.
echo [1/2] Starting Flask Backend (Port 5000)...
start "BookNest Backend" cmd /k "cd backend && call venv\Scripts\activate && python run.py"

echo [2/2] Starting React Frontend (Port 5173)...
start "BookNest Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Servers are starting in new windows!
echo Once they load, open your browser to: http://localhost:5173
echo.
pause
