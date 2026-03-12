# Prompts — DailyJournal Iteration 2：CRUD + Markdown 预览

> **AI 协作等级**：L1~L2  
> **预计耗时**：2.5 小时

---

## Prompt 2-1：实现日记 CRUD 数据层

**发送给 AI 的内容**：
```
请帮我在 app.js 中实现日记的增删改查功能：

数据结构（每条日记）：
{
  id:        'journal_' + Date.now(),  // 唯一 ID
  title:     '',                        // 标题
  content:   '',                        // 正文（Markdown）
  date:      'YYYY-MM-DD',             // 日期
  updatedAt: Date.now(),               // 最后更新时间戳
}

功能需求：
1. loadEntries() — 从 localStorage 加载日记列表
2. saveEntries() — 把数组保存到 localStorage（键名 'journal-entries'）
3. createNewEntry() — 创建新日记，插入数组最前面，自动打开编辑
4. saveActiveEntry() — 把编辑区内容保存到当前选中的日记
5. deleteActiveEntry() — 删除当前日记，切回空状态
6. openEntry(id) — 把指定日记的数据加载到编辑区
7. renderEntryList() — 渲染左侧日记列表（遍历 entries 生成 <li>）

页面上已有：
- btn-new（新建日记按钮）
- btn-save（保存按钮）
- btn-delete（删除按钮）
- entry-list（日记列表 ul）
- entry-title、entry-content、entry-date（编辑区输入）
- empty-state、editor-area（空状态和编辑区 div）
```

---

## Prompt 2-2：集成 marked.js 实现 Markdown 预览

**发送给 AI 的内容**：
```
请帮我实现"预览" Tab 的 Markdown 渲染：

需求：
1. index.html 中引入 marked.js（CDN：https://cdn.jsdelivr.net/npm/marked/marked.min.js）
2. 在 app.js 里写 renderPreview() 函数：
   - 取 textarea 的内容
   - 用 marked.parse(content) 转为 HTML
   - 把 HTML 写入 id="preview-content" 的 div
3. 切换到"预览" Tab 时自动调用 renderPreview()
4. 如果 textarea 为空，预览区显示灰色提示文字

style.css 中已有 .markdown-body 类，请在 preview-content 上使用该类。

[粘贴当前 index.html 和 app.js]
```

---

## Prompt 2-3（选做）：自动保存

**发送给 AI 的内容**：
```
请帮我添加自动保存功能：
- 当用户停止输入 2 秒后（debounce），自动保存当前日记
- 自动保存时不需要用户点任何按钮
- 自动保存后在工具栏显示"已自动保存"（2 秒后消失）

请使用 setTimeout + clearTimeout 实现 debounce，不要使用任何外部库。
```
