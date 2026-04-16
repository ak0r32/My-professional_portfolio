@echo off
echo ========================================
echo Building for Production
echo ========================================
echo.

echo Step 1: Cleaning previous builds...
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out
echo Cleaned!
echo.

echo Step 2: Installing dependencies...
call npm install
echo.

echo Step 3: Running production build...
call npm run build
echo.

echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Test locally: npm run start
echo 2. Deploy to Vercel: vercel --prod
echo 3. Or deploy to other platforms
echo.

pause
