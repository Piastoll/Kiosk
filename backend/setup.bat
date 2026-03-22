@echo off
REM Setup script for backend (Windows)

REM Create virtual environment
python -m venv venv

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
pip install -r requirements.txt

REM Create .env if it doesn't exist
if not exist .env (
    copy .env.example .env
    echo Created .env file. Please update database configuration.
)

echo.
echo Setup complete! Run 'uvicorn app.main:app --reload' to start the server.
