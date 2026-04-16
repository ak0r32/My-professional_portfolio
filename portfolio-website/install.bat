@echo off
echo Installing portfolio website dependencies...
echo.

echo Step 1: Check if Node.js is installed
node --version
if errorlevel 1 (
    echo Error: Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo Step 2: Install dependencies
echo If npm fails due to execution policy, try running PowerShell as Administrator and run:
echo Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
echo.
echo Or use yarn if installed:
echo yarn install
echo.
echo Press any key to try npm install...
pause >nul

npm install --no-audit --no-fund
if errorlevel 1 (
    echo.
    echo npm install failed. Trying alternative methods...
    echo.
    echo Method 1: Use yarn (if installed)
    yarn --version >nul 2>&1
    if errorlevel 1 (
        echo yarn is not installed. Installing yarn...
        npm install -g yarn
    )
    yarn install
    if errorlevel 1 (
        echo.
        echo Method 2: Use pnpm (if installed)
        pnpm --version >nul 2>&1
        if errorlevel 1 (
            echo pnpm is not installed. Installing pnpm...
            npm install -g pnpm
        )
        pnpm install
    )
)

echo.
echo Installation complete!
echo.
echo To start the development server:
echo npm run dev
echo.
echo Open http://localhost:3000 in your browser
echo.
pause