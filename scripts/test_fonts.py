#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试系统中可用的中文字体
"""

from PIL import Image, ImageDraw, ImageFont
import os

def test_chinese_fonts():
    """测试中文字体是否可用"""
    print("测试系统中的中文字体...")
    
    # 要测试的字体路径
    font_paths = [
        ("黑体", "C:/Windows/Fonts/simhei.ttf"),
        ("宋体", "C:/Windows/Fonts/simsun.ttc"),
        ("微软雅黑", "C:/Windows/Fonts/msyh.ttc"),
        ("楷体", "C:/Windows/Fonts/simkai.ttf"),
        ("仿宋", "C:/Windows/Fonts/simfang.ttf"),
    ]
    
    # 测试文字
    test_text = "你好世界123"
    
    available_fonts = []
    
    for font_name, font_path in font_paths:
        print(f"\n测试 {font_name} ({font_path}):")
        
        # 检查文件是否存在
        if not os.path.exists(font_path):
            print(f"  ❌ 字体文件不存在")
            continue
        
        try:
            # 尝试加载字体
            font = ImageFont.truetype(font_path, 48)
            print(f"  ✅ 字体加载成功")
            
            # 创建测试图片
            img = Image.new('RGB', (300, 80), color='white')
            draw = ImageDraw.Draw(img)
            
            # 绘制文字
            draw.text((10, 10), test_text, font=font, fill='black')
            
            # 保存测试图片
            output_path = f"test_{font_name}.png"
            img.save(output_path)
            print(f"  📷 测试图片已保存: {output_path}")
            
            available_fonts.append((font_name, font_path))
            
        except Exception as e:
            print(f"  ❌ 字体测试失败: {e}")
    
    print(f"\n总结:")
    print(f"可用的中文字体数量: {len(available_fonts)}")
    for font_name, font_path in available_fonts:
        print(f"  ✅ {font_name}: {font_path}")
    
    return available_fonts

if __name__ == "__main__":
    test_chinese_fonts()
