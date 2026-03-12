# 讲师备注 — DailyJournal Iteration 3：暗黑模式

> **预计课堂时间**：1.5 小时

---

## 🎯 本轮核心教学目标

1. **CSS 自定义属性（设计令牌）**：一个变量改一种颜色，全局生效
2. **主题切换的正确模式**：`data-theme` attribute vs 多个 CSS class
3. **防止主题闪烁**：`initTheme()` 为什么要在最早时机执行

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| 讲解 CSS 变量概念，对比"人工替换"的笨方法 | 10 分钟 |
| Prompt 3-1，颜色变量化 | 20 分钟 |
| Prompt 3-2，暗色主题值 | 15 分钟 |
| Prompt 3-3，切换按钮 JS | 20 分钟 |
| 演示主题切换 + 刷新后的持久化 | 5 分钟 |

---

## 💡 "啊哈时刻"设计

### 为什么 CSS 变量优于多个主题 class？

给学员看两种方案的代码量对比：

**方案 A（暴力替换）**：
```css
/* 需要写几十条 */
.dark-mode .sidebar     { background: #0f3460; }
.dark-mode .main-panel  { background: #16213e; }
.dark-mode h1           { color: #93d2f3; }
/* ... */
```

**方案 B（CSS 变量）**：
```css
/* 只需要在两个地方各写一次 */
:root { --bg-sidebar: #f0f2f5; }
[data-theme="dark"] { --bg-sidebar: #0f3460; }
/* .sidebar { background: var(--bg-sidebar); } — 这行只写一次！ */
```

> "CSS 变量是专门为'设计令牌'（Design Token）设计的。这正是 Figma 里'颜色样式'背后的技术基础。"

---

## ⚠️ 常见踩坑点

| 踩坑 | 解决 |
|------|------|
| 切换后某些元素没变色 | 检查是否有遗漏的硬编码颜色（用 DevTools 搜索） |
| 切换有明显白屏闪烁 | `initTheme()` 要在 DOMContentLoaded 最早执行（或直接在 `<head>` 里用 `<script>` 同步执行） |
| textarea 暗色模式下是白色 | `background: var(--bg-surface)` 漏加了 |
| date input 在暗色下还是白底 | 浏览器原生控件难以完全控制，可以告知学员这是浏览器限制 |

---

## 📝 与下一轮的衔接

> "暗黑模式解决了'看起来好'的问题。下一轮解决'找起来快'的问题：搜索框 + 标签系统。"
