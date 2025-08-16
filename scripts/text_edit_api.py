from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import requests
import base64
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import io
import json
import os
import tempfile
from typing import List, Dict, Any
import hashlib
import time

app = FastAPI(title="AI Text Edit API", version="1.0.0")

# 添加CORS中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 百度OCR配置
BAIDU_API_KEY = "xfKglwfzsRaAl6ep6ZFwjOqg"
BAIDU_SECRET_KEY = "5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP"

class BaiduOCR:
    def __init__(self):
        self.api_key = BAIDU_API_KEY
        self.secret_key = BAIDU_SECRET_KEY
        self.access_token = None
        self.token_expire_time = 0
    
    def get_access_token(self):
        """获取百度API access token"""
        current_time = time.time()
        if self.access_token and current_time < self.token_expire_time:
            return self.access_token
        
        url = "https://aip.baidubce.com/oauth/2.0/token"
        params = {
            "grant_type": "client_credentials",
            "client_id": self.api_key,
            "client_secret": self.secret_key
        }
        
        try:
            response = requests.post(url, params=params)
            result = response.json()
            
            if "access_token" in result:
                self.access_token = result["access_token"]
                self.token_expire_time = current_time + result.get("expires_in", 3600) - 300  # 提前5分钟过期
                return self.access_token
            else:
                raise HTTPException(status_code=500, detail=f"获取access token失败: {result}")
                
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"获取access token异常: {str(e)}")
    
    def detect_text_accurate(self, image_data: bytes) -> List[Dict[str, Any]]:
        """使用高精度含位置版进行文字识别"""
        access_token = self.get_access_token()
        
        url = f"https://aip.baidubce.com/rest/2.0/ocr/v1/accurate?access_token={access_token}"
        
        # 图片转base64
        image_base64 = base64.b64encode(image_data).decode()
        
        payload = {
            "image": image_base64,
            "recognize_granularity": "big",  # 识别粒度：big（默认值）、small
            "language_type": "CHN_ENG",
            "detect_direction": "true",
            "probability": "true"
        }
        
        headers = {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        }
        
        try:
            response = requests.post(url, headers=headers, data=payload)
            result = response.json()
            
            if "words_result" in result:
                text_boxes = []
                for i, item in enumerate(result["words_result"]):
                    # 获取位置信息
                    location = item.get("location", {})
                    
                    # 确保位置信息是整数像素值
                    left = int(location.get("left", 0))
                    top = int(location.get("top", 0))
                    width = int(location.get("width", 0))
                    height = int(location.get("height", 0))
                    
                    box_info = {
                        "id": f"text_{i}",
                        "text": item["words"],
                        "confidence": item.get("probability", {}).get("average", 0.95) * 100,
                        "location": {
                            "left": left,
                            "top": top,
                            "width": width,
                            "height": height
                        },
                        "selected": False,
                        "chars": item.get("chars", [])  # 字符级别的位置信息
                    }
                    text_boxes.append(box_info)
                
                # 添加调试信息
                print(f"OCR识别结果: 共{len(text_boxes)}个文字区域")
                for box in text_boxes:
                    print(f"文字: {box['text']}, 位置: {box['location']}, 置信度: {box['confidence']:.1f}%")
                
                return text_boxes
            else:
                raise HTTPException(status_code=500, detail=f"OCR识别失败: {result}")
                
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"OCR识别异常: {str(e)}")

    def detect_text_webimage(self, image_data: bytes) -> List[Dict[str, Any]]:
        """使用网络图片文字识别（含位置版）"""
        access_token = self.get_access_token()
        
        url = f"https://aip.baidubce.com/rest/2.0/ocr/v1/webimage_loc?access_token={access_token}"
        
        # 图片转base64
        image_base64 = base64.b64encode(image_data).decode()
        
        payload = {
            "image": image_base64,
            "detect_direction": "true",
            "probability": "true"
        }
        
        headers = {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        }
        
        try:
            response = requests.post(url, headers=headers, data=payload)
            result = response.json()
            
            if "words_result" in result:
                text_boxes = []
                for i, item in enumerate(result["words_result"]):
                    location = item.get("location", {})
                    
                    # 确保位置信息是整数像素值
                    left = int(location.get("left", 0))
                    top = int(location.get("top", 0))
                    width = int(location.get("width", 0))
                    height = int(location.get("height", 0))
                    
                    box_info = {
                        "id": f"web_{i}",
                        "text": item["words"],
                        "confidence": item.get("probability", {}).get("average", 0.95) * 100,
                        "location": {
                            "left": left,
                            "top": top,
                            "width": width,
                            "height": height
                        },
                        "selected": False
                    }
                    text_boxes.append(box_info)
                
                return text_boxes
            else:
                raise HTTPException(status_code=500, detail=f"网络图片OCR识别失败: {result}")
                
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"网络图片OCR识别异常: {str(e)}")

    def detect_handwriting(self, image_data: bytes) -> List[Dict[str, Any]]:
        """使用手写文字识别"""
        access_token = self.get_access_token()
        
        url = f"https://aip.baidubce.com/rest/2.0/ocr/v1/handwriting?access_token={access_token}"
        
        # 图片转base64
        image_base64 = base64.b64encode(image_data).decode()
        
        payload = {
            "image": image_base64,
            "recognize_granularity": "big"
        }
        
        headers = {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
        }
        
        try:
            response = requests.post(url, headers=headers, data=payload)
            result = response.json()
            
            if "words_result" in result:
                text_boxes = []
                for i, item in enumerate(result["words_result"]):
                    location = item.get("location", {})
                    
                    # 确保位置信息是整数像素值
                    left = int(location.get("left", 0))
                    top = int(location.get("top", 0))
                    width = int(location.get("width", 0))
                    height = int(location.get("height", 0))
                    
                    box_info = {
                        "id": f"hand_{i}",
                        "text": item["words"],
                        "confidence": 90.0,  # 手写识别通常不返回置信度
                        "location": {
                            "left": left,
                            "top": top,
                            "width": width,
                            "height": height
                        },
                        "selected": False
                    }
                    text_boxes.append(box_info)
                
                return text_boxes
            else:
                raise HTTPException(status_code=500, detail=f"手写文字识别失败: {result}")
                
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"手写文字识别异常: {str(e)}")

    def detect_text(self, image_data: bytes, ocr_type: str = "accurate") -> List[Dict[str, Any]]:
        """智能选择OCR识别方式"""
        try:
            if ocr_type == "accurate":
                return self.detect_text_accurate(image_data)
            elif ocr_type == "webimage":
                return self.detect_text_webimage(image_data)
            elif ocr_type == "handwriting":
                return self.detect_handwriting(image_data)
            else:
                # 默认使用高精度识别
                return self.detect_text_accurate(image_data)
        except Exception as e:
            # 如果高精度识别失败，尝试网络图片识别
            if ocr_type == "accurate":
                try:
                    print(f"高精度识别失败，尝试网络图片识别: {str(e)}")
                    return self.detect_text_webimage(image_data)
                except Exception as e2:
                    print(f"网络图片识别也失败: {str(e2)}")
                    raise e
            else:
                raise e

class ImageEditor:
    def __init__(self):
        self.ocr = BaiduOCR()
    
    def remove_text_from_image(self, image: np.ndarray, text_locations: List[Dict]) -> np.ndarray:
        """从图片中移除指定位置的文字"""
        if not text_locations:
            return image
        
        # 创建mask
        mask = np.zeros(image.shape[:2], dtype=np.uint8)
        
        for location in text_locations:
            if "location" in location and location["location"]:
                loc = location["location"]
                x = int(loc.get("left", 0))
                y = int(loc.get("top", 0))
                w = int(loc.get("width", 0))
                h = int(loc.get("height", 0))
                
                # 扩展边界以确保完全覆盖文字
                padding = max(3, min(w, h) // 10)
                x = max(0, x - padding)
                y = max(0, y - padding)
                w = min(image.shape[1] - x, w + 2 * padding)
                h = min(image.shape[0] - y, h + 2 * padding)
                
                if w > 0 and h > 0:
                    mask[y:y+h, x:x+w] = 255
        
        # 使用更好的修复算法
        try:
            # 先尝试Navier-Stokes算法
            result = cv2.inpaint(image, mask, 5, cv2.INPAINT_NS)
        except:
            # 如果失败，使用Telea算法
            result = cv2.inpaint(image, mask, 3, cv2.INPAINT_TELEA)
        
        return result
    
    def advanced_text_removal(self, image: np.ndarray, text_locations: List[Dict]) -> np.ndarray:
        """高级文字去除算法"""
        if not text_locations:
            return image
        
        result = image.copy()
        
        for location in text_locations:
            if "location" in location and location["location"]:
                loc = location["location"]
                x = int(loc.get("left", 0))
                y = int(loc.get("top", 0))
                w = int(loc.get("width", 0))
                h = int(loc.get("height", 0))
                
                # 扩展边界
                padding = max(2, min(w, h) // 15)
                x = max(0, x - padding)
                y = max(0, y - padding)
                w = min(image.shape[1] - x, w + 2 * padding)
                h = min(image.shape[0] - y, h + 2 * padding)
                
                if w > 0 and h > 0:
                    # 提取文字区域
                    text_region = result[y:y+h, x:x+w]
                    
                    # 创建精确的mask
                    mask = np.zeros(text_region.shape[:2], dtype=np.uint8)
                    mask[:, :] = 255
                    
                    # 使用多种算法组合
                    try:
                        # 方法1: Navier-Stokes
                        repaired1 = cv2.inpaint(text_region, mask, 3, cv2.INPAINT_NS)
                        # 方法2: Telea
                        repaired2 = cv2.inpaint(text_region, mask, 3, cv2.INPAINT_TELEA)
                        
                        # 混合两种结果
                        repaired = cv2.addWeighted(repaired1, 0.6, repaired2, 0.4, 0)
                        
                        # 应用高斯模糊来平滑边缘
                        repaired = cv2.GaussianBlur(repaired, (3, 3), 0.5)
                        
                        # 更新结果图像
                        result[y:y+h, x:x+w] = repaired
                        
                    except Exception as e:
                        print(f"高级去除算法失败，使用基础算法: {e}")
                        # 降级到基础算法
                        repaired = cv2.inpaint(text_region, mask, 5, cv2.INPAINT_TELEA)
                        result[y:y+h, x:x+w] = repaired
        
        return result
    
    def preserve_background_details(self, processed_image: np.ndarray, original_image: np.ndarray, text_locations: List[Dict]) -> np.ndarray:
        """保护背景细节"""
        if not text_locations:
            return processed_image
        
        result = processed_image.copy()
        
        # 创建文字区域的mask
        text_mask = np.zeros(original_image.shape[:2], dtype=np.uint8)
        
        for location in text_locations:
            if "location" in location and location["location"]:
                loc = location["location"]
                x = int(loc.get("left", 0))
                y = int(loc.get("top", 0))
                w = int(loc.get("width", 0))
                h = int(loc.get("height", 0))
                
                if w > 0 and h > 0:
                    text_mask[y:y+h, x:x+w] = 255
        
        # 反转mask获得背景区域
        background_mask = cv2.bitwise_not(text_mask)
        
        # 在背景区域恢复原始图像的细节
        background_mask_3d = cv2.cvtColor(background_mask, cv2.COLOR_GRAY2BGR)
        background_mask_norm = background_mask_3d.astype(np.float32) / 255.0
        
        # 混合原始背景和处理后的图像
        result = result.astype(np.float32)
        original = original_image.astype(np.float32)
        
        result = result * (1 - background_mask_norm) + original * background_mask_norm
        
        return result.astype(np.uint8)
    
    def estimate_font_size(self, location: Dict) -> int:
        """根据文字区域估算合适的字体大小"""
        if not location:
            return 20
        
        height = location.get("height", 20)
        width = location.get("width", 100)
        
        # 根据区域大小估算字体大小
        # 字体大小应该是区域高度的60-80%
        estimated_size = max(12, min(int(height * 0.7), 200))
        
        # 如果宽度很大，可能是多个字符，适当调整
        if width > height * 3:  # 可能是多字符
            estimated_size = max(12, min(int(height * 0.6), 120))
        
        print(f"估算字体大小: 区域 {width}x{height} -> 字体大小 {estimated_size}")
        return estimated_size
    
    def get_text_color_from_background(self, image: np.ndarray, location: Dict) -> tuple:
        """从背景推断合适的文字颜色"""
        if not location:
            return (0, 0, 0)  # 默认黑色
        
        try:
            x = int(location.get("left", 0))
            y = int(location.get("top", 0))
            w = int(location.get("width", 50))
            h = int(location.get("height", 20))
            
            # 提取文字区域周围的背景
            padding = 5
            bg_region = image[max(0, y-padding):min(image.shape[0], y+h+padding),
                             max(0, x-padding):min(image.shape[1], x+w+padding)]
            
            if bg_region.size > 0:
                # 计算平均背景颜色
                avg_bg = np.mean(bg_region, axis=(0, 1))
                brightness = np.mean(avg_bg)
                
                # 根据背景亮度选择文字颜色
                if brightness > 128:
                    return (0, 0, 0)  # 背景亮，用黑色文字
                else:
                    return (255, 255, 255)  # 背景暗，用白色文字
        except:
            pass
        
        return (0, 0, 0)  # 默认黑色
    
    def add_text_to_image(self, image: np.ndarray, text_info: List[Dict]) -> np.ndarray:
        """在图片上添加新文字"""
        if not text_info:
            return image
        
        # 转换为PIL图像以便更好地处理文字渲染
        pil_image = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_image)
        
        for info in text_info:
            text = info.get("text", "")
            location = info.get("location", {})
            
            if not text or not location:
                continue
            
            x = int(location.get("left", 0))
            y = int(location.get("top", 0))
            
            # 智能选择字体大小
            font_size = info.get("font_size")
            if not font_size or font_size < 20:  # 如果字体太小，使用智能估算
                estimated_size = self.estimate_font_size(location)
                font_size = max(font_size or 0, estimated_size)
            
            print(f"使用字体大小: {font_size}")
            
            # 智能选择颜色
            color = info.get("color")
            if not color or color == "auto":
                color_tuple = self.get_text_color_from_background(image, location)
            else:
                # 转换颜色格式
                if isinstance(color, str) and color.startswith("#"):
                    color_tuple = tuple(int(color[i:i+2], 16) for i in (1, 3, 5))
                elif isinstance(color, str):
                    color_tuple = (0, 0, 0)  # 默认黑色
                else:
                    color_tuple = color
            
            # 加载字体
            font_family = info.get("font_family", "smart")
            font = None
            
            # 检测是否包含中文字符
            text = info.get("text", "")
            has_chinese = any('\u4e00' <= char <= '\u9fff' for char in text)
            
            try:
                # 根据字体名称选择对应的字体文件
                font_mapping = {
                    "SimHei": "C:/Windows/Fonts/simhei.ttf",
                    "SimSun": "C:/Windows/Fonts/simsun.ttc", 
                    "Microsoft YaHei": "C:/Windows/Fonts/msyh.ttc",
                    "Arial": "C:/Windows/Fonts/arial.ttf",
                    "Times New Roman": "C:/Windows/Fonts/times.ttf",
                }
                
                # 中文字体备选列表（按优先级排序）
                chinese_font_candidates = [
                    "C:/Windows/Fonts/simhei.ttf",      # 黑体 - 最常见
                    "C:/Windows/Fonts/msyh.ttc",        # 微软雅黑 - 现代系统
                    "C:/Windows/Fonts/simsun.ttc",      # 宋体 - 传统系统
                    "C:/Windows/Fonts/simkai.ttf",      # 楷体
                    "C:/Windows/Fonts/simfang.ttf",     # 仿宋
                    "C:/Windows/Fonts/NSimSun.ttf",     # 新宋体
                ]
                
                # 英文字体备选列表
                english_font_candidates = [
                    "C:/Windows/Fonts/arial.ttf",       # Arial
                    "C:/Windows/Fonts/times.ttf",       # Times New Roman
                    "C:/Windows/Fonts/calibri.ttf",     # Calibri
                    "C:/Windows/Fonts/verdana.ttf",     # Verdana
                ]
                
                # 如果指定了特定字体，先尝试该字体
                if font_family in font_mapping:
                    try:
                        font_path = font_mapping[font_family]
                        font = ImageFont.truetype(font_path, font_size)
                        print(f"成功加载指定字体: {font_path}")
                    except Exception as e:
                        print(f"指定字体加载失败 {font_path}: {e}")
                
                # 如果指定字体失败或使用智能选择，根据内容选择
                if font is None:
                    if has_chinese or font_family == "smart":
                        # 对于中文内容，强制使用中文字体
                        print("检测到中文内容，尝试加载中文字体...")
                        for font_path in chinese_font_candidates:
                            if os.path.exists(font_path):
                                try:
                                    font = ImageFont.truetype(font_path, font_size)
                                    print(f"✅ 成功加载中文字体: {font_path}")
                                    break
                                except Exception as e:
                                    print(f"❌ 中文字体加载失败 {font_path}: {e}")
                                    continue
                            else:
                                print(f"⚠️  字体文件不存在: {font_path}")
                    else:
                        # 对于英文内容，使用英文字体
                        print("检测到英文内容，尝试加载英文字体...")
                        for font_path in english_font_candidates:
                            if os.path.exists(font_path):
                                try:
                                    font = ImageFont.truetype(font_path, font_size)
                                    print(f"✅ 成功加载英文字体: {font_path}")
                                    break
                                except Exception as e:
                                    print(f"❌ 英文字体加载失败 {font_path}: {e}")
                                    continue
                            else:
                                print(f"⚠️  字体文件不存在: {font_path}")
                
                # 如果所有字体都加载失败，使用默认字体并警告
                if font is None:
                    font = ImageFont.load_default()
                    print("⚠️  警告: 所有字体加载失败，使用默认字体（可能不支持中文）")
                    
            except Exception as e:
                print(f"字体加载异常: {e}")
                font = ImageFont.load_default()
            
            # 添加文字阴影效果（增强可读性）
            shadow_offset = max(2, font_size // 15)
            shadow_color = (255, 255, 255) if sum(color_tuple[:3]) < 384 else (0, 0, 0)
            
            # 绘制文字描边效果，增强可读性
            stroke_width = max(1, font_size // 25)
            
            # 绘制描边
            draw.text((x, y), text, font=font, fill=shadow_color, stroke_width=stroke_width, stroke_fill=shadow_color)
            # 绘制主文字
            draw.text((x, y), text, font=font, fill=color_tuple)
            
            print(f"绘制文字: '{text}' 位置: ({x},{y}) 字体大小: {font_size} 颜色: {color_tuple}")
        
        # 转换回OpenCV格式
        result = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
        return result

# 创建全局实例
image_editor = ImageEditor()

@app.get("/")
async def root():
    return {"message": "AI Text Edit API is running", "version": "1.0.0"}

@app.post("/api/text-edit/detect")
async def detect_text_in_image(
    file: UploadFile = File(...),
    ocr_type: str = "accurate"
):
    """检测图片中的文字
    ocr_type: accurate(高精度), webimage(网络图片), handwriting(手写)
    """
    try:
        # 验证文件类型
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="文件必须是图片格式")
        
        # 验证文件大小 (4MB - 百度OCR限制)
        MAX_SIZE = 4 * 1024 * 1024
        file.file.seek(0, 2)  # 移动到文件末尾
        file_size = file.file.tell()
        file.file.seek(0)  # 重置到文件开头
        
        if file_size > MAX_SIZE:
            raise HTTPException(status_code=400, detail="图片文件不能超过4MB")
        
        # 读取图片数据
        image_data = await file.read()
        
        # 使用指定的OCR服务检测文字
        text_boxes = image_editor.ocr.detect_text(image_data, ocr_type)
        
        return {
            "success": True,
            "text_boxes": text_boxes,
            "total_count": len(text_boxes),
            "ocr_type": ocr_type,
            "message": f"使用{ocr_type}模式成功识别到{len(text_boxes)}个文字区域"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"文字检测失败: {str(e)}")

@app.post("/api/text-edit/detect-auto")
async def detect_text_auto(file: UploadFile = File(...)):
    """智能选择最佳OCR识别方式"""
    try:
        # 验证文件类型
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="文件必须是图片格式")
        
        # 读取图片数据
        image_data = await file.read()
        
        # 先尝试高精度识别
        try:
            text_boxes = image_editor.ocr.detect_text(image_data, "accurate")
            used_method = "高精度识别"
        except Exception:
            # 如果失败，尝试网络图片识别
            try:
                text_boxes = image_editor.ocr.detect_text(image_data, "webimage")
                used_method = "网络图片识别"
            except Exception:
                # 最后尝试手写识别
                text_boxes = image_editor.ocr.detect_text(image_data, "handwriting")
                used_method = "手写文字识别"
        
        return {
            "success": True,
            "text_boxes": text_boxes,
            "total_count": len(text_boxes),
            "method_used": used_method,
            "message": f"使用{used_method}成功识别到{len(text_boxes)}个文字区域"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"智能文字检测失败: {str(e)}")

@app.post("/api/text-edit/process")
async def process_text_edit(
    file: UploadFile = File(...),
    edit_data: str = Form(None)
):
    """处理文字编辑"""
    try:
        # 验证文件类型
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="文件必须是图片格式")
        
        # 读取图片数据
        image_data = await file.read()
        
        # 解析编辑数据
        if edit_data:
            try:
                edit_info = json.loads(edit_data)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="编辑数据格式错误")
        else:
            edit_info = {}
        
        # 将图片数据转换为OpenCV格式
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="无法解析图片")
        
        # 获取要移除的文字位置
        remove_locations = edit_info.get("remove_text", [])
        if remove_locations:
            image = image_editor.remove_text_from_image(image, remove_locations)
        
        # 添加新文字
        add_text = edit_info.get("add_text", [])
        if add_text:
            image = image_editor.add_text_to_image(image, add_text)
        
        # 保存处理后的图片到临时文件
        temp_file = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
        cv2.imwrite(temp_file.name, image)
        
        return FileResponse(
            temp_file.name,
            media_type="image/jpeg",
            filename="edited_image.jpg"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"图片处理失败: {str(e)}")

@app.post("/api/text-edit/preview")
async def preview_text_edit(
    file: UploadFile = File(...),
    edit_data: str = Form(None)
):
    """预览文字编辑效果"""
    try:
        print(f"收到预览请求 - 文件: {file.filename}, 大小: {file.size}")
        
        # 与process_text_edit类似的处理逻辑
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="文件必须是图片格式")
        
        image_data = await file.read()
        print(f"读取图片数据: {len(image_data)} 字节")
        
        if edit_data:
            try:
                edit_info = json.loads(edit_data)
                print(f"解析编辑数据: {edit_info}")
                print(f"移除文字数量: {len(edit_info.get('remove_text', []))}")
                print(f"添加文字数量: {len(edit_info.get('add_text', []))}")
                if edit_info.get('add_text'):
                    for i, text_item in enumerate(edit_info['add_text']):
                        print(f"  文字{i+1}: '{text_item.get('text', '')}' 位置: {text_item.get('location', {})}")
            except json.JSONDecodeError as e:
                print(f"编辑数据解析失败: {str(e)}")
                edit_info = {}
        else:
            edit_info = {}
            print(f"edit_data为空或None: {edit_data}")
        
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="无法解析图片")
        
        print(f"图片尺寸: {image.shape}")
        
        # 处理图片（与process相同）
        remove_locations = edit_info.get("remove_text", [])
        if remove_locations:
            print(f"移除文字位置: {remove_locations}")
            image = image_editor.remove_text_from_image(image, remove_locations)
        
        add_text = edit_info.get("add_text", [])
        if add_text:
            print(f"添加文字: {add_text}")
            image = image_editor.add_text_to_image(image, add_text)
        
        # 将图片编码为base64返回，使用更高质量
        encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), 95]  # 95%质量
        _, buffer = cv2.imencode('.jpg', image, encode_param)
        image_base64 = base64.b64encode(buffer).decode()
        
        print("预览生成成功")
        return {
            "success": True,
            "preview_image": f"data:image/jpeg;base64,{image_base64}"
        }
        
    except Exception as e:
        print(f"预览生成失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"预览生成失败: {str(e)}")

@app.post("/api/text-edit/remove-watermark")
async def remove_text_watermark(
    file: UploadFile = File(...),
    edit_data: str = Form(...)
):
    """去除文字水印 - 专门用于去水印功能"""
    try:
        print(f"接收到文字水印去除请求: {file.filename}")
        
        # 解析编辑数据
        edit_info = json.loads(edit_data)
        text_boxes = edit_info.get("text_boxes", [])
        method = edit_info.get("method", "inpainting")
        preserve_background = edit_info.get("preserve_background", True)
        iterations = edit_info.get("iterations", 1)
        
        print(f"水印去除参数: method={method}, preserve_background={preserve_background}, iterations={iterations}")
        print(f"要去除的文字框数量: {len(text_boxes)}")
        
        # 读取图片
        image_data = await file.read()
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="无法读取图片文件")
        
        print(f"图片尺寸: {image.shape}")
        
        # 创建图像编辑器
        image_editor = ImageEditor()
        
        # 过滤出要删除的文字框
        remove_regions = []
        for box in text_boxes:
            if box.get("operation") == "remove" or box.get("operation") is None:
                remove_regions.append(box)
        
        print(f"实际要去除的区域数量: {len(remove_regions)}")
        
        # 执行多次迭代去除
        result_image = image.copy()
        for i in range(iterations):
            print(f"执行第 {i+1} 次去除迭代")
            
            if method == "inpainting":
                result_image = image_editor.remove_text_from_image(result_image, remove_regions)
            elif method == "patch_match":
                # 使用更复杂的修复算法
                result_image = image_editor.advanced_text_removal(result_image, remove_regions)
            else:
                # 默认使用inpainting
                result_image = image_editor.remove_text_from_image(result_image, remove_regions)
        
        # 如果需要保护背景，可以进行额外的后处理
        if preserve_background:
            result_image = image_editor.preserve_background_details(result_image, image, remove_regions)
        
        # 保存结果图片
        timestamp = int(time.time())
        output_filename = f"watermark_removed_{timestamp}.jpg"
        output_path = f"temp/{output_filename}"
        
        # 确保temp目录存在
        os.makedirs("temp", exist_ok=True)
        
        # 保存高质量图片
        encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), 95]
        cv2.imwrite(output_path, result_image, encode_param)
        
        # 也生成base64供预览
        _, buffer = cv2.imencode('.jpg', result_image, encode_param)
        result_base64 = base64.b64encode(buffer).decode()
        
        print(f"文字水印去除完成，保存到: {output_path}")
        
        return {
            "success": True,
            "processed_image_url": f"data:image/jpeg;base64,{result_base64}",
            "original_image_url": f"data:image/jpeg;base64,{base64.b64encode(image_data).decode()}",
            "file_path": output_path,
            "processing_details": {
                "method": method,
                "regions_removed": len(remove_regions),
                "preserve_background": preserve_background,
                "iterations": iterations,
                "image_size": f"{image.shape[1]}x{image.shape[0]}"
            },
            "message": f"成功去除 {len(remove_regions)} 个文字水印区域"
        }
        
    except Exception as e:
        print(f"文字水印去除失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"文字水印去除失败: {str(e)}")

@app.get("/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "services": {
            "baidu_ocr": "available",
            "image_processing": "available"
        }
    }

if __name__ == "__main__":
    import uvicorn
    print("正在启动文字编辑API服务...")
    print("监听地址: http://localhost:8001")
    uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")