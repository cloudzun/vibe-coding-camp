# Prompts — DailyJournal Iteration 4：搜索 + 标签

> **AI 协作等级**：L2（学员独立设计 Prompt）  
> **预计耗时**：2.5 小时

---

## Prompt 4-1：搜索框（Debounce）

**发送给 AI 的内容**：
```
请帮我在日记本侧边栏的日记列表上方添加一个搜索框：

需求：
1. index.html 的侧边栏 header 里，"新建日记"按钮下方加一个 <input type="text"> 搜索框
2. 搜索框功能：用户输入后，实时过滤左侧日记列表，只显示标题或正文包含关键词的日记
3. 必须使用 Debounce：用户停止输入 300 毫秒后才执行搜索，不要每次 input 事件都渲染
4. 清空搜索框后，显示全部日记

Debounce 实现要求：
- 用 setTimeout + clearTimeout 实现
- 定义一个 searchDebounceTimer 变量存储定时器 ID
- 每次 input 事件先 clearTimeout(searchDebounceTimer)，然后重新 setTimeout

[粘贴当前 index.html 和 app.js]
```

---

## Prompt 4-2：标签系统

**发送给 AI 的内容**：
```
请帮我添加标签功能：

编辑区的标签输入（index.html 和 app.js）：
1. 日期选择器下方，加一个标签区：左边显示已添加的标签，右边是标签输入框
2. 在标签输入框输入文字后按 Enter，将该标签添加到当前日记
3. 每个标签显示为一个气泡（带 × 删除按钮），点 × 移除该标签
4. 标签存储在日记的 tags 数组字段中（如 tags: ['工作', '想法']）
5. 保存日记时，tags 数组一并保存

侧边栏标签筛选栏（index.html 和 app.js）：
1. 在日记列表上方（搜索框下方），显示所有出现过的标签
2. 点击一个标签，日记列表只显示包含该标签的日记
3. 有一个"全部"按钮，点击显示所有日记
4. 当前激活的筛选标签有视觉高亮

[粘贴当前 index.html、style.css、app.js]
```

---

## Prompt 4-3：标签样式

**发送给 AI 的内容**：
```
请帮我设计标签相关的 CSS：

1. 编辑区标签气泡（.tag-badge）：
   - 圆角蓝色背景（使用 var(--primary) 的低透明度版本）
   - 有 × 删除按钮，鼠标悬停时变红色
   
2. 侧边栏筛选标签（.tag-filter-chip）：
   - 小圆角按钮，默认灰色边框
   - 激活状态：蓝色背景白色文字
   
3. 日记列表项中的标签预览（.entry-tag-chip）：
   - 非常小的标签气泡（font-size: 0.7rem）
   - 淡蓝色背景

以上样式需要在亮色和暗色主题下都好看（使用 CSS 变量）。
```
