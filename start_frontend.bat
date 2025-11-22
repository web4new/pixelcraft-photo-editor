@echo off
echo Starting PixelCraft Photo Editor Frontend...
echo.

cd frontend

echo Starting frontend server on http://localhost:8080
echo Press Ctrl+C to stop the server
echo.
python -m http.server 8080

