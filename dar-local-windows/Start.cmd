@echo off
setlocal
title DAR - Local Assistant
pushd "%~dp0" || exit /b 1
if not exist "dar.py" goto extract
if not exist "Dar.html" goto extract
if exist "%LOCALAPPDATA%\Programs\Magnitude\Magnitude.exe" goto installed
where magnitude >nul 2>nul && goto installed
echo Magnitude is needed for model chat. The text preview works without it.
choice /C YN /M "Open the official Magnitude download page now"
if not errorlevel 2 start "" "https://magnitude.dev/download"
:installed
call :detect
if defined runner goto launch
echo DAR needs Python 3.10 or newer. No extra packages are needed.
echo For a preview without Python, open Dar.html.
choice /C YN /M "Install Python 3.12 for this user via Microsoft WinGet"
if errorlevel 2 goto preview
where winget.exe >nul 2>nul || goto manual
winget install --id Python.Python.3.12 --exact --scope user --source winget
call :detect
if not defined runner goto manual
:launch
%runner% -I -B dar.py
if errorlevel 1 pause
popd
exit /b
:detect
set "runner="
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set runner="%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
if defined runner exit /b
py -3 -I -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul && set "runner=py -3"
if defined runner exit /b
python -I -c "import sys;sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul && set "runner=python"
exit /b
:manual
echo Install Python 3.10+ from python.org and reopen Start.cmd.
start "" "https://www.python.org/downloads/windows/"
pause
exit /b
:preview
start "" "Dar.html"
exit /b
:extract
echo Extract the entire ZIP to a folder before running Start.cmd.
pause
