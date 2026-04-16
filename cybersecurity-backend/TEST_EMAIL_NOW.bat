@echo off
echo ========================================
echo TEST EMAIL SYSTEM - NO GMAIL REQUIRED
echo ========================================
echo.
echo This will test the email system using Mailtrap (free test SMTP)
echo You'll be able to see emails at: https://mailtrap.io
echo.

echo Step 1: Setting up test environment...
echo.

REM Create a test .env file
(
echo # Test Email Configuration - Using Mailtrap
echo SMTP_HOST="sandbox.smtp.mailtrap.io"
echo SMTP_PORT="2525"
echo SMTP_SECURE="false"
echo SMTP_USER="testuser"
echo SMTP_PASS="testpass"
echo SMTP_FROM="test@cybersecurity.dev"
echo CONTACT_EMAIL="kumaraniket59141@gmail.com"
) > .env.test

echo Test .env file created with Mailtrap settings.
echo.
echo Step 2: Starting test server...
echo.

REM Start server with test environment
set NODE_ENV=test
node node_modules\tsx\dist\cli.mjs src/server.ts

echo.
echo Press any key to exit...
pause >nul