# 讲师备注 — DailyJournal Iteration 5：安全 + 导入导出 + 字数统计

> **预计课堂时间**：2.5 小时

---

## 🎯 本轮核心教学目标

1. **前端安全意识**：`innerHTML = ...` 是 XSS 的根源，DOMPurify 是最简单的修复
2. **Blob + FileReader**：浏览器原生的文件读写 API
3. **数据完整性**：导入时的合并策略（以 id 去重）

---

## ⏱️ 时间分配建议

| 环节 | 时间 |
|------|------|
| XSS 概念演示（注入攻击现场直播）| 15 分钟 |
| Prompt 5-1：DOMPurify 修复 | 20 分钟 |
| XSS 验证（T01/T02 测试）| 10 分钟 |
| Prompt 5-2：字数统计 | 15 分钟 |
| Prompt 5-3：导出/导入 | 35 分钟 |
| 验收 + 总结 | 15 分钟 |

---

## 💡 教学要点

### XSS 现场演示（先演示问题，再修复）

> "先不用 DOMPurify，在 Markdown 输入框里写：`<img src=x onerror=alert('你好！我是XSS')>`，然后点预览……"

观察弹窗出现后：

> "这还只是弹个窗。真实攻击者可以把你的 localStorage 里的数据（包括所有日记）偷走。"

修复后：

> "现在加上 `DOMPurify.sanitize()`，输入一样的内容——什么都不发生了。DOMPurify 把危险的 HTML 属性移除了，但保留了正常的 Markdown 渲染。"

### Blob + URL.createObjectURL 解释

```javascript
// 三步完成纯前端文件下载
const blob = new Blob([json], { type: 'application/json' });
const url  = URL.createObjectURL(blob);   // 生成临时浏览器内部 URL
const a    = document.createElement('a');
a.href     = url;
a.download = 'filename.json';
a.click();                                // 模拟用户点击下载链接
URL.revokeObjectURL(url);                 // 释放内存
```

---

## ⚠️ 常见踩坑点

| 踩坑 | 解决 |
|------|------|
| DOMPurify 加了但还是有 XSS | 检查 `<script>` 引入顺序：DOMPurify 要在 app.js 之前 |
| 导入后列表没更新 | 确认 `importEntries()` 里调用了 `renderEntryList()` |
| 导入同一文件产生重复 | 检查 id 去重逻辑：用 `Set` 存现有 id，过滤重复 |
| 字数统计打开日记时是 0 | 确认 `openEntry()` 里调用了 `updateWordCount()` |

---

## 📝 DailyJournal 完成总结

> "五轮下来，我们的日记本从最基础的两栏布局，逐步加上了 Markdown 渲染、深色模式、搜索标签、安全防护和数据备份。每个新功能都只需要一个 Prompt——这就是 Vibe Coding 的威力。"
