@echo off
cd /d "%~dp0"

set "PYTHON_EXE="

for /d %%D in ("%LOCALAPPDATA%\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_*") do (
    if exist "%%~fD\python.exe" set "PYTHON_EXE=%%~fD\python.exe"
)

if "%PYTHON_EXE%"=="" (
    if exist "%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe" set "PYTHON_EXE=%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe"
)

if "%PYTHON_EXE%"=="" (
    where python >nul 2>nul
    if not errorlevel 1 set "PYTHON_EXE=python"
)

if "%PYTHON_EXE%"=="" (
    echo [ERROR] Python 3.13 not found!
    pause
    exit /b 1
)

echo Using Python: "%PYTHON_EXE%"
start "" "http://localhost:8864/index.htm"
"%PYTHON_EXE%" -m http.server 8864 --bind 127.0.0.1

echo Server stopped.
pause
