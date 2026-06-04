@echo off
title Start DevDiscuss Servers
echo [DevDiscuss] Launching servers...
powershell -ExecutionPolicy Bypass -File "%~dp0start-devdiscuss.ps1"
pause
