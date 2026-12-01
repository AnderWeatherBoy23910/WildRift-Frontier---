@echo off
cd /d "%~dp0"
title WILDRIFT FRONTIER 3.2.1
echo Starting WILDRIFT FRONTIER...
call npm start
if errorlevel 1 (
  echo.
  echo WILDRIFT did not start. Make sure Node.js 20 or newer is installed.
  pause
)
