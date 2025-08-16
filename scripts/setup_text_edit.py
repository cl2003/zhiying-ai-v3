#!/usr/bin/env python3
"""
AI文字编辑功能安装脚本
自动安装EasyOCR、OpenCV等依赖
"""

import subprocess
import sys
import os
import platform

def run_command(command, description):
    """运行命令并处理错误"""
    print(f"\n{'='*50}")
    print(f"正在执行: {description}")
    print(f"命令: {command}")
    print(f"{'='*50}")
    
    try:
        result = subprocess.run(command, shell=True, check=True, 
                              capture_output=True, text=True)
        print("✅ 执行成功")
        if result.stdout:
            print(f"输出: {result.stdout}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ 执行失败: {e}")
        if e.stdout:
            print(f"标准输出: {e.stdout}")
        if e.stderr:
            print(f"错误输出: {e.stderr}")
        return False

def check_python_version():
    """检查Python版本"""
    version = sys.version_info
    print(f"Python版本: {version.major}.{version.minor}.{version.micro}")
    
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print("❌ 需要Python 3.8或更高版本")
        return False
    
    print("✅ Python版本符合要求")
    return True

def install_system_dependencies():
    """安装系统依赖"""
    system = platform.system().lower()
    
    if system == "darwin":  # macOS
        print("检测到macOS系统")
        # 检查是否安装了Homebrew
        if run_command("which brew", "检查Homebrew"):
            run_command("brew install opencv", "安装OpenCV")
        else:
            print("⚠️  建议安装Homebrew以获得更好的依赖管理")
            
    elif system == "linux":
        print("检测到Linux系统")
        # 尝试使用apt-get (Ubuntu/Debian)
        if run_command("which apt-get", "检查apt-get"):
            run_command("sudo apt-get update", "更新包列表")
            run_command("sudo apt-get install -y python3-opencv libgl1-mesa-glx", 
                       "安装OpenCV和OpenGL依赖")
        # 尝试使用yum (CentOS/RHEL)
        elif run_command("which yum", "检查yum"):
            run_command("sudo yum install -y opencv-python mesa-libGL", 
                       "安装OpenCV和OpenGL依赖")
        else:
            print("⚠️  请手动安装OpenCV和相关依赖")
            
    elif system == "windows":
        print("检测到Windows系统")
        print("Windows系统通常通过pip安装所有依赖")
    
    else:
        print(f"⚠️  未识别的系统: {system}")

def install_python_dependencies():
    """安装Python依赖"""
    requirements_file = "requirements-text-edit.txt"
    
    if not os.path.exists(requirements_file):
        print(f"❌ 找不到依赖文件: {requirements_file}")
        return False
    
    # 升级pip
    run_command(f"{sys.executable} -m pip install --upgrade pip", "升级pip")
    
    # 安装依赖
    success = run_command(
        f"{sys.executable} -m pip install -r {requirements_file}", 
        "安装Python依赖"
    )
    
    return success

def download_easyocr_models():
    """下载EasyOCR模型"""
    print("\n正在下载EasyOCR模型...")
    print("这可能需要几分钟时间，请耐心等待...")
    
    # 创建测试脚本来触发模型下载
    test_script = """
import easyocr
import tempfile
import numpy as np
from PIL import Image

print("正在初始化EasyOCR...")
reader = easyocr.Reader(['ch_sim', 'en'], gpu=False)

# 创建一个测试图像
test_image = Image.new('RGB', (200, 100), color='white')
with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as tmp:
    test_image.save(tmp.name)
    
    # 运行一次检测以确保模型正常工作
    results = reader.readtext(tmp.name)
    print(f"✅ EasyOCR初始化成功，检测到 {len(results)} 个文字区域")

import os
os.unlink(tmp.name)
print("✅ 模型下载完成")
"""
    
    with open("test_easyocr.py", "w", encoding="utf-8") as f:
        f.write(test_script)
    
    success = run_command(f"{sys.executable} test_easyocr.py", "测试EasyOCR")
    
    # 清理测试文件
    if os.path.exists("test_easyocr.py"):
        os.remove("test_easyocr.py")
    
    return success

def create_example_usage():
    """创建使用示例"""
    example_code = '''#!/usr/bin/env python3
"""
AI文字编辑使用示例
"""

from text_edit_processor import TextEditProcessor
import json

def example_detect_text():
    """文字检测示例"""
    processor = TextEditProcessor(['ch_sim', 'en'])
    
    # 检测图片中的文字
    results = processor.detect_text('input.jpg')
    
    # 保存检测结果
    with open('detected_text.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"检测到 {len(results)} 个文字区域")
    for i, region in enumerate(results):
        print(f"区域 {i+1}: '{region['text']}' (置信度: {region['confidence']:.2f})")

def example_edit_text():
    """文字编辑示例"""
    processor = TextEditProcessor(['ch_sim', 'en'])
    
    # 编辑数据
    edit_data = [
        {
            'id': '1',
            'originalText': '原始文字',
            'newText': '新的文字',
            'bbox': [100, 50, 200, 80],
            'bbox_points': [[100, 50], [200, 50], [200, 80], [100, 80]]
        }
    ]
    
    # 处理参数
    params = {
        'fontMatchAccuracy': 90,
        'textRemovalPrecision': 95,
        'backgroundBlending': 85,
        'autoFontDetection': True,
        'preserveTextStyle': True,
        'smartInpainting': True
    }
    
    # 执行文字编辑
    result = processor.process_text_edit(
        'input.jpg', 
        edit_data, 
        'output.jpg', 
        params
    )
    
    print(f"处理结果: {result}")

if __name__ == '__main__':
    print("AI文字编辑使用示例")
    print("1. 文字检测")
    example_detect_text()
    
    print("\\n2. 文字编辑")
    example_edit_text()
'''
    
    with open("example_text_edit.py", "w", encoding="utf-8") as f:
        f.write(example_code)
    
    print("✅ 创建使用示例: example_text_edit.py")

def main():
    """主函数"""
    print("🚀 AI文字编辑功能安装程序")
    print("基于EasyOCR + OpenCV + PIL技术栈")
    print("支持80+语言的智能文字检测和编辑")
    
    # 检查Python版本
    if not check_python_version():
        sys.exit(1)
    
    # 安装系统依赖
    print("\\n📦 安装系统依赖...")
    install_system_dependencies()
    
    # 安装Python依赖
    print("\\n🐍 安装Python依赖...")
    if not install_python_dependencies():
        print("❌ Python依赖安装失败")
        sys.exit(1)
    
    # 下载EasyOCR模型
    print("\\n🤖 下载AI模型...")
    if not download_easyocr_models():
        print("❌ 模型下载失败")
        sys.exit(1)
    
    # 创建使用示例
    print("\\n📝 创建使用示例...")
    create_example_usage()
    
    print("\\n🎉 安装完成！")
    print("\\n使用方法:")
    print("1. 文字检测: python text_edit_processor.py --mode detect --input image.jpg")
    print("2. 文字编辑: python text_edit_processor.py --mode process --input image.jpg --edit-data edit.json --output result.jpg")
    print("3. 查看示例: python example_text_edit.py")
    
    print("\\n支持的语言:")
    languages = [
        "中文(简体/繁体)", "English", "日本語", "한국어", "Français", "Deutsch", 
        "Español", "Русский", "العربية", "हिन्दी", "Português", "Italiano",
        "Nederlands", "Polski", "Türkçe", "Svenska", "Norsk", "Dansk",
        "Suomi", "Ελληνικά", "עברית", "ไทย", "Tiếng Việt", "Bahasa Indonesia"
    ]
    
    for i, lang in enumerate(languages[:12]):  # 显示前12种语言
        print(f"  • {lang}")
    print(f"  • ... 以及其他 {len(languages)-12} 种语言")

if __name__ == '__main__':
    main()