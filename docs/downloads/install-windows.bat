@echo off
title Call Control Installer
echo Downloading and running the Call Control installer...
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm 'https://raw.githubusercontent.com/Nocode-Nikhil-lohia/call-control/main/docs/downloads/install-windows.ps1' | iex"
if errorlevel 1 pause
