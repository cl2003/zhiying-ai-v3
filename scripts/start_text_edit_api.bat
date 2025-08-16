@echo off
echo Starting AI Text Edit API Server...
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM 安装必要的依赖
echo Installing dependencies...
pip install fastapi uvicorn requests opencv-python pillow numpy

REM 启动API服务
echo.
echo Starting FastAPI server on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.

cd /d "%~dp0"
python text_edit_api.py

pause
