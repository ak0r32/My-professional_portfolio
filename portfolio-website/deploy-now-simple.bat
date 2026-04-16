@echo off
echo ========================================
echo Simple Vercel Deployment
echo ========================================
echo.
echo This script will deploy your portfolio to Vercel.
echo.
echo Choose an option:
echo 1. Deploy without environment variables (for testing)
echo 2. Add environment variables first, then deploy
echo.
set /p CHOICE="Enter 1 or 2: "

if "%CHOICE%"=="1" (
    echo.
    echo Deploying without environment variables...
    echo This will use development defaults.
    echo.
    vercel --prod --yes
) else if "%CHOICE%"=="2" (
    echo.
    echo Please add these environment variables in Vercel Dashboard:
    echo.
    echo 1. Go to: https://vercel.com/dashboard
    echo 2. Select your project: portfolio-website
    echo 3. Settings -> Environment Variables
    echo 4. Add these variables:
    echo    - JWT_SECRET = (generate 32+ random characters)
    echo    - NEXT_PUBLIC_SITE_URL = https://your-site.vercel.app
    echo.
    echo To generate a random JWT_SECRET, run this in PowerShell:
    echo -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | %% {[char]$_})
    echo.
    echo After adding variables, run:
    echo vercel --prod
    echo.
    pause
) else (
    echo Invalid choice
    pause
    exit /b 1
)

echo.
echo ========================================
echo Deployment Complete!
echo ========================================
echo.
echo Your site should now be live!
echo Check the URL provided above.
echo.
pause