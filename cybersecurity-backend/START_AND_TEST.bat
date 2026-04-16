@echo off
echo ========================================
echo CYBERSECURITY BACKEND - START & TEST
echo ========================================
echo.

echo IMPORTANT: Run this in COMMAND PROMPT, not PowerShell!
echo.

echo Step 1: Starting Backend Server...
echo.
echo If you see errors, make sure:
echo 1. Node.js is installed (node -v should show version)
echo 2. Dependencies are installed (run: npm install)
echo 3. Port 5007 is not in use
echo.

timeout /t 3 /nobreak > nul

echo Starting server on port 5007...
echo ========================================
node node_modules\tsx\dist\cli.mjs src/server.ts