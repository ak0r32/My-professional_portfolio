@echo off
echo ========================================
echo CHECKING BACKEND STATUS
echo ========================================
echo.
echo Testing if backend is running on port 5007...
echo.

curl http://localhost:5007/health 2>nul

if %errorlevel% equ 0 (
    echo.
    echo ✓ Backend is RUNNING on port 5007
) else (
    echo.
    echo ✗ Backend is NOT running
    echo.
    echo To start backend:
    echo 1. Open Command Prompt
    echo 2. Run: cd "C:\Users\Pc\Desktop\my project\cybersecurity-backend"
    echo 3. Run: npm run dev
)

echo.
echo ========================================
pause
