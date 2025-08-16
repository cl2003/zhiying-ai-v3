@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo 🚀 启动AI文字编辑功能
echo ==========================

REM 检查Python环境
echo 📋 检查Python环境...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python未安装，请先安装Python
    pause
    exit /b 1
)

python --version

REM 检查Node.js环境
echo 📋 检查Node.js环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js未安装，请先安装Node.js
    pause
    exit /b 1
)

node --version
npm --version

REM 检查依赖文件
echo 📋 检查依赖文件...
if not exist "requirements-text-edit.txt" (
    echo ❌ 找不到requirements-text-edit.txt文件
    pause
    exit /b 1
)

if not exist "package.json" (
    echo ❌ 找不到package.json文件
    pause
    exit /b 1
)

REM 安装Python依赖
echo 🐍 安装Python依赖...
if not exist "venv" (
    echo 创建Python虚拟环境...
    python -m venv venv
)

call venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements-text-edit.txt

REM 检查EasyOCR安装
echo 🤖 检查EasyOCR安装...
python -c "import easyocr; print('✅ EasyOCR安装成功')" 2>nul
if errorlevel 1 (
    echo ❌ EasyOCR安装失败
    pause
    exit /b 1
)

REM 安装Node.js依赖
echo 📦 安装Node.js依赖...
npm install

REM 设置环境变量
set PYTHON_SERVICE_URL=http://127.0.0.1:8000
echo 🔧 设置环境变量: PYTHON_SERVICE_URL=%PYTHON_SERVICE_URL%

REM 启动Python服务（后台运行）
echo 🐍 启动Python AI服务...
cd scripts
start /b python text_edit_service.py --host 0.0.0.0 --port 8000
cd ..

REM 等待Python服务启动
echo ⏳ 等待Python服务启动...
timeout /t 5 /nobreak >nul

REM 检查Python服务是否正常运行
curl -s http://127.0.0.1:8000/health >nul 2>&1
if errorlevel 1 (
    echo ❌ Python服务启动失败，请检查端口8000是否被占用
    pause
    exit /b 1
) else (
    echo ✅ Python服务启动成功
)

REM 启动Next.js应用
echo ⚛️  启动Next.js应用...
start /b npm run dev

REM 等待Next.js应用启动
echo ⏳ 等待Next.js应用启动...
timeout /t 10 /nobreak >nul

echo.
echo 🎉 启动完成！
echo ==========================
echo 📍 应用地址:
echo    - AI文字编辑页面: http://localhost:3000/ai-edit
echo    - Python API文档: http://localhost:8000/docs
echo    - 健康检查: http://localhost:8000/health
echo.
echo 📖 使用说明:
echo    1. 访问 http://localhost:3000/ai-edit
echo    2. 上传包含文字的图片
echo    3. 点击'检测文字'按钮
echo    4. 点击文字区域进行编辑
echo    5. 点击'应用编辑'生成结果
echo    6. 下载编辑后的图片
echo.
echo ⚠️  停止服务: 关闭此窗口或按 Ctrl+C
echo.

REM 自动打开浏览器
echo 🌐 正在打开浏览器...
timeout /t 3 /nobreak >nul
start http://localhost:3000/ai-edit

echo 🔄 服务正在运行中... (关闭此窗口停止服务)
pause >nul