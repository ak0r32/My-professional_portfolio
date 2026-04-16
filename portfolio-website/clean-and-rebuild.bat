@echo off
echo ========================================
echo CLEAN BUILD
echo ========================================
echo.
echo Removing build cache...
rmdir /s /q .next
echo Removed .next folder
echo.
echo Removing node_modules cache...
rmdir /s /q node_modules\.cache
echo Removed cache
echo.
echo Rebuilding project...
call npm run build
echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================
    echo BUILD SUCCESSFUL!
    echo ========================================
    echo.
    echo You can now deploy with:
    echo redeploy-fix.bat
    echo.
) else (
    echo ========================================
    echo BUILD FAILED
    echo ========================================
    echo.
    echo Check the errors above.
    echo.
)
pause