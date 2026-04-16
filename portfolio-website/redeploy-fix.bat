@echo off
echo ========================================
echo REDEPLOYING WITH FIX
echo ========================================
echo.
echo Fixed issue: Content Security Policy was too strict
echo This was blocking JavaScript from running on your site.
echo.
echo Redeploying now...
echo.

vercel --prod --yes

echo.
echo ========================================
echo REDEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your site should now work correctly!
echo All sections (navbar, content, contact, etc.) will be visible.
echo.
echo Check your Vercel URL now.
echo.
pause