@echo off
REM Git Repository Setup Script for Global Markets

echo ========================================
echo Git Repository Setup for Global Markets
echo ========================================
echo.

REM Check if git is available
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git is not installed or not in PATH
    echo.
    echo Please install Git from: https://git-scm.com/download/win
    echo After installation, restart your terminal and run this script again.
    echo.
    pause
    exit /b 1
)

echo Git found! Version:
git --version
echo.

REM Initialize repository
echo Step 1: Initializing Git repository...
git init
if errorlevel 1 (
    echo ERROR: Failed to initialize repository
    pause
    exit /b 1
)
echo Repository initialized successfully!
echo.

REM Configure user (you'll need to update these)
echo Step 2: Configuring Git user...
set /p GIT_NAME="Enter your name: "
set /p GIT_EMAIL="Enter your email: "
git config user.name "%GIT_NAME%"
git config user.email "%GIT_EMAIL%"
echo Git user configured!
echo.

REM Add remote
echo Step 3: Adding GitHub remote...
git remote add origin https://github.com/Saumya170501/GlobalMarket.git
if errorlevel 1 (
    echo WARNING: Remote may already exist, trying to update...
    git remote set-url origin https://github.com/Saumya170501/GlobalMarket.git
)
echo Remote repository added!
echo.

REM Stage all files
echo Step 4: Staging all files...
git add .
echo Files staged!
echo.

REM Create initial commit
echo Step 5: Creating initial commit...
git commit -m "Initial commit: Global Markets website with email verification"
if errorlevel 1 (
    echo ERROR: Failed to create commit
    pause
    exit /b 1
)
echo Commit created!
echo.

REM Push to GitHub
echo Step 6: Pushing to GitHub...
echo You may be prompted for GitHub credentials...
git branch -M main
git push -u origin main
if errorlevel 1 (
    echo ERROR: Failed to push to GitHub
    echo You may need to authenticate with GitHub
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS! Repository setup complete!
echo ========================================
echo.
echo Your code has been pushed to:
echo https://github.com/Saumya170501/GlobalMarket
echo.
pause
