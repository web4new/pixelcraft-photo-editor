@echo off
echo ========================================
echo Fixing Python 3.14 Compatibility Issues
echo ========================================
echo.

echo This script will:
echo 1. Remove the corrupted virtual environment
echo 2. Try to install packages with updated versions
echo 3. Provide alternative solutions
echo.

pause

REM Remove corrupted venv
if exist "venv" (
    echo Removing corrupted virtual environment...
    rmdir /s /q venv
    echo Done!
    echo.
)

echo Creating new virtual environment...
python -m venv venv
if errorlevel 1 (
    echo.
    echo Failed to create venv. Trying alternative method...
    python -m venv --without-pip venv
    if errorlevel 1 (
        echo.
        echo Still failed. Please use Python 3.12 instead.
        echo See PYTHON_VERSION.md for instructions.
        pause
        exit /b 1
    )
)

echo.
echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Upgrading pip, setuptools, and wheel...
python -m pip install --upgrade pip setuptools wheel

echo.
echo Installing packages with flexible versions...
cd backend

echo Installing core packages first...
python -m pip install fastapi uvicorn[standard] python-multipart --upgrade

echo.
echo Installing image processing packages...
python -m pip install pillow --upgrade --no-cache-dir
if errorlevel 1 (
    echo.
    echo Pillow installation failed. This is a known issue with Python 3.14.
    echo.
    echo Solution: Install Python 3.12 from:
    echo https://www.python.org/downloads/release/python-3120/
    echo.
    echo Then delete venv folder and run setup.bat again.
    pause
    exit /b 1
)

python -m pip install opencv-python numpy --upgrade
python -m pip install sqlalchemy python-dotenv aiofiles --upgrade

echo.
echo Verifying installation...
python -c "import fastapi, uvicorn, PIL, cv2, numpy, sqlalchemy; print('All packages installed successfully!')"
if errorlevel 1 (
    echo.
    echo Some packages failed to install.
    echo Please check the error messages above.
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo Installation completed successfully!
echo ========================================
echo.
echo You can now run:
echo   start_backend.bat
echo   start_frontend.bat
echo.
pause

