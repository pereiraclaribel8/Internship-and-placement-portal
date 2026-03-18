@echo off
echo ========================================
echo GitHub Repository Setup Script
echo ========================================
echo.

REM Check if Git is installed
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed or not in PATH
    echo.
    echo Please install Git from: https://git-scm.com/downloads
    echo After installation, restart this script.
    echo.
    pause
    exit /b 1
)

echo Git is installed. Proceeding with setup...
echo.

REM Check if already initialized
if exist .git (
    echo Git repository already initialized.
    echo.
) else (
    echo Initializing Git repository...
    git init
    echo.
)

REM Add all files
echo Adding files to Git...
git add .
echo.

REM Create commit
echo Creating initial commit...
git commit -m "Initial commit: Student Management System"
echo.

echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Go to https://github.com/new
echo 2. Create a new repository (e.g., "student-management-system")
echo 3. Do NOT initialize with README
echo 4. Copy the repository URL
echo.
echo Then run these commands (replace YOUR_REPO_URL):
echo.
echo   git remote add origin YOUR_REPO_URL
echo   git branch -M main
echo   git push -u origin main
echo.
echo ========================================
pause
