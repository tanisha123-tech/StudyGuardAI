@echo off
echo ============================================================
echo Launching StudyGuard AI Full-Stack System
echo ============================================================
start "StudyGuard AI - Backend (Port 8000)" cmd /k "%~dp0run_backend.bat"
timeout /t 3 /nobreak >nul
start "StudyGuard AI - Frontend (Port 5173)" cmd /k "%~dp0run_frontend.bat"
echo System launching... Navigate to http://localhost:5173 in your browser!
