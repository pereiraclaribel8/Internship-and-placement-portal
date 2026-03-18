@echo off
echo ========================================
echo Automated GitHub Push Script
echo ========================================
echo.
echo GitHub Username: pereiraclaribel8
echo.

REM Check if Git is installed
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed or not in PATH
    echo.
    echo Please:
    echo 1. Complete the Git installation (check for admin prompt)
    echo 2. Restart this Command Prompt window
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo Git is installed!
echo Git version:
git --version
echo.

REM Configure Git
echo Configuring Git...
git config --global user.name "pereiraclaribel8"
git config --global user.email "pereiraclaribel8@gmail.com"
echo.

REM Check if already initialized
if exist .git (
    echo Git repository already initialized.
    echo.
) else (
    echo Initializing Git repository...
    git init
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to initialize Git repository
        pause
        exit /b 1
    )
    echo.
)

REM Add all files
echo Adding files to Git...
git add .
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to add files
    pause
    exit /b 1
)
echo.

REM Check if there's anything to commit
git diff --cached --quiet
if %ERRORLEVEL% EQU 0 (
    echo No changes to commit.
) else (
    echo Creating commit...
    git commit -m "Initial commit: Student Management System with Admin, Faculty, and Student portals"
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to create commit
        pause
        exit /b 1
    )
)
echo.

REM Prompt for repository name
echo ========================================
echo.
set /p REPO_NAME="Enter your GitHub repository name (e.g., student-management-system): "
echo.

REM Check if remote already exists
git remote get-url origin >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Remote 'origin' already exists. Removing it...
    git remote remove origin
)

REM Add remote
echo Adding remote repository...
set REPO_URL=https://github.com/pereiraclaribel8/%REPO_NAME%.git
git remote add origin %REPO_URL%
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to add remote
    pause
    exit /b 1
)
echo.

REM Set branch to main
echo Setting branch to main...
git branch -M main
echo.

REM Push to GitHub
echo ========================================
echo Pushing to GitHub...
echo Repository: %REPO_URL%
echo.
echo You may be prompted to authenticate with GitHub.
echo.
git push -u origin main
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ========================================
    echo PUSH FAILED
    echo ========================================
    echo.
    echo This usually means:
    echo 1. The repository doesn't exist on GitHub yet
    echo 2. You need to authenticate
    echo.
    echo Please:
    echo 1. Go to https://github.com/new
    echo 2. Create a repository named: %REPO_NAME%
    echo 3. Do NOT initialize with README
    echo 4. Run this script again
    echo.
    echo OR authenticate using:
    echo   - GitHub Desktop
    echo   - Personal Access Token
    echo   - SSH Key
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS!
echo ========================================
echo.
echo Your project has been pushed to:
echo https://github.com/pereiraclaribel8/%REPO_NAME%
echo.
echo You can view it in your browser now!
echo.
pause
