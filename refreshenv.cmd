@echo off
REM Simple script to refresh environment variables
REM This is a fallback - may not work in all cases

REM Try to refresh PATH from registry
for /f "tokens=2*" %%A in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v PATH 2^>nul') do set "SYSTEM_PATH=%%B"
for /f "tokens=2*" %%A in ('reg query "HKCU\Environment" /v PATH 2^>nul') do set "USER_PATH=%%B"

set "PATH=%SYSTEM_PATH%;%USER_PATH%"

REM Try to find Python in common locations
if exist "C:\Program Files\Python312\python.exe" (
    set "PATH=%PATH%;C:\Program Files\Python312;C:\Program Files\Python312\Scripts"
)
if exist "C:\Program Files\Python311\python.exe" (
    set "PATH=%PATH%;C:\Program Files\Python311;C:\Program Files\Python311\Scripts"
)
if exist "C:\Program Files\Python310\python.exe" (
    set "PATH=%PATH%;C:\Program Files\Python310;C:\Program Files\Python310\Scripts"
)
if exist "C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\python.exe" (
    set "PATH=%PATH%;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python312\Scripts"
)

