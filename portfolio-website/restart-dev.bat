@echo off
echo ========================================
echo Restarting Development Server
echo ========================================
echo.

echo Step 1: Cleaning Next.js cache...
if exist .next rmdir /s /q .next
echo Cache cleaned!
echo.

echo Step 2: Starting development server...
echo.
npm run dev

pause
