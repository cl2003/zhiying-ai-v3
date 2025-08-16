#!/usr/bin/env python3
"""
简单的API测试脚本
"""

import requests
import json
import time

def test_api():
    print("测试Python API连接...")
    
    try:
        # 测试健康检查
        health_url = "http://localhost:8002/health"
        print(f"测试URL: {health_url}")
        
        response = requests.get(health_url, timeout=5)
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {response.text}")
        
        if response.status_code == 200:
            print("✅ API健康检查通过")
        else:
            print("❌ API健康检查失败")
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到API服务，请确保服务正在运行")
    except requests.exceptions.Timeout:
        print("❌ API响应超时")
    except Exception as e:
        print(f"❌ 测试失败: {e}")

if __name__ == "__main__":
    test_api()
