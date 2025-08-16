# 智影AI助手 V3.0

> 永久免费的AI图像处理器 - 简单方便快捷质量好

## 项目概述

智影AI助手 V3.0 是一个基于 Next.js 14 + Supabase 的现代化AI图像处理平台，采用"永久免费免登录"的创新模式，为全球用户提供专业级的AI图像处理服务。

### 核心功能

- 🌐 **AI智能翻译** - 支持150+语言，保持原格式
- 🎨 **AI去水印** - 智能识别各类水印，AI修复背景
- ✏️ **AI文字编辑** - 精准识别图片文字，智能匹配字体
- 🖼️ **AI图像处理** - 智能美颜、抠图换背景、专业级P图

### 技术特色

- ✅ **永久免费** - 核心功能永久免费，无需注册
- ✅ **多语言支持** - 12种语言国际化
- ✅ **响应式设计** - 完美适配移动端和桌面端
- ✅ **高性能** - 10秒完成处理，99.9%可用性

## 技术栈

- **前端**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **后端**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **部署**: Vercel + Supabase Cloud
- **状态管理**: Zustand
- **UI组件**: Shadcn/ui + Radix UI

## 快速开始

### 环境要求

- Node.js 18.17 或更高版本
- npm 或 pnpm 包管理器

### 安装依赖

```bash
npm install
# 或
pnpm install
```

### 环境配置

1. 复制环境变量模板：

```bash
cp .env.example .env.local
```

2. 配置 Supabase：
   - 在 [Supabase](https://supabase.com) 创建新项目
   - 获取项目URL和API密钥
   - 更新 `.env.local` 文件

3. **🔑 AI功能API密钥配置**（可选但推荐）：

   为了使用AI去水印等高级功能，需要配置以下API密钥：

   ```base
   # 百度OCR API配置
   BAIDU_OCR_API_KEY=xfKglwfzsRaAl6ep6ZFwjOqg
   BAIDU_OCR_SECRET_KEY=5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP
   ```

   ```bash
   # 方法1: 使用快速配置脚本 (Windows)
   .\setup-api-keys.ps1

   # 方法2: 使用快速配置脚本 (Linux/Mac)
   ./setup-api-keys.sh

   # 方法3: 手动配置 .env.local
   HUGGINGFACE_API_KEY=hf_your_api_key_here
   REPLICATE_API_TOKEN=r8_your_api_token_here
   ```

   **获取API密钥**：
   - 🤗 **Hugging Face**: https://huggingface.co/settings/tokens (推荐)

   **详细配置指南**: 查看 [docs/api-keys-setup.md](docs/api-keys-setup.md)

   > 💡 即使没有API密钥，所有功能仍然可用，系统会自动使用本地处理算法

### 启动开发服务器

```bash
npm run dev
# 或
pnpm dev
```

```bash
Python服务器
python scripts/text_edit_api.py
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 项目结构

```
zhiying-ai-v3/
├── app/                    # Next.js App Router
│   ├── (auth)/            # 认证相关页面
│   ├── (dashboard)/       # 仪表板页面
│   ├── (features)/        # 功能页面
│   ├── api/               # API路由
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── components/            # React组件
│   ├── ui/               # 基础UI组件
│   ├── layout/           # 布局组件
│   └── features/         # 功能组件
├── lib/                   # 工具库
│   ├── supabase/         # Supabase配置
│   └── utils/            # 工具函数
├── stores/               # 状态管理
├── types/                # TypeScript类型
└── public/               # 静态资源
```

## 开发指南

### 代码规范

项目使用 ESLint + Prettier + Husky 确保代码质量：

```bash
# 代码检查
npm run lint

# 自动修复
npm run lint:fix

# 类型检查
npm run type-check
```

### 测试

```bash
# 运行测试
npm run test

# 监听模式
npm run test:watch

# 覆盖率报告
npm run test:coverage
```

## 部署

### Vercel部署

1. 连接GitHub仓库到Vercel
2. 配置环境变量
3. 自动部署

### 手动部署

```bash
# 构建项目
npm run build

# 启动生产服务器
npm run start
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系我们

- 项目主页: [https://zhiying-ai.com](https://zhiying-ai.com)
- 问题反馈: [GitHub Issues](https://github.com/zhiying-ai/zhiying-ai-v3/issues)
- 邮箱: support@zhiying-ai.com

---

© 2025 智影AI助手. All rights reserved.
