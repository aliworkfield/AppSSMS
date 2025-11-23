@echo off
title FastAPI React App

echo ==========================================
echo FastAPI React Windows Authentication App
echo ==========================================

echo.
echo Setting up the application...

REM Check if backend virtual environment exists
if not exist "backend\venv" (
    echo.
    echo Creating Python virtual environment...
    cd backend
    python -m venv venv
    cd ..
)

REM Activate virtual environment and install Python dependencies
echo.
echo Installing Python dependencies...
cd backend
call venv\Scripts\activate && pip install -r requirements.txt
cd ..

REM Install Node.js dependencies
echo.
echo Installing Node.js dependencies...
cd frontend
call npm install
cd ..

REM Initialize database with test data (if database doesn't exist)
echo.
echo Initializing database with test data...
cd backend
if not exist "app.db" (
    call venv\Scripts\activate && python -c "from database import create_user, create_coupon, assign_coupon_to_user; create_user('testuser', 'test@example.com', 'Test User', 'password123'); create_user('couponmanager', 'manager@company.com', 'Coupon Manager', 'password123', True); create_coupon('WELCOME10', 'Welcome Discount', 10.0, '2025-12-31'); assign_coupon_to_user(1, 1)"
    echo Database initialized with test data
) else (
    echo Database already exists, skipping initialization
)
cd ..

REM Start both servers
echo.
echo Starting servers...
echo Frontend will be available at http://localhost:3000 (or next available port)
echo Backend API will be available at http://localhost:8000
echo.

REM Start backend server in background
start "Backend Server" /min cmd /c "cd backend && venv\Scripts\activate && python main.py"

REM Start frontend server
cd frontend
call npm run dev

echo.
echo Servers stopped.
pause