@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo === Visit Planner - setup ===

set "PROPY=%LOCALAPPDATA%\Programs\ArcGIS\Pro\bin\Python\envs\arcgispro-py3\python.exe"
if not exist "%PROPY%" set "PROPY=%ProgramFiles%\ArcGIS\Pro\bin\Python\envs\arcgispro-py3\python.exe"
if not exist "%PROPY%" (
  echo [X] ArcGIS Pro Python not found. Install ArcGIS Pro first.
  pause & exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js not found - dashboard publishing will not work. Get it from https://nodejs.org
) else (
  echo [1/2] Installing Cloudflare publisher ^(wrangler^)...
  pushd web
  call npm install --no-audit --no-fund
  popd
)

echo [2/2] Creating the ArcGIS Pro project...
"%PROPY%" make_project.py
if errorlevel 1 ( pause & exit /b 1 )

echo.
echo Done. Open "Visit Planner.aprx" - the tool is under Catalog ^> Toolboxes ^> VisitPlanner.pyt
echo For publishing, run Login_Cloudflare.bat once.
pause
