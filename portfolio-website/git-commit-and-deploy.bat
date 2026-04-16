@echo off
echo ========================================
echo Git Commit and Deploy
echo ========================================
echo.

REM Check if git is initialized
if not exist ".git\" (
    echo Git is not initialized in this project.
    echo.
    echo Do you want to initialize Git now? (Y/N)
    set /p INIT_GIT="Initialize Git? (Y/N): "
    
    if /i "%INIT_GIT%"=="Y" (
        echo.
        echo Initializing Git...
        git init
        echo.
        echo ✅ Git initialized!
    ) else (
        echo.
        echo Skipping Git initialization.
        goto DEPLOY_ONLY
    )
)

echo.
echo Current changes:
echo ----------------------------------------
git status --short
echo ----------------------------------------
echo.

echo Enter commit message:
set /p COMMIT_MSG="Commit message: "

if "%COMMIT_MSG%"=="" (
    echo.
    echo ❌ Commit message cannot be empty!
    pause
    exit /b 1
)

echo.
echo Staging all changes...
git add .

echo.
echo Committing changes...
git commit -m "%COMMIT_MSG%"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠️  Nothing to commit or commit failed.
    echo.
)

echo.
echo Do you want to push to remote? (Y/N)
set /p PUSH="Push to remote? (Y/N): "

if /i "%PUSH%"=="Y" (
    echo.
    echo Pushing to remote...
    git push
    
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ⚠️  Push failed. You may need to set up remote first.
        echo.
        echo To set up remote:
        echo git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
        echo git push -u origin main
        echo.
    ) else (
        echo.
        echo ✅ Pushed to remote!
        echo.
        echo If you have Vercel connected to Git, your site will auto-deploy!
        echo Check: https://vercel.com/dashboard
    )
)

:DEPLOY_ONLY
echo.
echo Do you want to deploy manually to Vercel? (Y/N)
set /p DEPLOY="Deploy to Vercel? (Y/N): "

if /i "%DEPLOY%"=="Y" (
    echo.
    echo Deploying to Vercel...
    call vercel --prod
    echo.
    echo ========================================
    echo ✅ Deployment Complete!
    echo ========================================
)

echo.
echo Done!
echo.
pause
