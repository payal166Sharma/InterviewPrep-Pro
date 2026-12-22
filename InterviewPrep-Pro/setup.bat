@echo off
setlocal EnableExtensions
title InterviewPrep Pro - Setup
cd /d "%~dp0"

echo ==================================================
echo   InterviewPrep Pro - one-time setup
echo ==================================================
echo.

REM ---------- 1. Node.js ----------
where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is NOT installed.
  echo     Download the LTS version from https://nodejs.org , install it,
  echo     then close this window and run setup.bat again.
  goto :fail
)
for /f "tokens=*" %%v in ('node -v') do set NODEV=%%v
echo [OK] Node.js %NODEV%
for /f "tokens=1 delims=." %%m in ("%NODEV:v=%") do set NODEMAJOR=%%m
if %NODEMAJOR% LSS 18 (
  echo [X] Node.js 18 or newer is required. Please install the current LTS from https://nodejs.org
  goto :fail
)

REM ---------- 2. npm ----------
where npm >nul 2>nul
if errorlevel 1 (
  echo [X] npm was not found. It normally comes with Node.js - reinstall Node.js from https://nodejs.org
  goto :fail
)
for /f "tokens=*" %%v in ('npm -v') do echo [OK] npm %%v

REM ---------- 3. MySQL ----------
where mysql >nul 2>nul
if errorlevel 1 (
  echo [!] The "mysql" command was not found on PATH.
  echo     This is OK if MySQL Server is installed but not on PATH.
  echo     If MySQL is NOT installed: download "MySQL Installer" from https://dev.mysql.com/downloads/installer/
  echo     and install MySQL Server. Remember the root password you choose.
) else (
  echo [OK] MySQL client found
)

REM ---------- 4. Environment file ----------
if not exist "server\.env" (
  copy /y ".env.example" "server\.env" >nul
  echo.
  echo [!] Created server\.env from .env.example
  echo     NOW: open server\.env in Notepad / VS Code and set
  echo        DB_PASSWORD  = your MySQL root password
  echo        JWT_SECRET   = any long random text
  echo     Save the file, then run setup.bat again.
  start notepad "server\.env"
  goto :pause_end
)
findstr /b /c:"JWT_SECRET=change_this" "server\.env" >nul 2>nul
if not errorlevel 1 (
  echo [X] JWT_SECRET in server\.env is still the example value. Please change it, save, and re-run setup.bat.
  start notepad "server\.env"
  goto :pause_end
)
findstr /b /c:"DB_PASSWORD=your_mysql_password_here" "server\.env" >nul 2>nul
if not errorlevel 1 (
  echo [X] DB_PASSWORD in server\.env is still the example value. Enter your MySQL password, save, and re-run setup.bat.
  start notepad "server\.env"
  goto :pause_end
)
echo [OK] server\.env is configured

REM ---------- 5. Dependencies (skipped when already installed) ----------
echo.
if exist "server\node_modules\express" (
  echo [OK] Backend dependencies already installed - skipping
) else (
  echo Installing backend dependencies - this can take a few minutes...
  pushd server
  call npm install --no-audit --no-fund
  if errorlevel 1 ( popd & echo [X] Backend install failed. Check your internet connection and try again. & goto :fail )
  popd
)
if exist "client\node_modules\react" (
  echo [OK] Frontend dependencies already installed - skipping
) else (
  echo Installing frontend dependencies - this can take a few minutes...
  pushd client
  call npm install --no-audit --no-fund
  if errorlevel 1 ( popd & echo [X] Frontend install failed. Check your internet connection and try again. & goto :fail )
  popd
)

REM ---------- 6. Database tables + sample data ----------
echo.
echo Creating database tables and sample data...
pushd server
call npm run seed
if errorlevel 1 (
  popd
  echo.
  echo [X] Could not set up the database.
  echo     - Is MySQL running? Open "Services" and start "MySQL80".
  echo     - Are DB_USER and DB_PASSWORD in server\.env correct?
  goto :fail
)
popd

echo.
echo ==================================================
echo   Setup complete!
echo   Next step: double-click start.bat
echo   Demo login:  demo@interviewprep.com / Demo@12345
echo ==================================================
goto :pause_end

:fail
echo.
echo Setup did not finish. Fix the problem above and run setup.bat again.
:pause_end
echo.
pause
endlocal
