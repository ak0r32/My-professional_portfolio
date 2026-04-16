@echo off
echo Starting Portfolio Website Development Server...
echo.

echo Checking Node.js version...
node --version
echo.

echo Installing dependencies if needed...
call npm install
echo.

echo Starting development server with webpack...
echo.
echo The site will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause