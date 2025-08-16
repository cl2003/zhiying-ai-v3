import requests
import json
import base64
from PIL import Image
import io

def test_watermark_api():
    print("测试水印去除API...")
    
    try:
        # 创建一个简单的测试图片
        img = Image.new('RGB', (200, 100), color='white')
        
        # 转换为字节
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        img_byte_arr = img_byte_arr.getvalue()
        
        # 准备请求数据
        test_data = {
            "text_boxes": [{
                "id": "test-1",
                "text": "测试文字",
                "location": {
                    "left": 50,
                    "top": 30,
                    "width": 100,
                    "height": 40
                },
                "confidence": 95,
                "operation": "remove"
            }],
            "method": "inpainting",
            "preserve_background": True,
            "iterations": 1
        }
        
        # 准备文件和数据
        files = {
            'file': ('test.png', img_byte_arr, 'image/png')
        }
        data = {
            'edit_data': json.dumps(test_data)
        }
        
        print("发送请求到: http://localhost:8001/api/text-edit/remove-watermark")
        
        # 发送POST请求
        response = requests.post(
            'http://localhost:8001/api/text-edit/remove-watermark',
            files=files,
            data=data,
            timeout=30
        )
        
        print(f"响应状态码: {response.status_code}")
        print(f"响应头: {response.headers}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ API调用成功")
            print(f"成功: {result.get('success')}")
            print(f"消息: {result.get('message', 'N/A')}")
            if result.get('processed_image_url'):
                print(f"处理后图片URL长度: {len(result['processed_image_url'])}")
                print(f"是否为base64: {result['processed_image_url'].startswith('data:image/')}")
        else:
            print("❌ API调用失败")
            print(f"错误内容: {response.text}")
            
    except Exception as e:
        print(f"❌ 测试失败: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_watermark_api()
