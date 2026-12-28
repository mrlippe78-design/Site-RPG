@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js nao encontrado no PATH.
  pause
  exit /b 1
)
node tools\preview-vigilia.cjs
if errorlevel 1 pause