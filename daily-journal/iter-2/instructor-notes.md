# 讲师备注 — DailyJournal Iteration 2：CRUD + Markdown 预览

> **预计课堂时间**：2.5 小时

---

## 🎯 本轮核心教学目标

1. **数据与 UI 的分离**：`entries` 数组是真相，`renderEntryList()` 是反映
2. **第一次使用外部库**：引入 CDN，一行 `marked.parse(content)` 解锁 Markdown
3. **状态管理**：`activeId` 变量——"谁在被编辑"这个状态放哪儿？

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| 讲解"数据驱动 UI"概念 | 10 分钟 |
| Prompt 2-1，CRUD 数据层 | 40 分钟 |
| 调试：保存/加载/删除 | 15 分钟 |
| Prompt 2-2，Markdown 预览 | 20 分钟 |
| 用 Markdown 写一篇日记演示 | 10 分钟 |

---

## 💡 教学要点

### "数据驱动 UI"的本质

引导学员养成这个思维习惯：
> "不要直接操作 DOM 来改变列表内容。先修改 `entries` 数组，再调用 `renderEntryList()` 重新渲染。"

#### 错误示范（直接操作 DOM）：
```javascript
list.appendChild(newItem); // ❌
```

#### 正确示范（修改数据，重新渲染）：
```javascript
entries.unshift(newEntry);  // 修改数据
renderEntryList();          // 让数据"投影"到 UI
```

---

## ⚠️ 常见踩坑点

| 踩坑 | 解决 |
|------|------|
| 保存后列表标题没更新 | 检查 `saveActiveEntry()` 里是否调用了 `renderEntryList()` |
| 预览 Tab 显示原始 Markdown 文字，没有渲染 | 检查 `renderPreview()` 是否被调用，以及 marked.js CDN 是否正确加载 |
| 切换日记时，旧内容残留 | `openEntry()` 里要重新赋值 `entry-title`、`entry-content`、`entry-date` |

---

## 📝 与下一轮的衔接

> "Markdown 预览有了，但这个白色页面一直白着，眼睛累。下一轮，我们加暗黑模式——学完你就知道为什么所有大产品都有暗黑模式了。"
