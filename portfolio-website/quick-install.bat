@echo off
echo ========================================
echo QUICK INSTALLATION FOR PORTFOLIO WEBSITE
echo ========================================
echo.

echo Step 1: Checking Node.js and npm...
where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo Node.js: %node --version%
echo npm: %npm --version%
echo.

echo Step 2: Installing dependencies...
echo This may take a few minutes...
npm install --no-audit --no-fund

if errorlevel 1 (
    echo ERROR: Failed to install dependencies!
    echo.
    echo Try these solutions:
    echo 1. Delete node_modules folder: rmdir /s /q node_modules
    echo 2. Delete package-lock.json: del package-lock.json
    echo 3. Run: npm cache clean --force
    echo 4. Try again: npm install
    pause
    exit /b 1
)

echo.
echo Step 3: Verifying installation...
if exist node_modules (
    echo ✓ Dependencies installed successfully!
) else (
    echo ✗ Installation failed - node_modules not found
    pause
    exit /b 1
)

echo.
echo ========================================
echo INSTALLATION COMPLETE!
echo ========================================
echo.
echo To start the development server:
echo   1. Open terminal in this folder
echo   2. Run: npm run dev
echo   3. Open http://localhost:3000
echo.
echo Demo credentials:
echo   Email: demo@aniketkumar.dev
echo   Password: demo123
echo.
pause