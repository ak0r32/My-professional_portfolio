@echo off
echo ========================================
echo Portfolio Website - Installation Fix
echo ========================================
echo.

echo This script will fix common installation issues.
echo.

echo Step 1: Removing old installation files...
if exist node_modules (
    echo Removing node_modules...
    rmdir /s /q node_modules
    echo ✓ Removed node_modules
)

if exist package-lock.json (
    echo Removing package-lock.json...
    del package-lock.json
    echo ✓ Removed package-lock.json
)

echo.
echo Step 2: Clearing npm cache...
call npm cache clean --force
echo ✓ Cache cleared

echo.
echo Step 3: Installing with legacy peer deps...
echo (This fixes version conflicts)
echo.
npm install --legacy-peer-deps

echo.
if %errorlevel% equ 0 (
    echo ========================================
    echo ✅ INSTALLATION SUCCESSFUL!
    echo ========================================
    echo.
    echo To start the development server:
    echo   npm run dev
    echo.
    echo Then open: http://localhost:3000
    echo.
    echo Enjoy your portfolio website! 🎉
) else (
    echo ========================================
    echo ❌ INSTALLATION FAILED
    echo ========================================
    echo.
    echo Try these alternatives:
    echo 1. Run: npm install --force
    echo 2. Install yarn: npm install -g yarn
    echo    Then: yarn install
    echo 3. Check Node.js version: node --version
    echo    (Should be 18 or higher)
)

echo.
pause