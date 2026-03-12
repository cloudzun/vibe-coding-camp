# 讲师备注 — DailyJournal Iteration 1：两栏布局骨架

> **预计课堂时间**：1.5 小时

---

## 🎯 本轮核心教学目标

1. **从单栏到双栏**：`display: flex; height: 100vh` 这两行的强大
2. **HTML 语义化**：`<aside>` vs `<main>` 的含义
3. **CSS 布局思维**：容器撑满，子项分配空间（`flex: 1`）

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| 参考优秀日记应用布局（Notion/Bear/Day One）| 10 分钟 |
| 发 Prompt 1-1，生成 HTML 骨架 | 25 分钟 |
| 发 Prompt 1-2，完善侧边栏样式 | 20 分钟 |
| 发 Prompt 1-3，Tab 切换 | 15 分钟 |
| 验收清单，Q&A | 10 分钟 |

---

## 💡 教学要点

### 两栏布局的魔法两行

在 CSS 里这两行创造了"两栏布局"的骨架：
```css
.app-layout { display: flex; height: 100vh; }
.sidebar    { width: 260px; flex-shrink: 0; } /* 固定宽度 */
.main-panel { flex: 1; }                       /* 占满剩余 */
```

让学员看看删掉 `flex-shrink: 0` 会发生什么——侧边栏会被压缩！

---

## ⚠️ 常见踩坑点

| 踩坑 | 解决 |
|------|------|
| 页面出现整体滚动条 | 检查 `body { overflow: hidden; }`，以及两栏是否有 `height: 100%` |
| 侧边栏被内容撑开 | 需要 `flex-shrink: 0` 或固定 `width` |
| Tab 切换：两个面板都显示 | 初始化时确保只有"编辑"面板可见 |

---

## 📝 与下一轮的衔接

> "骨架建好了。下一步，让这个日记本真正能用：新建、保存、删除日记，用 Markdown 写内容。"
