# PowerShell script to automatically download and install Python
# This script will be called by setup.bat if Python is not found

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Auto-Installing Python..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Requesting administrator privileges..." -ForegroundColor Yellow
    # Re-run script as administrator
    $scriptPath = $MyInvocation.MyCommand.Path
    Start-Process powershell.exe -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$scriptPath`""
    exit
}

# Python version to install (stable 3.12 - recommended for compatibility)
$pythonVersion = "3.12.7"
$pythonMinor = "3.12"
$pythonUrl = "https://www.python.org/ftp/python/$pythonVersion/python-$pythonVersion-amd64.exe"
$installerPath = "$env:TEMP\python-installer.exe"

Write-Host "Downloading Python $pythonVersion..." -ForegroundColor Green
Write-Host "This may take a few minutes depending on your internet speed." -ForegroundColor Yellow
Write-Host ""

try {
    # Download Python installer
    $ProgressPreference = 'SilentlyContinue'
    Invoke-WebRequest -Uri $pythonUrl -OutFile $installerPath -UseBasicParsing
    
    if (-not (Test-Path $installerPath)) {
        throw "Failed to download Python installer"
    }
    
    Write-Host "Download complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Installing Python..." -ForegroundColor Green
    Write-Host "This will take a few minutes. Please wait..." -ForegroundColor Yellow
    Write-Host ""
    
    # Install Python with silent mode and add to PATH
    $installArgs = @(
        "/quiet",
        "InstallAllUsers=1",
        "PrependPath=1",
        "Include_test=0",
        "Include_doc=0",
        "Include_pip=1",
        "Include_tcltk=0",
        "Include_launcher=1"
    )
    
    $process = Start-Process -FilePath $installerPath -ArgumentList $installArgs -Wait -PassThru
    
    if ($process.ExitCode -eq 0) {
        Write-Host ""
        Write-Host "Python installed successfully!" -ForegroundColor Green
        Write-Host ""
        
        # Refresh environment variables
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        # Verify installation
        Start-Sleep -Seconds 2
        $pythonPath = Get-Command python -ErrorAction SilentlyContinue
        $pyPath = Get-Command py -ErrorAction SilentlyContinue
        
        if ($pythonPath -or $pyPath) {
            Write-Host "Python is now available!" -ForegroundColor Green
            if ($pythonPath) {
                & python --version
            } else {
                & py --version
            }
            Write-Host ""
            Write-Host "You can now run setup.bat again." -ForegroundColor Cyan
        } else {
            Write-Host "Python installed but may need a restart to be available." -ForegroundColor Yellow
            Write-Host "Please restart your computer or open a new Command Prompt window." -ForegroundColor Yellow
        }
        
        # Clean up installer
        Remove-Item $installerPath -ErrorAction SilentlyContinue
        
    } else {
        Write-Host ""
        Write-Host "Installation failed with exit code: $($process.ExitCode)" -ForegroundColor Red
        Write-Host "Please try installing Python manually from https://www.python.org/downloads/" -ForegroundColor Yellow
        exit 1
    }
    
} catch {
    Write-Host ""
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Failed to automatically install Python." -ForegroundColor Red
    Write-Host "Please install Python manually:" -ForegroundColor Yellow
    Write-Host "1. Go to https://www.python.org/downloads/" -ForegroundColor Yellow
    Write-Host "2. Download Python 3.8 or newer" -ForegroundColor Yellow
    Write-Host "3. During installation, CHECK 'Add Python to PATH'" -ForegroundColor Yellow
    Write-Host "4. Run setup.bat again" -ForegroundColor Yellow
    exit 1
}

