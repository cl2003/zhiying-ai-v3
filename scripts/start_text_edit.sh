#!/bin/bash

# AI文字编辑功能启动脚本
# 自动启动Python服务和Next.js应用

set -e

echo "🚀 启动AI文字编辑功能"
echo "=========================="

# 检查Python环境
echo "📋 检查Python环境..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3未安装，请先安装Python3"
    exit 1
fi

python3 --version

# 检查Node.js环境
echo "📋 检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js未安装，请先安装Node.js"
    exit 1
fi

node --version
npm --version

# 检查依赖文件
echo "📋 检查依赖文件..."
if [ ! -f "requirements-text-edit.txt" ]; then
    echo "❌ 找不到requirements-text-edit.txt文件"
    exit 1
fi

if [ ! -f "package.json" ]; then
    echo "❌ 找不到package.json文件"
    exit 1
fi

# 安装Python依赖
echo "🐍 安装Python依赖..."
if [ ! -d "venv" ]; then
    echo "创建Python虚拟环境..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install --upgrade pip
pip install -r requirements-text-edit.txt

# 检查EasyOCR安装
echo "🤖 检查EasyOCR安装..."
python3 -c "import easyocr; print('✅ EasyOCR安装成功')" || {
    echo "❌ EasyOCR安装失败"
    exit 1
}

# 安装Node.js依赖
echo "📦 安装Node.js依赖..."
npm install

# 设置环境变量
export PYTHON_SERVICE_URL="http://127.0.0.1:8000"
echo "🔧 设置环境变量: PYTHON_SERVICE_URL=$PYTHON_SERVICE_URL"

# 启动Python服务（后台运行）
echo "🐍 启动Python AI服务..."
cd scripts
python3 text_edit_service.py --host 0.0.0.0 --port 8000 &
PYTHON_PID=$!
cd ..

# 等待Python服务启动
echo "⏳ 等待Python服务启动..."
sleep 5

# 检查Python服务是否正常运行
if curl -s http://127.0.0.1:8000/health > /dev/null; then
    echo "✅ Python服务启动成功"
else
    echo "❌ Python服务启动失败"
    kill $PYTHON_PID 2>/dev/null || true
    exit 1
fi

# 启动Next.js应用
echo "⚛️  启动Next.js应用..."
npm run dev &
NEXTJS_PID=$!

# 等待Next.js应用启动
echo "⏳ 等待Next.js应用启动..."
sleep 10

echo ""
echo "🎉 启动完成！"
echo "=========================="
echo "📍 应用地址:"
echo "   - AI文字编辑页面: http://localhost:3000/ai-edit"
echo "   - Python API文档: http://localhost:8000/docs"
echo "   - 健康检查: http://localhost:8000/health"
echo ""
echo "🔧 服务进程:"
echo "   - Python服务 PID: $PYTHON_PID"
echo "   - Next.js应用 PID: $NEXTJS_PID"
echo ""
echo "⚠️  停止服务:"
echo "   - 按 Ctrl+C 停止所有服务"
echo "   - 或运行: kill $PYTHON_PID $NEXTJS_PID"
echo ""
echo "📖 使用说明:"
echo "   1. 访问 http://localhost:3000/ai-edit"
echo "   2. 上传包含文字的图片"
echo "   3. 点击'检测文字'按钮"
echo "   4. 点击文字区域进行编辑"
echo "   5. 点击'应用编辑'生成结果"
echo "   6. 下载编辑后的图片"
echo ""

# 等待用户中断
trap 'echo ""; echo "🛑 正在停止服务..."; kill $PYTHON_PID $NEXTJS_PID 2>/dev/null || true; echo "✅ 服务已停止"; exit 0' INT

echo "🔄 服务正在运行中... (按 Ctrl+C 停止)"
wait