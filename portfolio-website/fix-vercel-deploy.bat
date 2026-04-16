@echo off
echo ========================================
echo Fix Vercel Deployment
echo ========================================
echo.

echo Option 1: Deploy without environment variables (for testing)
echo Option 2: Add environment variables in Vercel Dashboard
echo.
set /p CHOICE="Choose option (1 or 2): "

if "%CHOICE%"=="1" (
    echo.
    echo Removing environment variable references...
    echo.
    echo Deploying without environment variables...
    vercel --prod --yes
) else if "%CHOICE%"=="2" (
    echo.
    echo Please add these environment variables in Vercel Dashboard:
    echo.
    echo 1. Go to: https://vercel.com/dashboard
    echo 2. Select your project
    echo 3. Settings -> Environment Variables
    echo 4. Add:
    echo    - JWT_SECRET = (generate 32+ random characters)
    echo    - CSRF_SECRET = (generate 32+ different random characters)
    echo.
    echo After adding variables, run:
    echo vercel --prod
    echo.
    pause
) else (
    echo Invalid choice
)

pause