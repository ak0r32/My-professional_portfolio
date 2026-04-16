@echo off
echo ========================================
echo Portfolio Website - Clean Installation
echo ========================================
echo.

echo Step 1: Cleaning up old installations...
if exist node_modules (
    echo Removing node_modules folder...
    rmdir /s /q node_modules
)

if exist package-lock.json (
    echo Removing package-lock.json...
    del package-lock.json
)

if exist yarn.lock (
    echo Removing yarn.lock...
    del yarn.lock
)

if exist pnpm-lock.yaml (
    echo Removing pnpm-lock.yaml...
    del pnpm-lock.yaml
)

echo.
echo Step 2: Clearing npm cache...
call npm cache clean --force

echo.
echo Step 3: Installing dependencies...
echo.
echo Choose installation method:
echo 1. npm install (standard)
echo 2. npm install --legacy-peer-deps (if version conflicts)
echo 3. yarn install
echo 4. pnpm install
echo.
set /p choice="Enter choice (1-4): "

if "%choice%"=="1" (
    echo Installing with npm...
    npm install
) else if "%choice%"=="2" (
    echo Installing with npm --legacy-peer-deps...
    npm install --legacy-peer-deps
) else if "%choice%"=="3" (
    echo Installing with yarn...
    yarn install
) else if "%choice%"=="4" (
    echo Installing with pnpm...
    pnpm install
) else (
    echo Invalid choice. Using npm install...
    npm install
)

echo.
if errorlevel 1 (
    echo Installation failed. Try option 2 (--legacy-peer-deps) or use yarn/pnpm.
) else (
    echo Installation successful!
    echo.
    echo To start the development server:
    echo npm run dev
    echo.
    echo Then open http://localhost:3000
)

echo.
pause