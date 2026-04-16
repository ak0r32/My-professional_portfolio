@echo off
echo ========================================
echo Cybersecurity Backend Setup
echo ========================================
echo.

echo Step 1: Generating Prisma client...
call npx prisma generate
if %errorlevel% neq 0 (
    echo ❌ Failed to generate Prisma client
    echo.
    echo Trying alternative method...
    call node node_modules\@prisma\client\generator-build\index.js generate
    if %errorlevel% neq 0 (
        echo ❌ Please run this in Command Prompt (not PowerShell)
        pause
        exit /b 1
    )
)

echo.
echo Step 2: Running database migrations...
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ❌ Database migration failed
    echo.
    echo Note: Using SQLite database (dev.db file)
    echo If you see errors, delete the prisma folder and try again
    pause
    exit /b 1
)

echo.
echo Step 3: Seeding database with admin user...
call npx tsx prisma/seed.ts
if %errorlevel% neq 0 (
    echo ❌ Database seeding failed
    pause
    exit /b 1
)

echo.
echo ✅ Setup completed successfully!
echo.
echo ========================================
echo READY TO START
echo ========================================
echo.
echo To start the backend server, run:
echo   npm run dev
echo.
echo The server will run on: http://localhost:5000
echo.
echo Frontend is in: ../portfolio-website
echo To start frontend, open another Command Prompt and run:
echo   cd "../portfolio-website"
echo   npm run dev
echo.
echo Access URLs:
echo - Backend: http://localhost:5000
echo - Frontend: http://localhost:3000
echo - Admin login: admin@cybersecurity.dev / ChangeThisPassword123!
echo.
echo Press any key to start the backend server...
pause >nul

echo.
echo Starting backend server...
call npm run dev