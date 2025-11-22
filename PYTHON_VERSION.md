# Python Version Compatibility

## Recommended Python Version

**Python 3.12** is the recommended version for this project. It's stable and well-tested with all dependencies.

## Current Issue

If you're using **Python 3.14**, you may encounter compatibility issues because:
- Python 3.14 is very new (released recently)
- Some packages like Pillow may not have full support yet
- Virtual environment creation might have issues

## Solutions

### Option 1: Use Python 3.12 (Recommended)

1. **Download Python 3.12:**
   - Go to: https://www.python.org/downloads/release/python-3120/
   - Download "Windows installer (64-bit)"
   - Install it (check "Add Python to PATH")

2. **Remove existing virtual environment:**
   ```bash
   rmdir /s /q venv
   ```

3. **Run setup again:**
   ```bash
   setup.bat
   ```

### Option 2: Use Python 3.11

Python 3.11 is also well-supported:
- Download: https://www.python.org/downloads/release/python-3110/

### Option 3: Fix Python 3.14 Installation

If you want to keep Python 3.14:

1. **Install Visual C++ Build Tools:**
   - Download: https://visualstudio.microsoft.com/visual-cpp-build-tools/
   - Install "Desktop development with C++" workload

2. **Upgrade pip and build tools:**
   ```bash
   python -m pip install --upgrade pip setuptools wheel
   ```

3. **Try installing with pre-built wheels:**
   ```bash
   pip install --only-binary :all: -r requirements.txt
   ```

4. **If still fails, install packages individually:**
   ```bash
   pip install fastapi uvicorn
   pip install pillow --upgrade
   pip install opencv-python numpy
   pip install sqlalchemy python-dotenv aiofiles python-multipart
   ```

## Check Your Python Version

```bash
python --version
```

## Virtual Environment Issues

If you get errors creating virtual environment:

1. **Delete existing venv:**
   ```bash
   rmdir /s /q venv
   ```

2. **Try creating with different method:**
   ```bash
   python -m venv --without-pip venv
   venv\Scripts\activate
   python -m ensurepip --upgrade
   ```

3. **Run as Administrator:**
   - Right-click Command Prompt
   - Select "Run as administrator"
   - Run setup.bat again

## Why Python 3.12?

- Stable and well-tested
- All dependencies have pre-built wheels
- Better performance than 3.11
- Widely used in production
- Full support from all packages

## Python 3.14 Issues

Python 3.14 is very new and may have:
- Compatibility issues with older packages
- Missing pre-built wheels (requires compilation)
- Virtual environment creation bugs
- Unstable behavior

We recommend waiting for package maintainers to add full Python 3.14 support, or use Python 3.12 for now.

