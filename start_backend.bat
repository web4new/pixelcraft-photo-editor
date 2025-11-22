@echo off
echo Starting PixelCraft Photo Editor Backend...
echo.

if not exist "venv" (
    echo Virtual environment not found. Please run setup.bat first.
    pause
    exit /b 1
)

call venv\Scripts\activate.bat
cd backend

if not exist ".env" (
    echo Creating .env file from example...
    copy .env.example .env
)

echo Starting FastAPI server on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

