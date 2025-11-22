# Quick Fix for Python 3.14 Issues

## Problem
You're using Python 3.14 which has compatibility issues with some packages like Pillow.

## Quick Solution

### Option 1: Use Fix Script (Try This First)

Run the fix script:
```bash
fix_python314.bat
```

This will:
- Remove corrupted virtual environment
- Try to install packages with updated versions
- Guide you if it still fails

### Option 2: Install Python 3.12 (Recommended)

1. **Download Python 3.12:**
   - Go to: https://www.python.org/downloads/release/python-3127/
   - Download "Windows installer (64-bit)"

2. **Install Python 3.12:**
   - Run the installer
   - **IMPORTANT:** Check "Add Python to PATH"
   - Choose "Install Now"

3. **Remove old virtual environment:**
   ```bash
   rmdir /s /q venv
   ```

4. **Run setup again:**
   ```bash
   setup.bat
   ```

### Option 3: Manual Installation

If automatic installation fails:

1. **Remove venv:**
   ```bash
   rmdir /s /q venv
   ```

2. **Create new venv:**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Upgrade tools:**
   ```bash
   python -m pip install --upgrade pip setuptools wheel
   ```

4. **Install packages one by one:**
   ```bash
   cd backend
   pip install fastapi uvicorn[standard]
   pip install pillow --upgrade
   pip install opencv-python numpy
   pip install sqlalchemy python-dotenv aiofiles python-multipart
   ```

## Why Python 3.12?

- ✅ Stable and well-tested
- ✅ All packages have pre-built wheels
- ✅ No compilation needed
- ✅ Better compatibility
- ✅ Recommended by most projects

## Check Your Python Version

```bash
python --version
```

If it shows Python 3.14.x, consider installing Python 3.12 alongside it.

## Multiple Python Versions

You can have both Python 3.12 and 3.14 installed. Use:
- `python` - Default Python
- `py -3.12` - Python 3.12 specifically
- `py -3.14` - Python 3.14 specifically

To use Python 3.12 for this project:
```bash
py -3.12 -m venv venv
venv\Scripts\activate
```

