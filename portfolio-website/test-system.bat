@echo off
echo ========================================
echo Portfolio Website - System Test
echo ========================================
echo.

echo 1. Checking if Node.js is installed...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo 2. Checking if npm is installed...
npm --version
if errorlevel 1 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo.
echo 3. Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo 4. Building the project...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed! Check for TypeScript errors.
    pause
    exit /b 1
)

echo.
echo 5. Starting development server in background...
start cmd /k "npm run dev"

echo.
echo ========================================
echo SYSTEM READY!
echo ========================================
echo.
echo Server is starting at http://localhost:3000
echo.
echo Test Credentials:
echo - Admin: admin@aniketkumar.dev / admin123
echo - User: demo@aniketkumar.dev / demo123
echo.
echo Steps to test:
echo 1. Open http://localhost:3000 in browser
echo 2. Click "Sign In" and login as admin
echo 3. Click "Admin Panel" in navbar
echo 4. Create a new course
echo 5. Verify it appears on home page (#courses section)
echo.
echo Press any key to open browser...
pause >nul
start http://localhost:3000

echo.
echo Press any key to exit...
pause >nul