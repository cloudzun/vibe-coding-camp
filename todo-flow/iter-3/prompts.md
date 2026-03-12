# TodoFlow iter-3 — 提示词记录

## Prompt 1：原生拖拽排序

```
我有一个任务列表应用，现在想在列表视图里实现拖拽排序功能。
请用原生 HTML5 Drag and Drop API 实现（不用任何第三方库）。

需求：
- 每张 task-card 有 draggable="true"
- 拖拽时卡片半透明（opacity: 0.4），轻微旋转表示正在被抓取
- 鼠标悬停在目标卡片上时，目标卡片顶部显示蓝色边框指示线
- 松手后按照拖入位置重新排列 tasks 数组，更新 order 字段并持久化到 localStorage
- 松手后清除所有拖拽相关 CSS 类

相关函数：handleDragStart, handleDragEnd, handleDragOverCard, handleDropOnCard
数据结构：tasks 数组，每个 task 有 id 和 order 字段
```

**期望结果：** 拖拽函数 + 配套 CSS `.dragging` `.drag-over` 样式

---

## Prompt 2：键盘快捷键系统

```
在 TodoFlow 应用中添加键盘快捷键支持。

快捷键列表：
- N：聚焦任务输入框（新建任务）
- /：聚焦搜索框
- ↑ / ↓：在过滤后的任务列表中上下移动选中高亮
- Enter：打开当前选中任务的编辑面板
- D：切换选中任务的完成状态（done ↔ todo）
- ?：显示/隐藏快捷键帮助覆盖层
- Esc：关闭面板 / 取消选中

注意事项：
- 当焦点在 INPUT / TEXTAREA / SELECT 中时，字母快捷键不触发
- 编辑面板打开时，只有 Esc 有效
- ↑↓ 需要跟踪 selectedIndex 变量，对应 getFilteredTasks() 的结果顺序
- 选中的 task-card 加上 .selected 类（蓝色边框高亮）

另外为 ⌨️ 按钮创建一个帮助覆盖层（模态弹窗），用表格lista 所有快捷键。
```

**期望结果：** `bindKeyboard()` 函数 + shortcuts 帮助面板 HTML/CSS

---

## Prompt 3：过滤栏 + 任务动画

```
为 TodoFlow 添加组合过滤功能和微动画：

1. 过滤栏（filter-bar）
   - 两组筛选按钮：优先级（全部/高/中/低）和状态（全部/待办/进行中/已完成）
   - 两组过滤条件可以同时生效（AND 逻辑）
   - 搜索框的文字过滤也要同时参与（三者 AND）
   - 当前激活的过滤按钮加 .active 类（accent 背景色）
   - 切换过滤时重置 selectedIndex = -1

2. 微动画
   - 新建任务：slideIn（从上方淡入）
   - 删除任务：先播放 slideOut 动画，200ms 后再从数组删除并重渲染
   - 编辑面板从右侧滑入（slideInRight）

已有函数：getFilteredTasks()，setPriorityFilter()，setStatusFilter()
请给出 CSS @keyframes 和对应的类，以及 deleteTask() 的异步删除写法。
```

**期望结果：** filter-bar HTML/CSS + 动画 CSS + deleteTask 带 removing 类的实现
