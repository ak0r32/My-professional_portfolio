@echo off
echo ========================================
echo FULL NEXT.JS RESTART
echo ========================================
echo.
echo This will:
echo 1. Clear Next.js cache
echo 2. Clear node_modules cache
echo 3. Restart dev server
echo.

echo Step 1: Clearing Next.js cache...
if exist .next (
    rmdir /s /q .next
    echo ✓ .next folder deleted
) else (
    echo ✓ No .next folder to delete
)

echo.
echo Step 2: Clearing node_modules cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo ✓ node_modules\.cache deleted
) else (
    echo ✓ No node_modules\.cache to delete
)

echo.
echo Step 3: Starting dev server...
echo.
echo Press Ctrl+C to stop the server
echo.
npm run dev
