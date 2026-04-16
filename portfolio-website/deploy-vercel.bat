@echo off
echo ========================================
echo Deploying to Vercel
echo ========================================
echo.

echo Checking if Vercel CLI is installed...
where vercel >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Vercel CLI not found. Installing...
    call npm install -g vercel
    echo.
)

echo.
echo Starting deployment...
echo.

vercel --prod

echo.
echo ========================================
echo Deployment Complete!
echo ========================================
echo.
echo Your site should now be live!
echo Check the URL provided above.
echo.

pause
