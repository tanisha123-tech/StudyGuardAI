@echo off
echo ============================================================
echo Starting StudyGuard AI Backend (FastAPI on Port 8001)
echo ============================================================
cd /d "%~dp0backend"
py -3.14 -m uvicorn main:app --reload --host 127.0.0.1 --port 8001
