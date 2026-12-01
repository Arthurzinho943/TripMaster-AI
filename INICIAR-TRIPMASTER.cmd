@echo off
cd /d "%~dp0"
node "%~dp0scripts\preparar-ambiente.mjs" --iniciar-n8n
pause
