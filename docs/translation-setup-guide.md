# AI智能翻译功能配置指南

## 概述

AI智能翻译功能支持多种文档格式的翻译，包括PDF、Word文档、图片等。系统使用多个翻译API，确保翻译的稳定性和准确性。

## 支持的翻译服务

### 1. 百度翻译API (推荐 - 免费)

- **优点**: 免费额度充足，支持多种语言，稳定性好
- **申请流程**:
  1. 访问 [百度翻译开放平台](https://fanyi-api.baidu.com/)
  2. 注册并登录百度账号
  3. 创建应用，获取APP ID和密钥
  4. 每月免费200万字符翻译额度

**配置环境变量**:

```bash
BAIDU_APP_ID=your_app_id
BAIDU_APP_SECRET=your_app_secret
```

### 2. Google Translate Free (免费但有限制)

- **优点**: 无需API密钥，免费使用
- **缺点**: 可能被限流，不保证服务可用性
- **自动启用**: 无需配置，作为备选方案

### 3. MyMemory Translation (免费)

- **优点**: 每天免费10000字符
- **缺点**: 翻译质量一般
- **自动启用**: 无需配置，作为备选方案

### 4. DeepL API (可选 - 高质量)

- **优点**: 翻译质量极高，每月500万字符免费
- **申请流程**:
  1. 访问 [DeepL Pro API](https://www.deepl.com/pro-api)
  2. 注册账号并获取API密钥

**配置环境变量**:

```bash
DEEPL_API_KEY=your_deepl_api_key
```

### 5. Google Translate API (可选 - 付费)

- **优点**: 质量高，稳定性好
- **缺点**: 需要付费
- **申请流程**:
  1. 访问 [Google Cloud Console](https://cloud.google.com/translate)
  2. 创建项目并启用Translate API
  3. 获取API密钥

**配置环境变量**:

```bash
GOOGLE_TRANSLATE_API_KEY=your_google_api_key
```

## OCR文字识别服务

### 百度OCR API (已配置 ✅ - 图片文字识别)

- **用途**: 从图片中提取文字进行翻译
- **状态**: 已配置并验证通过
- **申请流程**:
  1. 访问 [百度AI开放平台](https://ai.baidu.com/tech/ocr)
  2. 创建应用，获取API Key和Secret Key
  3. 每天免费1000次调用

**已配置的环境变量**:

```bash
BAIDU_OCR_API_KEY=xfKglwfzsRaAl6ep6ZFwjOqg
BAIDU_OCR_SECRET_KEY=5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP
```

**配置验证**: ✅ 通过 - API密钥有效，服务可正常使用

## 当前配置状态

### 已配置的服务 ✅

- **百度OCR API**: 已配置并验证通过
  - 支持图片文字识别
  - 每天1000次免费调用
  - API状态: 正常
  - **语言检测**: 优先使用百度API进行语言检测

### 可选配置 (推荐)

- **百度翻译API**: 未配置 - [点击申请](https://fanyi-api.baidu.com/)
  - 如果配置，将获得更好的语言检测和翻译质量
- **DeepL API**: 未配置 - [点击申请](https://www.deepl.com/pro-api)

### 免费备选服务 (自动启用)

- **Google Translate Free**: 已启用
- **MyMemory Translation**: 已启用
- **本地语言检测**: 已启用 (支持中文、英文、日文、韩文等20+语言)

---

## 配置步骤

### 1. 复制环境变量模板

```bash
cp .env.example .env.local
```

### 2. 编辑环境变量文件

打开 `.env.local` 文件，填入您申请到的API密钥：

```bash
# 百度翻译 (推荐配置)
BAIDU_APP_ID=your_baidu_app_id
BAIDU_APP_SECRET=your_baidu_app_secret

# 百度OCR (可选，用于图片翻译)
BAIDU_OCR_API_KEY=your_baidu_ocr_api_key
BAIDU_OCR_SECRET_KEY=your_baidu_ocr_secret_key

# 其他翻译服务 (可选)
DEEPL_API_KEY=your_deepl_api_key
GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key
```

### 3. 重启开发服务器

```bash
npm run dev
```

## 功能特性

### 支持的文件格式

- **文档**: PDF, DOC, DOCX, TXT
- **图片**: JPG, JPEG, PNG (需要OCR)
- **最大文件大小**: 10MB (免费版), 50MB (专业版)

### 支持的语言

- 中文 (简体/繁体)
- 英语
- 日语
- 韩语
- 法语
- 德语
- 西班牙语
- 俄语
- 阿拉伯语
- 泰语
- 更多语言...

### 翻译模式

- **自动检测**: 自动识别源语言
- **指定语言**: 手动选择源语言和目标语言
- **文档类型优化**: 针对驾照、护照、成绩单等进行优化

### 高级功能

- **格式保持**: 保持原文档格式
- **批量翻译**: 支持多文件处理
- **质量评估**: 提供翻译质量评分
- **在线编辑**: 翻译后可在线编辑
- **多格式下载**: 支持PDF、DOCX、TXT格式下载

## 服务优先级

系统会按照以下优先级自动选择翻译服务：

1. **百度翻译** - 如果配置了API密钥
2. **Google Translate Free** - 免费备选方案
3. **MyMemory** - 免费备选方案
4. **DeepL** - 如果配置了API密钥
5. **Google Translate API** - 如果配置了API密钥
6. **本地后备翻译** - 最后的备选方案

## 故障排除

### 常见问题

1. **翻译失败**
   - 检查网络连接
   - 验证API密钥是否正确
   - 确认API额度是否充足

2. **图片无法识别文字**
   - 确保图片清晰度足够
   - 检查OCR服务配置
   - 图片格式是否支持

3. **翻译质量不佳**
   - 尝试使用DeepL API
   - 检查源文档质量
   - 选择正确的文档类型

### 日志查看

开发环境下，翻译过程的详细日志会在浏览器控制台显示，帮助排查问题。

## 成本控制

### 免费方案 (推荐)

```bash
# 只配置百度翻译
BAIDU_APP_ID=your_app_id
BAIDU_APP_SECRET=your_app_secret
```

- 每月200万字符免费额度
- 支持大部分使用场景

### 高质量方案

```bash
# 配置DeepL + 百度翻译
DEEPL_API_KEY=your_deepl_key
BAIDU_APP_ID=your_app_id
BAIDU_APP_SECRET=your_app_secret
```

- DeepL每月500万字符免费
- 翻译质量更高

## 联系支持

如果在配置过程中遇到问题，请提供以下信息：

- 错误信息截图
- 浏览器控制台日志
- 配置的翻译服务

---

## 快速开始 (最简配置)

如果您只想快速体验翻译功能，只需要配置百度翻译：

1. 访问 https://fanyi-api.baidu.com/
2. 注册账号并创建应用
3. 将APP ID和密钥添加到 `.env.local`:
   ```bash
   BAIDU_APP_ID=your_app_id
   BAIDU_APP_SECRET=your_app_secret
   ```
4. 重启服务器，即可使用翻译功能

无需配置任何API密钥的情况下，系统也会使用免费的翻译服务作为备选方案。
