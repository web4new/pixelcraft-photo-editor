@echo off
echo ========================================
echo Fixing Virtual Environment Issues
echo ========================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    py --version >nul 2>&1
    if errorlevel 1 (
        echo ERROR: Python not found!
        echo Please install Python first.
        pause
        exit /b 1
    ) else (
        set PYTHON_CMD=py
    )
) else (
    set PYTHON_CMD=python
)

echo Python found: %PYTHON_CMD%
%PYTHON_CMD% --version
echo.

REM Force remove venv if exists
if exist "venv" (
    echo Removing existing virtual environment...
    echo.
    echo WARNING: This will delete the venv folder.
    echo Close any programs using Python before continuing.
    echo.
    pause
    
    REM Try multiple methods to remove
    taskkill /F /IM python.exe >nul 2>&1
    timeout /t 1 /nobreak >nul
    
    rmdir /s /q venv 2>nul
    if exist "venv" (
        echo.
        echo Could not remove venv folder automatically.
        echo Please:
        echo 1. Close all Python processes
        echo 2. Manually delete the 'venv' folder
        echo 3. Run this script again
        pause
        exit /b 1
    )
    echo venv folder removed successfully.
    echo.
)

echo Creating new virtual environment...
%PYTHON_CMD% -m venv venv
if errorlevel 1 (
    echo.
    echo Failed to create virtual environment!
    echo.
    echo Try running Command Prompt as Administrator:
    echo 1. Right-click Command Prompt
    echo 2. Select "Run as administrator"
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo.
echo Virtual environment created successfully!
echo.
echo Installing packages...
echo.

call venv\Scripts\activate.bat
if errorlevel 1 (
    echo Failed to activate virtual environment.
    pause
    exit /b 1
)

cd backend
%PYTHON_CMD% -m pip install --upgrade pip
%PYTHON_CMD% -m pip install -r requirements.txt

if errorlevel 1 (
    echo.
    echo Some packages failed to install.
    echo Check the error messages above.
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo You can now run:
echo   start_backend.bat
echo   start_frontend.bat
echo.
pause

