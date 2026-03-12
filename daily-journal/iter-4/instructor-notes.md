# 讲师备注 — DailyJournal Iteration 4：搜索 + 标签

> **预计课堂时间**：2.5 小时

---

## 🎯 本轮核心教学目标

1. **Debounce 节流模式**：性能优化不总是提速，有时是"少做"
2. **标签作为数据**：`tags: string[]` 如何改变数据结构设计
3. **多维筛选的组合逻辑**：搜索 AND 标签 = 两个 filter() 的组合

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| 讲解 Debounce 概念（类比：等人说完话再回应）| 10 分钟 |
| Prompt 4-1，搜索 + Debounce | 30 分钟 |
| Debounce 验证（DevTools）| 10 分钟 |
| Prompt 4-2，标签系统 | 35 分钟 |
| Prompt 4-3，标签样式 | 15 分钟 |
| 验收 + 讨论 | 10 分钟 |

---

## 💡 教学要点

### Debounce 的类比

> "想象你在餐厅点餐，服务员没有在你每说一个字就跑回厨房——他等你把整个订单说完了才去。这就是 Debounce。"

代码演示：
```javascript
// 没有 Debounce（每次输入都执行）:
input.addEventListener('input', function() {
  renderEntryList(); // 输入 10 个字就执行 10 次
});

// 有 Debounce（停止输入后才执行）:
let timer;
input.addEventListener('input', function() {
  clearTimeout(timer);
  timer = setTimeout(function() {
    renderEntryList(); // 只执行 1 次
  }, 300);
});
```

### 标签影响数据模型

> "我们第一次遇到了'数组里存数组'的数据结构。`entries` 里的每个 `entry` 有一个 `tags` 数组。"

---

## ⚠️ 常见踩坑点

| 踩坑 | 解决 |
|------|------|
| 搜索中文时过滤无效 | 确认用 `toLowerCase()`（中文不区分大小写时无影响，但英文搜索会有效）|
| 标签输入 Enter 触发页面刷新 | `e.preventDefault()` 阻止默认行为 |
| 删除标签后筛选栏没有更新 | `removeTagFromActive()` 里要调用 `renderTagFilterBar()` |
| 标签筛选 + 搜索不能同时生效 | `getFilteredEntries()` 里需要两个条件都检查 |

---

## 📝 与下一轮的衔接

> "搜索和标签都有了。最后一轮，我们解决两个重要问题：安全（XSS 防护）和备份（JSON导出/导入）。"
