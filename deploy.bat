@echo off
REM Deploy Script for PixelCraft Photo Editor (Windows)
REM This script helps you deploy both frontend and backend

echo.
echo ========================================
echo   PixelCraft Photo Editor - Deployment
echo ========================================
echo.

REM Check if git is initialized
if not exist ".git" (
    echo Initializing Git repository...
    git init
    echo Git initialized
    echo.
)

REM Check if remote exists
git remote | findstr /C:"origin" >nul
if errorlevel 1 (
    echo No remote repository found!
    echo.
    set /p REPO_URL="Enter your GitHub repository URL (or press Enter to skip): "
    if not "!REPO_URL!"=="" (
        git remote add origin "!REPO_URL!"
        echo Remote added: !REPO_URL!
    )
    echo.
)

REM Show current status
echo Current Git Status:
git status --short
echo.

REM Ask if user wants to commit
set /p COMMIT_CHOICE="Do you want to commit and push changes? (y/n): "
if /i "%COMMIT_CHOICE%"=="y" (
    set /p COMMIT_MSG="Enter commit message (or press Enter for default): "
    if "!COMMIT_MSG!"=="" set COMMIT_MSG=Update for deployment
    
    git add .
    git commit -m "!COMMIT_MSG!"
    echo Changes committed
    
    REM Check current branch
    for /f "tokens=*" %%b in ('git branch --show-current 2^>nul') do set CURRENT_BRANCH=%%b
    if "!CURRENT_BRANCH!"=="" (
        git branch -M main
        set CURRENT_BRANCH=main
    )
    
    REM Push to remote
    git remote | findstr /C:"origin" >nul
    if not errorlevel 1 (
        set /p PUSH_CHOICE="Push to GitHub? (y/n): "
        if /i "!PUSH_CHOICE!"=="y" (
            git push -u origin !CURRENT_BRANCH!
            echo Pushed to GitHub
        )
    )
    echo.
)

echo.
echo ========================================
echo   Next Steps:
echo ========================================
echo.
echo 1. BACKEND DEPLOYMENT (Railway/Render/Heroku):
echo    - Go to your deployment platform
echo    - Connect GitHub repository
echo    - Set Root Directory: backend
echo    - Add Environment Variable: FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
echo    - Copy backend URL
echo.
echo 2. UPDATE FRONTEND API URL:
echo    - Open: frontend/js/api/api-client.js
echo    - Find: return '';
echo    - Replace with: return 'YOUR_BACKEND_URL';
echo    - Commit and push
echo.
echo 3. FRONTEND DEPLOYMENT (GitHub Pages):
echo    - Go to GitHub repository -^> Settings -^> Pages
echo    - Source: Branch main, Folder: /frontend
echo    - Save and wait 2-3 minutes
echo.
echo 4. UPDATE BACKEND CORS:
echo    - Update FRONTEND_URL in backend environment variables
echo    - Redeploy backend
echo.
echo For detailed instructions, see DEPLOY.md
echo.
echo Done! Good luck with deployment!
echo.
pause

