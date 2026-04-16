@echo off
echo ========================================
echo Cybersecurity Backend Setup Script
echo ========================================
echo.

echo Step 1: Checking Node.js version...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js 18 or higher
    pause
    exit /b 1
)

echo.
echo Step 2: Installing dependencies (if needed)...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 3: Generating Prisma client...
call npx prisma generate
if %errorlevel% neq 0 (
    echo ❌ Failed to generate Prisma client
    echo.
    echo Note: If you see "prisma is not recognized", try:
    echo 1. Open Command Prompt (not PowerShell)
    echo 2. Run: npx prisma generate
    pause
    exit /b 1
)

echo.
echo Step 4: Setting up environment...
if not exist ".env" (
    echo Creating .env file from .env.example...
    copy .env.example .env
    echo.
    echo ⚠️  IMPORTANT: Please edit .env file with your configuration:
    echo   1. DATABASE_URL - Your PostgreSQL connection string
    echo   2. JWT_SECRET - Random 32+ character string
    echo   3. JWT_REFRESH_SECRET - Another random 32+ character string
    echo.
    echo Press any key after editing .env file...
    pause
)

echo.
echo Step 5: Running database migrations...
echo Note: You need PostgreSQL running and DATABASE_URL configured in .env
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ❌ Database migration failed
    echo.
    echo Common issues:
    echo 1. PostgreSQL not running
    echo 2. DATABASE_URL not configured in .env
    echo 3. Invalid database credentials
    pause
    exit /b 1
)

echo.
echo Step 6: Seeding database with admin user...
call npx tsx prisma/seed.ts
if %errorlevel% neq 0 (
    echo ❌ Database seeding failed
    pause
    exit /b 1
)

echo.
echo Step 7: Starting development server...
echo.
echo ✅ Setup completed successfully!
echo.
echo Next steps:
echo 1. Backend will run on: http://localhost:5000
echo 2. Check health endpoint: http://localhost:5000/health
echo 3. Use admin credentials from .env file to login
echo 4. Start frontend in another terminal: cd ../portfolio-website && npm run dev
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev