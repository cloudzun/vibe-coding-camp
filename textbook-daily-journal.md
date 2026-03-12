# DailyJournal 学习手册
## 第二个项目：做一个支持 Markdown 的日记应用

> **学习阶段**：Week 2（5 次迭代，共约 10–11 小时）  
> **AI 协作等级**：L2 引导（你来写 Prompt，自主决策）  
> **核心收获**：Markdown 渲染、CSS 变量与暗色模式、搜索/过滤、XSS 安全防护、响应式设计

---

## 开始之前

### 你会做出什么

完成这个项目后，你会拥有一个真正好用的个人日记应用：

- 📝 用 Markdown 语法写日记（支持标题、加粗、列表、引用等格式）
- 🌗 一键切换白天/夜晚主题，设置自动保存
- 🔍 全文搜索，快速找到任何一篇日记
- 🏷️ 标签系统，给日记分类整理
- 💾 一键导出所有日记为 JSON 文件，随时备份

### 与第一个项目的区别

| 维度 | MoneyTracker | DailyJournal |
|------|-------------|-------------|
| 数据类型 | 结构化（固定字段） | 半结构化（自由文本） |
| AI 协作 | 照搬模板 Prompt | 自己写 Prompt |
| 界面复杂度 | 单栏 | 三栏（列表+编辑+预览） |
| 第三方库 | Chart.js（图表） | marked.js（Markdown）+ DOMPurify（安全） |
| 重点技巧 | 数据存取 | CSS 变量、主题系统、安全意识 |

**最重要的变化**：从这个项目开始，你需要自己写 Prompt 了。不再有模板，讲师给你方向，你来表达需求。这是从"照做"走向"引导"的关键一步。

### 项目结构

和 MoneyTracker 一样，三文件结构：

```
daily-journal/
├── index.html   ← 三栏布局（侧栏列表 + 编辑区 + 预览区）
├── style.css    ← 含 CSS 变量系统和暗色模式
└── app.js       ← CRUD + Markdown + 搜索 + 导入导出
```

---

## Iteration 1：骨架搭建

**目标**：搭建日记应用的三栏布局，理解"设计驱动开发"的思路。

**预计耗时**：2 小时

### 你将学到

- 先画草图，再写代码的开发节奏
- 三栏布局（CSS Flexbox 实现）
- 自主编写第一个 Prompt

### 1.1 设计先行：先画草图

在碰键盘之前，先拿出纸笔（或 iPad），画出这个应用的页面大概长什么样：

```
提示：一个日记应用通常有这些区域：
- 左边：日记列表（所有日记的标题）
- 中间：编辑区（你在这里写日记）
- 右边：预览区（渲染后的 Markdown 效果）
```

**你的草图要包括**：
1. 三个区域的相对尺寸（哪个宽哪个窄）
2. 每个区域内有什么元素
3. 操作按钮在哪里（新建、删除、主题切换等）

> **为什么先画草图？**  
> 因为你要向 AI 描述布局，如果自己都没想清楚，AI 给的结果会让你不满意，然后在 Prompt 里来回修改，浪费时间。  
> **先想清楚，再一次描述清楚，效率最高。**

### 1.2 分析现有应用，获取灵感

花 5 分钟看几个真实的产品：

- Bear Notes（如果用 Mac）或 Notion 的日记功能
- GitHub 的 README 编辑器（左边写，右边预览）

观察它们：导航在哪？编辑区域多大？预览什么时候出现？

这叫"竞品参考"——好的设计不是凭空想出来的，而是在学习中提炼的。

### 1.3 把草图翻译成 Prompt

现在，把你画的草图用文字描述出来，发给 AI：

**你的 Prompt 要包含**：
- 整体布局（几栏，各占多大比例）
- 每个区域的元素（什么组件、什么功能按钮）
- 技术约束（纯 HTML/CSS/JS，不用框架）
- 初始状态（app.js 只写 console.log，功能后面加）

> **提示**：字段名和 ID 要在 Prompt 里说清楚，比如：
> `列表容器 id="entries-list"`，`编辑区 id="editor"`，`预览区 id="preview"`
> 后面写 JS 时你会用到这些 ID。

**参考 Prompt 结构（自己填充细节）**：

```
你是一个前端开发专家。请帮我创建一个 Markdown 日记应用的初始版本。

布局：
- [描述你的三栏布局方案]
- [左侧栏宽度约 __px，中间和右侧各占剩余宽度的一半]

左侧栏包含：
- [列出你想要的元素]

中间编辑区包含：
- [列出你想要的元素]

右侧预览区包含：
- [列出你想要的元素]

其他要求：
- 纯 HTML + CSS + JS，不使用框架
- 三个文件：index.html、style.css、app.js
- app.js 只写启动日志，功能后面加
- 颜色方案：[你的偏好]

请给出完整的三个文件。
```

### 1.4 验收：比 Iter 1 of MoneyTracker 要求高一点

这次不只是"能看到页面"就算过，你还需要：

- [ ] 页面有三个明显的区域分隔
- [ ] 左侧有"新建日记"按钮
- [ ] 中间有文本编辑区（`<textarea>` 或 `contenteditable`）
- [ ] 右侧有预览区（现在可以是空白）
- [ ] 你能解释这个布局用了什么 CSS 技术（Flexbox？Grid？）

### Iter 1 完成标准

- [ ] 三栏布局在浏览器里正常显示
- [ ] 有明确的分区，视觉上区分清晰
- [ ] 你自己写了 Prompt（不是照抄模板）
- [ ] 你能解释草图 → Prompt → 代码的流程

---

## Iteration 2：数据与交互

**目标**：实现日记的完整 CRUD（创建/读取/编辑/删除），集成 Markdown 渲染引擎。

**预计耗时**：3 小时

### 你将学到

- 半结构化数据的设计（日记有固定字段 + 自由文本内容）
- marked.js 的引入和使用
- 自动保存（定时器 + 内容对比）
- 分离"数据操作"和"界面更新"

### 2.1 设计日记的数据结构

和 MoneyTracker 一样，先想清楚"一篇日记是什么"：

**你来设计**（不要看下面的参考答案，先想 3 分钟）：
- 一篇日记需要存哪些字段？
- 哪些是必须有的（Must），哪些是可以有的（Should）？

---

参考答案：

```javascript
{
  id: "j_1710235200000",          // 唯一 ID（时间戳字符串）
  title: "今天的思考",             // 标题（必填）
  content: "# 今天学了 JS\n...",  // 正文（Markdown 格式，可为空）
  mood: "happy",                  // 心情：happy/neutral/sad（可选）
  tags: ["学习", "编程"],         // 标签数组（可为空数组 []）
  createdAt: "2026-03-12T10:00:00",  // 创建时间（ISO 格式）
  updatedAt: "2026-03-12T14:30:00"   // 最后修改时间
}
```

**注意和 MoneyTracker 的比较**：

| | MoneyTracker | DailyJournal |
|-|-|-|
| 内容类型 | 固定字段（金额是数字） | content 是任意长度的文本 |
| 数组字段 | 无 | tags 是数组 |
| 时间字段 | 一个 date（只有日期） | 两个时间戳（创建 + 更新） |
| 标准格式 | "2026-03-12" | ISO 8601 格式（含时分秒） |

### 2.2 引入 Markdown：marked.js

Markdown 是一种让写作更专注的格式：用简单的符号表达格式，不需要手动点按钮加粗/缩进：

```
Markdown 语法               渲染后的效果
─────────────────────────   ──────────────────
# 一级标题                  大号粗体标题
## 二级标题                 中号粗体标题
**加粗文字**                加粗文字
*斜体*                      斜体字
- 列表项                    · 列表项
> 引用文字                  灰色引用块
`代码`                      代码字体
```

`marked.js` 这个库可以把 Markdown 文本转换为 HTML：

```javascript
// 引入后这样使用：
const markdownText = "# 你好\n\n今天**天气**不错。";
const htmlOutput = marked.parse(markdownText);
// htmlOutput = "<h1>你好</h1>\n<p>今天<strong>天气</strong>不错。</p>"

// 然后把 HTML 放到预览区
previewArea.innerHTML = htmlOutput;  // 但这里有安全问题，下面讲
```

**引入方式**（在 `index.html` 的 `<head>` 里）：

```html
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
```

### 2.3 安全警报：Markdown 里也能藏脚本！

想象这样一篇日记内容：

```
## 今天很开心
阳光明媚 <script>alert('你被攻击了')</script>
```

`marked.js` 把它转为 HTML 后，`<script>` 标签是真实存在的，会被执行！

这是 XSS（跨站脚本）的一种形式。解决方法：引入 `DOMPurify`，在渲染前"清洗"HTML：

```html
<!-- 同时引入这两个库 -->
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/dompurify/dist/purify.min.js"></script>
```

```javascript
// 正确的 Markdown 渲染方式：
function renderMarkdown(content) {
  const rawHtml = marked.parse(content);           // Markdown → HTML
  const cleanHtml = DOMPurify.sanitize(rawHtml);  // 清洗危险代码
  previewArea.innerHTML = cleanHtml;               // 放入页面
}
```

记住这个三步骤，这是处理用户生成 Markdown 内容的标准方式。

### 2.4 让 AI 实现 CRUD 和 Markdown

**你来写 Prompt**。需要涵盖的功能：

1. 左侧日记列表的渲染（每项显示标题、日期、字数简介）
2. 点击列表中的日记 → 右侧编辑区加载内容，预览区同步渲染
3. 点击"新建"→ 创建空日记，焦点移到标题输入框
4. 编辑时实时更新预览区（每次 input 事件触发渲染）
5. 删除功能（有确认对话框）
6. localStorage 持久化（key: `dj-entries`）
7. 使用 marked.js + DOMPurify 渲染 Markdown

> **Prompt 提示**：把当前 index.html 里的主要元素 ID 告诉 AI，这样它知道用选择器找谁。

### 2.5 自动保存：定时器的用法

日记应用必须有自动保存，不能每次都手动点"保存"：

```javascript
// 自动保存：每 3 秒检查一次，如果内容有变化就保存
let lastSavedContent = '';
let autoSaveTimer = null;

editorTextarea.addEventListener('input', function() {
  clearTimeout(autoSaveTimer);  // 取消前一个定时器
  autoSaveTimer = setTimeout(() => {
    const currentContent = this.value;
    if (currentContent !== lastSavedContent) {  // 内容有变化才保存
      saveCurrentEntry();
      lastSavedContent = currentContent;
      showStatusMsg('已自动保存');
    }
  }, 3000);  // 停止输入 3 秒后触发
});
```

这个模式叫 "debounce"（防抖）——在用户停止操作一段时间后，才执行一次操作，防止频繁触发。

### Iter 2 完成标准

- [ ] 能创建、编辑、删除日记，数据持久
- [ ] 编辑器里的 Markdown 在预览区能实时渲染
- [ ] 自动保存 3 秒后触发，状态栏有提示
- [ ] 你能解释为什么必须用 DOMPurify

---

## Iteration 3：体验打磨

**目标**：让应用从"可用"变成"真的好用"——搜索、标签过滤、暗色模式、响应式。

**预计耗时**：2 小时

### 你将学到

- 使用 CSS 变量构建主题系统
- 防抖搜索（输入停止后再触发，不是每一个按键都触发）
- 响应式布局（手机和电脑用不同布局）

### 3.1 CSS 变量主题系统

CSS 变量是实现主题切换的优雅方案。理解它的核心：

```css
/* 在 :root 定义变量（默认为亮色主题） */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --text-primary: #1a1a2e;
  --text-secondary: #64748b;
  --accent: #6366f1;
  --border: #e2e8f0;
}

/* 暗色主题：只需改变这些变量 */
[data-theme="dark"] {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --accent: #818cf8;
  --border: #334155;
}

/* 所有元素使用变量，自动适配两个主题 */
body {
  background: var(--bg-primary);
  color: var(--text-primary);
}

.sidebar {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
}
```

主题切换的 JS 只需要一行：

```javascript
function toggleTheme() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = isDark ? '' : 'dark';
  localStorage.setItem('dj-theme', isDark ? 'light' : 'dark');
}
```

> **你学到了什么**：这是 DRY 原则在 CSS 中的体现。所有颜色不是"硬编码"到每一个 CSS 规则里，而是集中在变量里管理。修改主题只改一处，全局生效。

### 3.2 搜索功能设计

搜索看起来简单，实际上有设计决策：

**搜什么**：标题 + 正文内容（全文搜索）  
**什么时候搜**：不是每按一个键就搜（性能差），而是输入停止 300ms 后才搜（防抖）  
**结果怎么显示**：列表只显示匹配的日记，关键词高亮

搜索的核心算法其实很简单：

```javascript
function searchEntries(keyword) {
  const kw = keyword.toLowerCase().trim();
  if (!kw) {
    renderList(entries);  // 没有关键词，显示全部
    return;
  }
  const results = entries.filter(e =>
    e.title.toLowerCase().includes(kw) ||
    e.content.toLowerCase().includes(kw)
  );
  renderList(results);
}
```

### 3.3 让 AI 实现搜索、标签和暗色模式

这个迭代，**完全由你自己写 Prompt**。需要实现三个功能：

**功能 1：搜索**  
提示：描述搜索框位置、搜索哪些字段、防抖时间、是否高亮关键词。

**功能 2：标签系统**  
提示：描述如何添加标签（逗号分隔输入？标签按钮点击？）、标签在哪里显示、点击标签如何过滤。

**功能 3：暗色模式**  
提示：描述用 CSS 变量管理颜色、切换按钮位置、保存设置到 localStorage、页面加载时恢复设置。

> **L2 引导的关键**：不要一次性把三个功能混在一个 Prompt 里，分三次发给 AI，每次完成一个功能后测试，再进行下一个。这样出了问题好定位。

### 3.4 响应式设计：让手机也能用

用手机开发者工具（F12 → 手机图标）测试你的应用在手机上的样子。

三栏布局在手机上显然不够用，需要适配：

```css
/* 默认是桌面端，三栏 */
.app-layout {
  display: flex;
}

.sidebar { width: 260px; }
.editor  { flex: 1; }
.preview { flex: 1; }

/* 手机端（屏幕宽度 < 768px）：单栏 */
@media (max-width: 768px) {
  .app-layout { flex-direction: column; }
  .sidebar { width: 100%; height: auto; }
  .preview { display: none; }  /* 手机上隐藏预览区 */
}
```

**向 AI 描述你的响应式需求**，让它帮你把 CSS 整理好。

### Iter 3 完成标准

- [ ] 搜索功能可用，有防抖，结果关键词高亮
- [ ] 标签可以添加和过滤
- [ ] 暗色/亮色主题可切换，设置被记住
- [ ] 在手机模拟器中布局正常
- [ ] 你能解释 CSS 变量怎么工作的

---

## Iteration 4：质量提升

**目标**：深化安全防护，做一次完整的多维度 Code Review，处理性能问题。

**预计耗时**：2 小时

### 你将学到

- Markdown 安全的完整实践（为什么 DOMPurify 是必须的）
- 多维度的代码审查
- 从安全/性能/可维护性三个角度评价代码

### 4.1 进阶 Code Review

在 MoneyTracker 里，你让 AI 做了第一次代码审查。那次是让 AI "主导"检查。

这次，你来制定检查清单，再让 AI 按你的清单审查：

**课堂练习（5 分钟，不看任何参考）**：

写出你认为 DailyJournal 的代码应该检查哪些方面。至少写 5 条。

---

完成后，对照下面这个参考清单，补充你漏掉的项目：

```
1. 安全性
   - Markdown 渲染前是否经过 DOMPurify 清洗？
   - 用户输入的标题是否转义了 HTML 特殊字符？
   - 文件导入时是否验证 JSON 格式和必填字段？

2. 性能
   - 搜索时是否用了防抖？
   - 每次更新是否重绘了整个列表，还是只更新变化的部分？
   - localStorage 是每次击键就保存，还是有节流？

3. 可维护性
   - 是否有函数超过 50 行（需要拆分）？
   - 数据操作和 DOM 操作是否分离？
   - 变量命名是否清晰？

4. 边界情况
   - 空日记列表时 UI 是否友好？
   - 超长标题不会破坏布局？
   - 导入的 JSON 如果格式错误怎么处理？
   - 同时有搜索关键词和标签过滤时，结果正确吗？

5. 用户体验
   - 切换日记时有没有未保存的提示？
   - 删除操作有没有确认步骤？
   - 操作后有没有清楚的状态反馈？
```

**把你的最终清单发给 AI，让它按清单审查代码**：

```
请按以下清单审查 app.js 和 style.css：
[粘贴你的清单]

对于每个问题，请指出：
1. 具体是哪个函数/哪一行
2. 问题有多严重（严重/中等/轻微）
3. 修复建议

以下是完整代码：
[粘贴代码]
```

### 4.2 根据审查结果分级处理

不是所有问题都要立刻修，学会做优先级判断：

| 分级 | 标准 | 处理方式 |
|------|------|---------|
| 🔴 必须修 | 数据会丢失、有安全漏洞 | 这个迭代内修完 |
| 🟡 最好修 | 影响用户体验 | 在 Iter 5 修 |
| 🟢 暂不修 | 性能优化、代码整洁 | 记录到技术债备忘录 |

> **工程思维**：这就是"技术债（Tech Debt）"的管理。专业团队不追求代码完美，而是在"够好"和"够快"之间做平衡，同时记录下暂时不修的问题，防止它们被遗忘。

### 4.3 处理重点安全问题

如果 Code Review 发现 Markdown 渲染没经过 DOMPurify，立刻修复这个：

```javascript
// ❌ 危险：直接注入 Markdown 渲染的 HTML
previewPanel.innerHTML = marked.parse(content);

// ✅ 安全：经过 DOMPurify 清洗
previewPanel.innerHTML = DOMPurify.sanitize(marked.parse(content));
```

然后测试：在日记内容里写 `<script>alert('xss')</script>`，保存后查看预览区——不应该弹出对话框。

### Iter 4 完成标准

- [ ] Markdown 渲染一定经过 DOMPurify
- [ ] 完成了多维度 Code Review，处理了所有🔴级问题
- [ ] 你能解释"技术债"的概念是什么
- [ ] 你能说出 DOMPurify 具体解决了什么问题

---

## Iteration 5：产品完善

**目标**：加入数据导入/导出让用户能备份数据，加入字数统计，完成最终版本备份。

**预计耗时**：1 小时

### 你将学到

- 数据序列化（把对象变成文件，再从文件还原为对象）
- 文件下载（纯前端实现，不需要服务器）
- 字数统计（中文/英文分别处理）

### 5.1 为什么需要导入/导出

`localStorage` 是方便的，但它有隐患：

- 用户清理浏览器缓存 → **所有日记消失**
- 换一台电脑 → **数据没法带走**
- 浏览器出问题 → **数据可能损坏**

导出功能让用户把数据保存成一个独立的文件，这样不管浏览器怎么变，日记都安全。

**这就是"数据备份"的本质**：不依赖单一存储，有冗余副本。

### 5.2 纯前端实现文件下载

不需要服务器就能让用户下载文件：

```javascript
function exportAllEntries() {
  const data = {
    exportedAt: new Date().toISOString(),
    version: "1.0",
    entries: entries  // 你的日记数组
  };
  
  const json = JSON.stringify(data, null, 2);  // 第三个参数 2 让 JSON 格式化有缩进
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `daily-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  
  URL.revokeObjectURL(url);  // 用完释放内存
  showStatusMsg(`已导出 ${entries.length} 篇日记`);
}
```

### 5.3 导入功能

导入时必须验证文件格式，防止用户误传了一个不相关的文件：

```javascript
function importEntries(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      // 验证格式
      if (!data.entries || !Array.isArray(data.entries)) {
        alert('文件格式不正确，请选择从本应用导出的 JSON 文件');
        return;
      }
      
      // 过滤掉格式不对的条目
      const validEntries = data.entries.filter(e =>
        e.id && e.title && typeof e.content === 'string'
      );
      
      const duplicate = validEntries.filter(e => 
        entries.some(existing => existing.id === e.id)
      );
      
      if (duplicate.length > 0) {
        const ok = confirm(`有 ${duplicate.length} 条日记与现有数据重复，是否覆盖？`);
        if (!ok) return;
      }
      
      // 合并数据（重复的覆盖，新的添加）
      validEntries.forEach(newEntry => {
        const idx = entries.findIndex(e => e.id === newEntry.id);
        if (idx >= 0) entries[idx] = newEntry;
        else entries.push(newEntry);
      });
      
      saveToStorage();
      renderList();
      showStatusMsg(`成功导入 ${validEntries.length} 篇日记`);
    } catch {
      alert('文件解析失败，请确保是有效的 JSON 文件');
    }
  };
  reader.readAsText(file);
}
```

**你来写 Prompt**：把上面这两个功能（导出 + 导入）的逻辑，用你自己的语言描述给 AI，让它整合进你的 app.js。

### 5.4 字数统计

在编辑器底部的状态栏显示字数，中英文分别统计：

```javascript
function countWords(text) {
  const chinese = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const english = (text.match(/\b[a-zA-Z]+\b/g) || []).length;
  return { chinese, english, total: chinese + english };
}

// 实时更新
editor.addEventListener('input', function() {
  const { chinese, english } = countWords(this.value);
  statusBar.textContent = `中文 ${chinese} 字 · 英文 ${english} 词`;
});
```

### Iter 5 完成标准

- [ ] 能导出所有日记为 JSON 文件
- [ ] 能从 JSON 文件导入（有格式验证和重复处理）
- [ ] 状态栏有字数统计
- [ ] 完成最终版本文件夹备份
- [ ] 你能解释"序列化"和"反序列化"是什么

---

## 整个项目的总结

完成 DailyJournal 意味着你在 MoneyTracker 的基础上，又掌握了一套新工具：

### 新增技术清单

| 技术 | 在哪用到 | 你学到了什么 |
|------|---------|------------|
| Markdown 渲染 | Iter 2 | marked.js 的使用，parse 的概念 |
| DOMPurify | Iter 2/4 | XSS 防护的实践做法 |
| CSS 变量主题 | Iter 3 | 主题系统设计，DRY 在 CSS 中的应用 |
| 防抖（Debounce） | Iter 2/3 | 性能与体验的平衡 |
| 响应式布局 | Iter 3 | `@media` 查询，移动端适配 |
| 多维度 Code Review | Iter 4 | 系统性审查代码质量 |
| 文件导入/导出 | Iter 5 | Blob、FileReader、数据序列化 |

### 升级的工程思维

- ✅ **设计先行**：先草图再 Prompt，比先 Prompt 再抱怨效率高
- ✅ **主题系统设计**：不硬编码颜色，用变量统一管理
- ✅ **安全意识**：Markdown 渲染必须过 DOMPurify
- ✅ **技术债管理**：Code Review 后分级处理，不追求完美
- ✅ **数据备份意识**：localStorage 不可靠，必须提供导出功能

---

## 下一步

DailyJournal 教了你管理**非结构化的文本内容**。

第三款应用 TodoFlow（待办清单）会教你目前最难的挑战：

- **状态机设计**：任务有多个状态，切换有规则
- **拖拽 API**：用原生 HTML5 实现任务拖拽排序
- **组件化思维**：代码从单文件走向多模块
- **无障碍设计**：让键盘用户和屏幕阅读器用户也能用你的应用

AI 协作等级也升到 L3"驾驭"——你不只是描述需求，还要设计方案，审查 AI 的实现，纠正错误。

准备好迎接最有挑战的一个项目了吗？
