@echo off
setlocal EnableExtensions
title InterviewPrep Pro - Start
cd /d "%~dp0"

if not exist "server\.env" ( echo [X] server\.env not found. Run setup.bat first. & goto :end )
if not exist "server\node_modules\express" ( echo [X] Backend dependencies missing. Run setup.bat first. & goto :end )
if not exist "client\node_modules\react" ( echo [X] Frontend dependencies missing. Run setup.bat first. & goto :end )

echo Starting InterviewPrep Pro...
start "InterviewPrep Pro - Backend (port 5000)" cmd /k "cd /d %~dp0server && npm start"
timeout /t 4 /nobreak >nul
start "InterviewPrep Pro - Frontend (port 5173)" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo ==================================================
echo   Frontend (open this):  http://localhost:5173
echo   Backend API:           http://localhost:5000/api/health
echo.
echo   Two new windows were opened. If either shows a red error,
echo   read the message in that window (usually a MySQL password issue).
echo   Close both windows to stop the app.
echo ==================================================
timeout /t 6 /nobreak >nul
start "" http://localhost:5173
:end
echo.
pause
endlocal
