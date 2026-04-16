@echo off
echo ============================================
echo PORTFOLIO WEBSITE - FIX & RUN
echo ============================================
echo.

echo Step 1: Checking system...
where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js found
echo.

echo Step 2: Fixing package.json...
if exist package-fixed.json (
    copy /y package-fixed.json package.json >nul
    echo ✓ Fixed package.json
) else (
    echo ✗ package-fixed.json not found
    goto :create_package
)

:create_package
echo Creating clean package.json...
(
echo {
echo   "name": "portfolio-website",
echo   "version": "0.1.0",
echo   "private": true,
echo   "scripts": {
echo     "dev": "next dev",
echo     "build": "next build",
echo     "start": "next start",
echo     "lint": "next lint"
echo   },
echo   "dependencies": {
echo     "class-variance-authority": "^0.7.0",
echo     "classnames": "^2.5.1",
echo     "clsx": "^2.0.0",
echo     "framer-motion": "^10.16.5",
echo     "lucide-react": "^0.309.0",
echo     "next": "^14.2.3",
echo     "next-themes": "^0.2.1",
echo     "react": "^18",
echo     "react-dom": "^18",
echo     "react-intersection-observer": "^9.5.3",
echo     "tailwind-merge": "^2.2.0",
echo     "tailwindcss-animate": "^1.0.7"
echo   },
echo   "devDependencies": {
echo     "@types/node": "^20",
echo     "@types/react": "^18",
echo     "@types/react-dom": "^18",
echo     "@typescript-eslint/eslint-plugin": "^6.0.0",
echo     "@typescript-eslint/parser": "^6.0.0",
echo     "autoprefixer": "^10.4.19",
echo     "eslint": "^8.56.0",
echo     "eslint-config-next": "14.0.0",
echo     "postcss": "^8.4.38",
echo     "tailwindcss": "^3.4.0",
echo     "typescript": "^5.3.0"
echo   }
echo }
) > package.json

echo ✓ Created clean package.json
echo.

echo Step 3: Cleaning up...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json
if exist .next rmdir /s /q .next
echo ✓ Cleaned up old files
echo.

echo Step 4: Installing dependencies...
echo This may take 2-3 minutes...
call npm install --no-audit --no-fund

if errorlevel 1 (
    echo.
    echo ✗ Installation failed!
    echo.
    echo Try manual fix:
    echo 1. Delete node_modules folder
    echo 2. Delete package-lock.json
    echo 3. Run: npm cache clean --force
    echo 4. Run: npm install
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed successfully!
echo.

echo Step 5: Starting development server...
echo.
echo ============================================
echo SITE IS STARTING...
echo Open: http://localhost:3000
echo ============================================
echo.
echo Demo credentials:
echo   Email: demo@aniketkumar.dev
echo   Password: demo123
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

if errorlevel 1 (
    echo.
    echo ✗ Failed to start server!
    echo.
    echo Common issues:
    echo 1. Port 3000 might be in use
    echo 2. Check for TypeScript errors
    echo 3. Make sure package.json is valid JSON
    pause
    exit /b 1
)