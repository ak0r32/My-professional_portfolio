@echo off
echo ========================================
echo FINAL ADMIN LOGIN TEST
echo ========================================
echo.

echo Step 1: Testing Backend Login
echo ----------------------------------------
node test-login-direct.js
echo.

echo Step 2: Testing Frontend API
echo ----------------------------------------
node test-frontend-api.js
echo.

echo ========================================
echo ✅ ADMIN CREDENTIALS UPDATED!
echo ========================================
echo.
echo Email: admin@cybersecurity.dev
echo Password: Admin123!
echo.
echo ========================================
echo HOW TO LOGIN:
echo ========================================
echo.
echo 1. Make sure BOTH servers are running:
echo    - Frontend: http://localhost:3000
echo    - Backend: http://localhost:5007
echo.
echo 2. Open browser and go to: http://localhost:3000/login
echo.
echo 3. Click "Use Admin Account" button
echo    (auto-fills credentials)
echo.
echo 4. Click "Access Resources"
echo.
echo 5. You'll be redirected to /resources page
echo.
echo 6. Scroll down to "Admin Control Panel"
echo.
echo 7. Click "Upload New Course"
echo    (goes to /admin/courses/new)
echo.
echo ========================================
echo TEST PAGES:
echo ========================================
echo.
echo 1. Debug Login: http://localhost:3000/debug-login.html
echo 2. Test Login: http://localhost:3000/test-frontend-login.html
echo 3. Admin Courses: http://localhost:3000/admin/courses/new
echo.
echo ========================================
echo.

pause