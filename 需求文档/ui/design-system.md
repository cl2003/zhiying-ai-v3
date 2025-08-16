# 智影AI助手设计系统

## 🎨 品牌色彩

### 主色调

- **主色**: #6366F1 (Indigo-500)
- **渐变**: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)
- **强调色**: #8B5CF6 (Violet-500)

### 中性色

- **文字主色**: #1F2937 (Gray-800)
- **文字次要**: #6B7280 (Gray-500)
- **背景主色**: #FFFFFF
- **背景次要**: #F9FAFB (Gray-50)
- **边框色**: #E5E7EB (Gray-200)

### 功能色

- **成功**: #10B981 (Emerald-500)
- **警告**: #F59E0B (Amber-500)
- **错误**: #EF4444 (Red-500)
- **信息**: #3B82F6 (Blue-500)

## 📝 字体系统

### 字体家族

```css
font-family:
  'Inter',
  'Noto Sans SC',
  -apple-system,
  BlinkMacSystemFont,
  sans-serif;
```

### 字体大小

- **标题1**: 36px (2.25rem)
- **标题2**: 30px (1.875rem)
- **标题3**: 24px (1.5rem)
- **标题4**: 20px (1.25rem)
- **正文**: 16px (1rem)
- **小字**: 14px (0.875rem)

## 🎯 组件规范

### 圆角

- **小**: 6px (rounded-md)
- **中**: 12px (rounded-xl)
- **大**: 24px (rounded-3xl)
- **圆形**: 9999px (rounded-full)

### 阴影

- **小**: 0 1px 3px rgba(0, 0, 0, 0.1)
- **中**: 0 4px 6px rgba(0, 0, 0, 0.1)
- **大**: 0 10px 15px rgba(0, 0, 0, 0.1)
- **彩色**: 0 10px 40px rgba(99, 102, 241, 0.2)

### 间距

- **基础单位**: 4px
- **常用间距**: 8px, 16px, 24px, 32px, 48px, 64px

## 🔘 按钮样式

### 主按钮

```css
.btn-primary {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
}
```

### 次要按钮

```css
.btn-secondary {
  background: white;
  color: #6366f1;
  border: 1.5px solid #e5e7eb;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}
```

## 🎭 交互动效

### 过渡

- **快速**: 150ms
- **普通**: 300ms
- **慢速**: 500ms

### 动画曲线

- **默认**: cubic-bezier(0.4, 0, 0.2, 1)
- **弹性**: cubic-bezier(0.68, -0.55, 0.265, 1.55)

## 📱 响应式断点

- **移动端**: < 640px
- **平板**: 640px - 1024px
- **桌面**: > 1024px
- **大屏**: > 1280px

## ♿ 无障碍设计

### 对比度

- **正常文本**: 最小 4.5:1
- **大文本**: 最小 3:1
- **交互元素**: 最小 3:1

### 可访问性

- 所有交互元素支持键盘导航
- 使用语义化HTML标签
- 提供适当的ARIA标签
- 焦点状态明显可见
