@echo off
echo Starting Cybersecurity Resource Platform Frontend...
echo.

cd client
echo Installing any missing dependencies...
call npm install

echo.
echo Starting React development server...
echo Frontend will be available at: http://localhost:3000
echo.

npm start

pause