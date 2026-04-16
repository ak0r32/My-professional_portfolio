@echo off
echo ========================================
echo Email System Test
echo ========================================
echo.

echo Step 1: Checking if backend is running...
curl -s http://localhost:5007/health > nul
if %errorlevel% equ 0 (
    echo ✅ Backend server is running on port 5007
) else (
    echo ❌ Backend server is NOT running
    echo.
    echo Please start the backend first:
    echo   start-5007.bat
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Testing contact API...
echo Sending test message...
echo.

set "testData={\"name\":\"Test User\",\"email\":\"test@example.com\",\"message\":\"This is a test message to validate the email system is working properly.\"}"

curl -X POST http://localhost:5007/api/contact/send ^
  -H "Content-Type: application/json" ^
  -d "%testData%"

echo.
echo.
echo ========================================
echo TEST COMPLETE
echo ========================================
echo.
echo Check the backend console for email sending status.
echo.
echo If using Gmail: Check kumaraniket59141@gmail.com inbox
echo If using Ethereal: Go to https://ethereal.email
echo   Login: test@ethereal.email / testpassword
echo.
echo Press any key to exit...
pause >nul