@echo off
title CyberShield Threat Detection Platform
echo ========================================================
echo Starting CyberShield Security Platform...
echo Team: Idea Bytes ^| Hackathon 5.0
echo ========================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Python detected. Starting CyberShield Server on http://localhost:5000 ...
    start "" http://localhost:5000
    python server.py
) else (
    echo Python not found in PATH. Opening index.html directly in your default browser...
    start "" index.html
)
pause
