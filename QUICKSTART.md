# Quick Start Guide

## Quick Setup (Windows)

1. **Run Setup Script**:
   ```bash
   setup.bat
   ```
   This will:
   - Create a virtual environment
   - Install all Python dependencies
   - Set up the project structure

2. **Start Backend Server**:
   ```bash
   start_backend.bat
   ```
   Backend will run on `http://localhost:8000`

3. **Start Frontend Server** (in a new terminal):
   ```bash
   start_frontend.bat
   ```
   Frontend will run on `http://localhost:8080`

4. **Open Browser**:
   Navigate to `http://localhost:8080`

## Quick Setup (macOS/Linux)

1. **Make scripts executable**:
   ```bash
   chmod +x setup.sh start_backend.sh start_frontend.sh
   ```

2. **Run Setup Script**:
   ```bash
   ./setup.sh
   ```

3. **Start Backend Server**:
   ```bash
   ./start_backend.sh
   ```

4. **Start Frontend Server** (in a new terminal):
   ```bash
   ./start_frontend.sh
   ```

5. **Open Browser**:
   Navigate to `http://localhost:8080`

## Manual Setup

If the scripts don't work, follow these steps:

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Troubleshooting

### Port Already in Use
- Backend: Change port in `start_backend.bat` or use `--port 8001`
- Frontend: Change port in `start_frontend.bat` or use `python -m http.server 8081`

### Python Not Found
- Make sure Python 3.8+ is installed
- On Windows, you may need to use `python3` instead of `python`

### Dependencies Installation Failed
- Make sure you have pip installed: `python -m pip --version`
- Try upgrading pip: `python -m pip install --upgrade pip`
- On Linux, you may need: `sudo apt-get install python3-venv python3-pip`

### CORS Errors
- Make sure backend is running on port 8000
- Check `frontend/js/api/api-client.js` has correct API URL
- For production, update CORS in `backend/app/main.py`

## Next Steps

1. Upload an image
2. Try the editing tools
3. Export your edited image
4. Check the README.md for deployment instructions

