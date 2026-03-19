@echo off
echo ========================================
echo FINAL STEP: Push to GitHub
echo ========================================
echo.
echo Repository: https://github.com/pereiraclaribel8/student-management-system
echo.
echo IMPORTANT: Before running this, make sure you have:
echo 1. Created the repository on GitHub at: https://github.com/new
echo    - Repository name: student-management-system
echo    - Do NOT initialize with README
echo.
echo 2. You are signed in to GitHub in your browser
echo.
pause
echo.
echo Pushing to GitHub...
echo.
"C:\Program Files\Git\bin\git.exe" push -u origin main
echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================
    echo SUCCESS! 
    echo ========================================
    echo.
    echo Your project is now on GitHub!
    echo View it at: https://github.com/pereiraclaribel8/student-management-system
    echo.
) else (
    echo ========================================
    echo AUTHENTICATION REQUIRED
    echo ========================================
    echo.
    echo Please create the repository first:
    echo 1. Go to: https://github.com/new
    echo 2. Repository name: student-management-system
    echo 3. Click "Create repository"
    echo 4. Run this script again
    echo.
    echo OR use GitHub Desktop for easier authentication:
    echo 1. Download: https://desktop.github.com/
    echo 2. Sign in
    echo 3. File -^> Add Local Repository -^> c:\portal
    echo 4. Click "Publish repository"
    echo.
)
pause
