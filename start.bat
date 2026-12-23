@echo off
cd /d "%~dp0"
if not exist server\serviceAccountKey.json (echo Put serviceAccountKey.json inside the server folder first. & pause & exit /b)
call npm install || (echo Install failed & pause & exit /b)
cd server
call npm install || (echo Install failed & pause & exit /b)
call npm run seed || (echo Database setup failed & pause & exit /b)
start "Thread API" cmd /k npm run dev
cd ..
call npm run dev -- --open
pause
