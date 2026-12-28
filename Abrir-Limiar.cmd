@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js nao encontrado. & pause & exit /b 1)
node preview.cjs
if errorlevel 1 pause