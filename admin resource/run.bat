@echo off
cd /d "%~dp0"
echo Starting Cybersecurity Resource Platform from: %cd%
echo.

if not exist uploads mkdir uploads
echo Created uploads directory
echo.

echo Starting backend server on port 5000...
echo MongoDB should be running on mongodb://localhost:27017
echo.

node server.js

if errorlevel 1 (
    echo.
    echo Server failed to start. Possible issues:
    echo 1. MongoDB is not running
    echo 2. Port 5000 is already in use
    echo 3. Dependencies are not installed
    echo.
    echo To install dependencies: npm install
    echo To start MongoDB (Windows): net start MongoDB
)

pause