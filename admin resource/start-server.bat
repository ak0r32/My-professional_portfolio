@echo off
echo Starting Cybersecurity Resource Platform...
echo.

echo 1. Creating uploads directory...
if not exist uploads mkdir uploads

echo 2. Starting MongoDB (if installed locally)...
echo    Note: If MongoDB is not running, you may need to start it manually.
echo    Windows: Run 'net start MongoDB' as Administrator
echo.

echo 3. Starting backend server...
node server.js

echo.
echo If the server started successfully, you can access:
echo - Backend API: http://localhost:5000
echo - Frontend: http://localhost:3000 (run in separate terminal: cd client && npm start)
pause