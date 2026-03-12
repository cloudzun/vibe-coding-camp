# 讲师备注 — TodoFlow Iteration 2：三状态 + 看板 + 编辑面板

> **预计课堂时间**：3 小时

---

## 🎯 核心教学目标

1. **MVC 思想**：相同的数据（tasks），不同的视图（列表/看板）
2. **状态机实践**：三状态循环切换，约束合理
3. **侧滑面板模式**：比弹窗更流畅的交互范式

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| 讲解 MVC 概念（白板示意）| 10 分钟 |
| Prompt 2-1：三状态 | 30 分钟 |
| Prompt 2-2：看板 | 35 分钟 |
| Prompt 2-3：编辑面板 | 40 分钟 |
| 验收 | 15 分钟 |
| 讨论：列表 vs 看板的适用场景 | 10 分钟 |

---

## 💡 教学要点

### MVC 概念点

> "看板视图和列表视图显示的是同一份 tasks 数组。数据只有一份（Model），界面有两种（View）。当 tasks 改变时，两种视图都要更新。这就是为什么 `renderAll()` 同时调用 `renderTaskList()` 和 `renderBoardView()`。"

### 状态循环设计

```javascript
// 用对象表达状态转换规则，比 if-else 清晰
const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
task.status = cycle[task.status] || 'todo';
```

> "把规则写成数据（对象），而不是嵌套 if。如果以后要改规则（比如跳过 in_progress），只改这一行。"

---

## ⚠️ 常见踩坑

| 踩坑 | 解决 |
|------|------|
| 看板视图切换后数据不同步 | `renderAll()` 同时更新两个视图 |
| 编辑面板的状态按钮不联动 | 用 `.active` 类管理选中状态，保存时读 `.active` 元素的 `dataset` |
| 点卡片触发了 checkbox | `onclick="event.stopPropagation()"` 阻止冒泡 |
