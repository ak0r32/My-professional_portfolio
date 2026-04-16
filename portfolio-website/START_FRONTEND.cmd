@echo off
echo ========================================
echo Portfolio Website - Frontend Setup
echo ========================================
echo.

echo Step 1: Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Starting development server...
echo.
echo ✅ Frontend will run on: http://localhost:3000
echo.
echo Note: Make sure backend is running on http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev