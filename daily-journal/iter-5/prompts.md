# Prompts — DailyJournal Iteration 5：安全 + 导入导出 + 字数统计

> **AI 协作等级**：L2（学员独立设计 Prompt）  
> **预计耗时**：2.5 小时

---

## Prompt 5-1：DOMPurify XSS 防护

**发送给 AI 的内容**：
```
我的日记本 Markdown 预览有 XSS 安全问题：
当前代码是 previewEl.innerHTML = marked.parse(content);
如果用户在日记里写 <script>alert('xss')</script>，会真的执行脚本。

请帮我修复这个安全问题：
1. 在 index.html 引入 DOMPurify CDN：
   https://cdn.jsdelivr.net/npm/dompurify/dist/purify.min.js
2. 修改 renderPreview() 函数：
   改为 previewEl.innerHTML = DOMPurify.sanitize(marked.parse(content));
3. 解释一下为什么 marked.parse() 本身不能防止 XSS？

[粘贴当前 index.html 和 app.js 的 renderPreview 函数]
```

---

## Prompt 5-2：字数统计

**发送给 AI 的内容**：
```
请在日记编辑区的工具栏添加一个字数统计显示：

需求：
1. index.html 的 .toolbar-actions 里加一个 <span id="word-count"> 元素
2. 打开任意日记时，显示当前正文的字数
3. 在正文 textarea 中输入时，实时更新字数
4. 字数统计方式：将内容去掉空格后，每个字符计为 1 字（对中文友好）
5. 样式：颜色比按钮浅，字体小一点（不要太突出）

[粘贴当前 index.html、style.css、app.js]
```

---

## Prompt 5-3：JSON 导出与导入

**发送给 AI 的内容**：
```
请帮我实现日记数据的备份功能（JSON 导出和导入）：

导出功能：
1. 侧边栏底部加一个"📤 导出"按钮
2. 点击后，将所有日记序列化为 JSON
3. 通过 Blob + URL.createObjectURL + 动态 <a> 触发下载
4. 文件名格式：journal-2024-01-15.json（含今天日期）

导入功能：
1. 侧边栏底部加一个"📥 导入"按钮（实际是 label + 隐藏的 <input type="file">）
2. 用户选择文件后，用 FileReader 读取
3. 解析 JSON，将新日记合并进现有数据（以 id 为键，已存在的 id 不覆盖）
4. 导入后重新渲染日记列表，显示"已导入 N 篇 ✓"

安全校验：
- 导入时检查文件是否是合法 JSON（用 try/catch）
- 导入时检查根节点是否是数组

[粘贴当前 index.html、style.css、app.js]
```
