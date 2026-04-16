@echo off
echo ========================================
echo CONTACT FORM TEST
echo ========================================
echo.
echo This will test if the contact form API is working.
echo Make sure the backend server is running first!
echo.
echo If backend is not running, open another Command Prompt
echo and run: cd cybersecurity-backend && npm run dev
echo.
echo Press Ctrl+C to stop at any time.
echo.

timeout /t 5 /nobreak > nul

echo Testing contact form API...
echo ========================================
node test-contact-simple.js

echo.
echo ========================================
echo TEST RESULTS:
echo.
echo If you see "SUCCESS: Contact form API is working!" 
echo then the API endpoint is correctly configured.
echo.
echo If emails aren't arriving, check:
echo 1. Gmail App Password setup (see GMAIL_APP_PASSWORD_GUIDE.md)
echo 2. Backend console for email service logs
echo 3. contact-messages folder for saved messages
echo.
echo Press any key to exit...
pause >nul