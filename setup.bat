@echo off
echo Setting up PixelCraft Photo Editor...
echo.

REM Check if Python is installed
echo Checking for Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    py --version >nul 2>&1
    if errorlevel 1 (
        echo.
        echo ========================================
        echo Python is not installed!
        echo ========================================
        echo.
        echo Attempting to automatically install Python...
        echo This will download and install Python 3.12
        echo.
        echo Do you want to continue? (Y/N)
        set /p INSTALL_PYTHON="> "
        
        if /i "%INSTALL_PYTHON%"=="Y" (
            echo.
            echo Starting automatic Python installation...
            echo.
            
            REM Check if PowerShell is available
            powershell -Command "Get-Host" >nul 2>&1
            if errorlevel 1 (
                echo PowerShell is not available. Cannot auto-install Python.
                echo.
                echo Please install Python manually:
                echo 1. Go to https://www.python.org/downloads/
                echo 2. Download Python 3.8 or newer
                echo 3. During installation, CHECK "Add Python to PATH"
                echo 4. Run this script again
                pause
                exit /b 1
            )
            
            REM Run PowerShell script to install Python
            powershell -ExecutionPolicy Bypass -File "%~dp0install_python.ps1"
            
            if errorlevel 1 (
                echo.
                echo Automatic installation failed.
                echo Please install Python manually from https://www.python.org/downloads/
                pause
                exit /b 1
            )
            
            echo.
            echo Refreshing environment...
            REM Refresh PATH in current session
            call refreshenv.cmd 2>nul
            if errorlevel 1 (
                echo.
                echo Please close this window and open a new Command Prompt, then run setup.bat again.
                echo Or restart your computer.
                pause
                exit /b 0
            )
            
            REM Check again after installation
            python --version >nul 2>&1
            if errorlevel 1 (
                py --version >nul 2>&1
                if errorlevel 1 (
                    echo.
                    echo Python was installed but not yet available in this session.
                    echo Please close this window and open a new Command Prompt, then run setup.bat again.
                    pause
                    exit /b 0
                ) else (
                    set PYTHON_CMD=py
                )
            ) else (
                set PYTHON_CMD=python
            )
        ) else (
            echo.
            echo Installation cancelled.
            echo Please install Python manually from https://www.python.org/downloads/
            pause
            exit /b 1
        )
    ) else (
        set PYTHON_CMD=py
    )
) else (
    set PYTHON_CMD=python
)

echo Python found! Using: %PYTHON_CMD%
%PYTHON_CMD% --version
echo.

echo Creating virtual environment...
REM Try to remove existing venv if it exists and is corrupted
if exist "venv" (
    echo Removing existing virtual environment...
    REM Try graceful removal first
    rmdir /s /q venv 2>nul
    if exist "venv" (
        echo.
        echo Warning: Could not remove venv folder completely.
        echo It might be in use. Trying to continue anyway...
        timeout /t 2 /nobreak >nul
    )
)

echo Creating new virtual environment...
%PYTHON_CMD% -m venv venv --clear
if errorlevel 1 (
    echo.
    echo First attempt failed. Trying without --clear flag...
    %PYTHON_CMD% -m venv venv
    if errorlevel 1 (
        echo.
        echo Failed to create virtual environment.
        echo.
        echo This might be due to:
        echo 1. File permission issues
        echo 2. Antivirus blocking the operation
        echo 3. Python installation issue
        echo.
        echo Solutions:
        echo 1. Run Command Prompt as Administrator (Right-click > Run as administrator)
        echo 2. Disable antivirus temporarily
        echo 3. Manually delete the venv folder and try again
        echo.
        echo Trying alternative method (without pip)...
        %PYTHON_CMD% -m venv --without-pip venv
        if errorlevel 1 (
            echo.
            echo All methods failed. Please:
            echo 1. Close all programs using Python
            echo 2. Run Command Prompt as Administrator
            echo 3. Delete venv folder manually: rmdir /s /q venv
            echo 4. Run setup.bat again
            pause
            exit /b 1
        ) else (
            echo Virtual environment created without pip.
            echo Installing pip separately...
            call venv\Scripts\activate.bat
            %PYTHON_CMD% -m ensurepip --upgrade
            if errorlevel 1 (
                echo Failed to install pip. Please install manually.
                pause
                exit /b 1
            )
            goto :venv_created
        )
    )
)

:venv_created
echo Virtual environment created successfully!

echo.
echo Activating virtual environment...
if not exist "venv\Scripts\activate.bat" (
    echo Error: Virtual environment activation script not found!
    echo The venv might be corrupted. Please delete it and try again.
    pause
    exit /b 1
)
call venv\Scripts\activate.bat

echo.
echo Installing backend dependencies...
cd backend

REM Install/upgrade pip first
echo Upgrading pip...
%PYTHON_CMD% -m pip install --upgrade pip --quiet
if errorlevel 1 (
    echo Installing pip...
    %PYTHON_CMD% -m ensurepip --upgrade
)

echo.
echo Installing packages (this may take a few minutes)...
echo.

REM Try installing with upgraded pip and allow newer versions
%PYTHON_CMD% -m pip install --upgrade pip setuptools wheel
%PYTHON_CMD% -m pip install -r requirements.txt --upgrade
if errorlevel 1 (
    echo.
    echo ========================================
    echo Installation failed!
    echo ========================================
    echo.
    echo This might be due to Python 3.14 compatibility issues.
    echo.
    echo Solutions:
    echo 1. Use Python 3.12 instead (recommended):
    echo    - Download from https://www.python.org/downloads/release/python-3120/
    echo    - Install Python 3.12
    echo    - Delete the venv folder
    echo    - Run setup.bat again
    echo.
    echo 2. Try installing packages one by one:
    echo    cd backend
    echo    pip install fastapi uvicorn
    echo    pip install pillow
    echo    pip install opencv-python
    echo    pip install -r requirements.txt
    echo.
    echo 3. Check if you have Visual C++ Build Tools installed
    echo    (Required for some packages like Pillow)
    echo.
    pause
    exit /b 1
)

cd ..
echo.
echo Setup complete!
echo.
echo To start the backend server, run: start_backend.bat
echo To start the frontend server, run: start_frontend.bat
echo.
pause

