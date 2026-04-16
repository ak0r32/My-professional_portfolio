@echo off
echo ========================================
echo DEPLOY ONLY - Portfolio Website
echo ========================================
echo.
echo This will deploy your portfolio to Vercel WITHOUT building first.
echo Use this if you've already tested the build locally.
echo.
echo Press any key to deploy...
pause > nul

echo.
echo Deploying to Vercel...
echo.
vercel --prod --yes

echo.
echo ========================================
echo DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your portfolio is now LIVE!
echo Check the URL above.
echo.
pause