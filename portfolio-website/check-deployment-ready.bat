@echo off
echo ========================================
echo Deployment Readiness Check
echo ========================================
echo.

set "READY=1"

echo Checking project files...
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo ❌ node_modules not found
    echo    Run: npm install
    set "READY=0"
) else (
    echo ✅ node_modules found
)

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found
    set "READY=0"
) else (
    echo ✅ package.json found
)

REM Check if next.config.js exists
if not exist "next.config.js" (
    echo ❌ next.config.js not found
    set "READY=0"
) else (
    echo ✅ next.config.js found
)

REM Check if public folder exists
if not exist "public\" (
    echo ❌ public folder not found
    set "READY=0"
) else (
    echo ✅ public folder found
)

REM Check if profile image exists
if not exist "public\profile-image.jpg" (
    echo ⚠️  Warning: public\profile-image.jpg not found
    echo    Add your profile image before deploying
)

REM Check if CV exists
if not exist "public\Aniket-Kumar-CV.pdf" (
    echo ⚠️  Warning: public\Aniket-Kumar-CV.pdf not found
    echo    Add your CV/Resume before deploying
)

echo.
echo Checking environment...
echo.

REM Check if .env.production exists
if not exist ".env.production" (
    echo ⚠️  Warning: .env.production not found
    echo    Copy .env.production.example and fill in values
) else (
    echo ✅ .env.production found
)

echo.
echo ========================================

if "%READY%"=="1" (
    echo ✅ Project is ready for deployment!
    echo.
    echo Next steps:
    echo 1. Review PRE-DEPLOYMENT-CHECKLIST.md
    echo 2. Test locally: test-production.bat
    echo 3. Deploy: deploy-vercel.bat
) else (
    echo ❌ Project is NOT ready for deployment
    echo    Please fix the issues above
)

echo ========================================
echo.

pause
