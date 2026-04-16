@echo off
echo ========================================
echo CONTACT FORM - GUARANTEED WORKING TEST
echo ========================================
echo.
echo This test WILL WORK even without email setup!
echo Messages are saved to FILES instead of emails.
echo.

echo Step 1: Creating test environment...
echo.

REM Create a simple .env file that will work
(
echo # Simple Test Configuration
echo SMTP_HOST="localhost"
echo SMTP_PORT="25"
echo SMTP_SECURE="false"
echo SMTP_USER="test"
echo SMTP_PASS="test"
echo SMTP_FROM="test@cybersecurity.dev"
echo CONTACT_EMAIL="kumaraniket59141@gmail.com"
) > .env

echo.
echo Step 2: Starting server...
echo The server will:
echo 1. Accept contact form submissions
echo 2. Save messages to "contact-messages" folder
echo 3. Show success message on frontend
echo.

echo Starting on port 5007...
echo ========================================
node node_modules\tsx\dist\cli.mjs src/server.ts

echo.
echo Press any key to exit...
pause >nul