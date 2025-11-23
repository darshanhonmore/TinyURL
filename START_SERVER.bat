@echo off
echo ========================================
echo Starting TinyLink Server
echo ========================================
echo.

echo Step 1: Killing any process on port 5000...
call npm run kill-port
echo.

echo Step 2: Waiting 2 seconds...
timeout /t 2 /nobreak >nul
echo.

echo Step 3: Starting server...
echo.
npm run dev



