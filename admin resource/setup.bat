@echo off
echo 🚀 Setting up Cybersecurity Resource Platform

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    exit /b 1
)
echo ✅ Node.js is installed

REM Check if MongoDB is installed
where mongod >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB is not installed or not in PATH.
    echo Please install MongoDB or use MongoDB Atlas.
    set /p continue="Do you want to continue with setup? (y/n): "
    if /i not "%continue%"=="y" (
        exit /b 1
    )
) else (
    REM Try to check if MongoDB is running
    tasklist | findstr /i "mongod" >nul
    if %errorlevel% equ 0 (
        echo ✅ MongoDB is running
    ) else (
        echo ⚠️  MongoDB is installed but not running
        echo Please start MongoDB before running the application
    )
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
call npm install

REM Create uploads directory
echo 📁 Creating uploads directory...
if not exist uploads mkdir uploads

REM Copy environment file
if not exist .env (
    echo 📄 Creating .env file from template...
    copy .env.example .env
    echo ⚠️  Please update the .env file with your configuration
)

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd client
call npm install

REM Create frontend environment file
if not exist .env (
    echo 📄 Creating frontend .env file...
    echo REACT_APP_API_URL=http://localhost:5000/api > .env
)

cd ..

echo.
echo 🎉 Setup completed!
echo.
echo To start the application:
echo.
echo 1. Start MongoDB ^(if using local^):
echo    - Open Command Prompt as Administrator
echo    - Run: net start MongoDB
echo.
echo 2. Start the backend server:
echo    npm start
echo    or for development: npm run dev
echo.
echo 3. Start the frontend ^(in a new terminal^):
echo    cd client ^&^& npm start
echo.
echo 4. Open your browser and navigate to:
echo    - Frontend: http://localhost:3000
echo    - Backend API: http://localhost:5000
echo.
echo 📚 For more details, check the README.md file
pause