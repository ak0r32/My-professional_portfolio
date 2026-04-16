@echo off
echo ========================================
echo Update and Deploy Workflow
echo ========================================
echo.

echo This script will help you deploy your changes.
echo.

echo Step 1: Testing your changes locally...
echo.
echo Starting development server...
echo Press Ctrl+C when you're done testing.
echo.
pause

start cmd /k "npm run dev"

echo.
echo Step 2: After testing, press any key to continue...
pause

echo.
echo Step 3: Building for production...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Build failed! Please fix errors above.
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Build successful!
echo.

echo Step 4: Do you want to deploy now? (Y/N)
set /p DEPLOY="Deploy to production? (Y/N): "

if /i "%DEPLOY%"=="Y" (
    echo.
    echo Deploying to Vercel...
    call vercel --prod
    echo.
    echo ========================================
    echo ✅ Deployment Complete!
    echo ========================================
    echo.
    echo Your changes are now live!
) else (
    echo.
    echo Deployment cancelled.
    echo Run 'deploy-vercel.bat' when ready to deploy.
)

echo.
pause
