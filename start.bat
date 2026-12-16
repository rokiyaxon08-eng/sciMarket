@echo off
echo SciMarket lokal serveri ishga tushirilmoqda: http://localhost:8080
start "" "http://localhost:8080"
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
