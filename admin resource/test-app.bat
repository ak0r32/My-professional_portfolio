@echo off
echo Testing Cybersecurity Resource Platform...
echo.

echo 1. Checking backend dependencies...
cd /d "%~dp0"
if exist node_modules (
  echo Backend dependencies already installed.
) else (
  echo Installing backend dependencies...
  npm install
)

echo.
echo 2. Checking frontend dependencies...
if exist client\node_modules (
  echo Frontend dependencies already installed.
) else (
  echo Installing frontend dependencies...
  cd client
  npm install
  cd ..
)

echo.
echo 3. Creating necessary directories...
if not exist uploads mkdir uploads
if not exist client\uploads mkdir client\uploads

echo.
echo 4. Starting backend server (in demo mode)...
echo Note: MongoDB is not required for demo mode.
echo Backend will run on: http://localhost:5000
echo.
echo 5. To start frontend, open another terminal and run:
echo    cd client
echo    npm start
echo.
echo 6. Demo credentials:
echo    Admin: admin@example.com / admin123
echo    Regular user: Register any email/password
echo.
echo Press any key to start the backend server...
pause >nul

node server.js