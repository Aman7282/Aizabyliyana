@echo off
setlocal
cd /d "%~dp0"

REM Use system Node.js if installed; otherwise fall back to the portable Node.js bundled during setup
where node >nul 2>&1
if errorlevel 1 (
  if exist "C:\Users\DELL\.gemini\antigravity\scratch\tools\node-v22.12.0-win-x64\node.exe" (
    set "PATH=C:\Users\DELL\.gemini\antigravity\scratch\tools\node-v22.12.0-win-x64;%PATH%"
  ) else (
    echo [ERROR] Node.js was not found. Please install Node.js 22 LTS from https://nodejs.org/
    pause
    exit /b 1
  )
)

if not exist ".env" (
  echo [SETUP] Creating .env from .env.example...
  copy /Y ".env.example" ".env" >nul
  echo.
  echo [ACTION REQUIRED] Please open .env and set:
  echo   1. DATABASE_URL  ^(your PostgreSQL connection string^)
  echo   2. ENCRYPTION_KEY ^(generate via: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"^)
  echo   3. ADMIN_EMAIL and ADMIN_PASSWORD ^(12+ characters^)
  echo.
  pause
  exit /b 1
)

echo [1/3] Generating Prisma client...
call npx prisma generate
if errorlevel 1 goto :err

echo [2/3] Starting Next.js development server at http://localhost:3000 ...
echo       Admin Portal: http://localhost:3000/admin/login
echo       (If this is your first run, first execute: npx prisma db push ^&^& npm run db:seed)
echo.
call npx next dev --webpack
goto :eof

:err
echo [ERROR] Failed to prepare Prisma client. Check your .env DATABASE_URL and PostgreSQL service.
pause
exit /b 1
