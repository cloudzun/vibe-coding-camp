# TodoFlow iter-3 — 讲师笔记

## 教学目标

本次迭代让学员亲手实现三个实用特性：
1. **原生 Drag & Drop API** — 不借助任何库完成拖拽交互
2. **键盘快捷键系统** — 理解事件过滤与焦点管理
3. **组合过滤** — 理解多条件 AND 逻辑与状态驱动渲染

---

## 核心概念讲解

### 1. 拖拽的"四幕剧"

用戏剧节奏类比 Drag & Drop 的四个事件，帮助学员记忆：

| 幕 | 事件 | 角色 | 做什么 |
|---|---|---|---|
| 第一幕 | `dragstart` | 被抓的元素 | 设置数据、加半透明 |
| 第二幕 | `dragover` | 目标元素 | `preventDefault()` 允许放下 |
| 第三幕 | `drop` | 目标元素 | 读取数据、执行重排 |
| 第四幕 | `dragend` | 被抓的元素 | 清理 CSS 类 |

> 重点：`dragover` 必须 `preventDefault()`，否则 `drop` 事件永远不会触发。这是初学者最常踩的坑。

```js
// 最简示例
element.addEventListener('dragover', e => e.preventDefault());
element.addEventListener('drop', e => {
  e.preventDefault();
  const data = e.dataTransfer.getData('text/plain');
  // ... 重排逻辑
});
```

---

### 2. 键盘快捷键的"守门员"模式

快捷键事件监听要做好**过滤**，否则用户在输入框打字时会意外触发。

```js
document.addEventListener('keydown', e => {
  const inInput = ['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName);
  if (inInput) return;  // ← 守门员

  switch (e.key) {
    case 'n': focusAddInput(); break;
    // ...
  }
});
```

教学要点：
- `e.key` vs `e.code` 的区别（`e.key` 更友好，跟语言无关）
- `e.preventDefault()` 用于阻止默认行为（例如 `/` 在 Firefox 会触发快速查找）
- 焦点管理：`selectedIndex` 驱动渲染，不直接操作 DOM

---

### 3. 多条件过滤的 AND 链

```js
function getFilteredTasks() {
  return tasks.filter(t => {
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchStatus   = statusFilter   === 'all' || t.status   === statusFilter;
    const matchSearch   = !searchQuery   || t.title.toLowerCase().includes(searchQuery);
    return matchPriority && matchStatus && matchSearch;  // 三重 AND
  });
}
```

> 核心模式："全部"选项等价于 `true`，其他选项等价于精确匹配。多个条件 AND 连接。
> 
> 这个模式在电商筛选、后台管理系统里极其常见，一定要掌握。

---

## 课堂节奏建议

| 阶段 | 时间 | 内容 |
|------|------|------|
| 讲解拖拽原理 | 15 min | 四幕剧 + 最小 demo 现场演示 |
| 学员实现拖拽 | 20 min | starter → Prompt 1 → 验收 |
| 讲解快捷键 | 10 min | 守门员模式 + selectedIndex 概念 |
| 学员实现快捷键 | 20 min | Prompt 2 → 测试 N / ↑↓ / Esc |
| 过滤栏 + 动画 | 25 min | Prompt 3 → 组合过滤演示 |
| 回顾总结 | 10 min | 三个特性的共同模式：事件 → 状态 → 渲染 |

---

## 常见问题预警

1. **拖拽不触发 drop** → 忘记在 `dragover` 里 `e.preventDefault()`
2. **拖到自己身上位置乱** → `handleDropOnCard` 里要先判断 `dragSrcId === targetId` 直接 return
3. **字母键在输入框触发** → 忘记 `inInput` 守门员检查
4. **删除动画后列表闪烁** → `removeItem` 必须在动画结束后再修改数组（用 `setTimeout`）
5. **看板拖拽不生效** → 列需要监听 `dragover` 而非只监听 `drop`（否则 `dropEffect` 不对）

---

## 设计思路延伸

拖拽排序有两种主流方案：
- **原生 HTML5 Drag & Drop**（本课方案）：零依赖，兼容性好，但移动端不支持
- **Pointer Events API**：移动端友好，但代码更复杂

实际产品（如 Notion、Linear、Trello）通常用 `@dnd-kit` 或 `SortableJS` 等库，
但理解原生 API 能帮助学员在遇到问题时更快定位根因。
