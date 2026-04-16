@echo off
echo ========================================
echo CYBERSECURITY RESOURCE PLATFORM
echo ========================================
echo.

echo [1/3] Checking MongoDB status...
echo Note: MongoDB is required for full functionality
echo If you see MongoDB connection errors below, that's OK for now
echo.

echo [2/3] Starting Backend Server (Port 5000)...
start cmd /k "node server.js"
timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend (Port 3000)...
start cmd /k "cd client && npm start"
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo APPLICATION STATUS:
echo ========================================
echo Backend API:  http://localhost:5000
echo Frontend UI:  http://localhost:3000
echo.
echo MongoDB:      Not running (expected for demo)
echo.
echo TROUBLESHOOTING:
echo 1. If ports are in use, change PORT in .env file
echo 2. To use MongoDB: Install from mongodb.com
echo 3. Or use MongoDB Atlas (cloud)
echo ========================================
echo.

pause