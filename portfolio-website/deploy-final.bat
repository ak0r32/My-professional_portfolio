@echo off
echo ========================================
echo FINAL DEPLOYMENT - Portfolio Website
echo ========================================
echo.
echo This will deploy your portfolio to Vercel.
echo.
echo IMPORTANT: The site will use development security settings.
echo For production, add environment variables in Vercel Dashboard.
echo.
echo Steps:
echo 1. Build the project locally (to check for errors)
echo 2. Deploy to Vercel
echo 3. Get your live URL
echo.
echo Press any key to continue...
pause > nul

echo.
echo Step 1: Building project...
echo.
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Build failed! Please fix the errors above.
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Deploying to Vercel...
echo.
echo If asked about project settings, choose defaults.
echo If asked about environment variables, choose to skip.
echo.
vercel --prod --yes

echo.
echo ========================================
echo DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your portfolio is now LIVE!
echo.
echo Next steps:
echo 1. Visit your Vercel URL
echo 2. Test all pages
echo 3. For production security:
echo    - Add JWT_SECRET in Vercel Dashboard
echo    - Add NEXT_PUBLIC_SITE_URL with your domain
echo.
pause