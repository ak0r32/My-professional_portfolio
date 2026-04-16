@echo off
echo ========================================
echo Testing Production Build Locally
echo ========================================
echo.

echo Step 1: Building for production...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Build failed! Please fix errors above.
    pause
    exit /b 1
)

echo.
echo ✅ Build successful!
echo.

echo Step 2: Starting production server...
echo.
echo Your site will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server when done testing.
echo.

call npm run start

pause
