# 公共基础手册
## Vibe Coding 独立开发者实操营 — 通用知识篇

> **适用对象**：所有参加 Vibe Coding 实操营的同学  
> **阅读时机**：开营之前，或遇到不懂的概念随时查阅  
> **阅读时长**：第一次通读约 60–90 分钟；之后当字典用

---

## 写在前面：这本手册是干什么的

在整个课程里，你会做三款真实的网页应用：记账本、日记本、待办清单。

每款应用教的技术侧重点不同，但它们都**共用一套地基**——就是这本手册里的内容。

你不需要把这本书背下来。**先快速浏览一遍，建立大概印象；遇到不懂的时候再回来查。**

---

## 第一章　认识 Vibe Coding

### 1.1 Vibe Coding 是什么

Vibe Coding 的核心思想只有一句话：

> **你来做产品经理，AI 来写代码。**

你用自然语言描述你想要什么，AI 帮你把它变成可以运行的代码，然后你来验收、调整、提要求，再让 AI 改。就这样反复几轮，一个应用就做出来了。

这不是魔法。它本质上是一种**人机协作的开发方法**——你贡献想法、判断和品味，AI 贡献代码生成速度和技术知识。

### 1.2 你在这个过程中扮演什么角色

| 你负责 | AI 负责 |
|--------|---------|
| 想清楚做什么（需求） | 把需求翻译成代码 |
| 判断结果好不好（验收） | 快速生成代码草稿 |
| 提出改进意见（迭代） | 根据反馈修改代码 |
| 把握最终方向（决策） | 提供技术方案选项 |

**你不需要懂所有代码的细节**，但你需要懂得判断一个应用"能不能用"、"好不好用"。

### 1.3 为什么要学这个

很多人以为 AI 出来之后，"会写代码"这件事没价值了。

这门课希望告诉你：**懂得怎么用 AI 做产品，才是真正有价值的能力**。

- 不懂需求分析 → AI 不知道做什么
- 不懂怎么验收 → 做出来的东西崩了也不知道
- 不懂怎么迭代 → 第一版不满意就束手无策
- 不懂基本概念 → 遇到错误完全没头绪

这门课教的，正是这些"让你能真正驾驭 AI"的基础能力。

---

## 第二章　网页的三件套：HTML、CSS、JavaScript

### 2.1 最重要的类比

想象你要建一栋房子：

```
HTML  =  砖墙结构  →  房子有几层、几个房间、门在哪里
CSS   =  装修风格  →  墙漆什么颜色、家具什么款式
JS    =  水电系统  →  开关控制灯、水龙头控制水
```

**HTML（超文本标记语言）**：决定页面上有什么元素——标题、段落、按钮、输入框、图片。

**CSS（层叠样式表）**：决定这些元素长什么样——颜色、大小、间距、字体、圆角。

**JavaScript（JS）**：决定这些元素怎么动——点了按钮发生什么、数据怎么保存、页面怎么更新。

### 2.2 HTML：页面的骨架

HTML 用"标签"描述内容：

```html
<!-- 标题 -->
<h1>我的记账本</h1>

<!-- 段落 -->
<p>欢迎使用！</p>

<!-- 按钮 -->
<button>记一笔</button>

<!-- 输入框 -->
<input type="number" placeholder="输入金额">

<!-- 下拉选择 -->
<select>
  <option value="餐饮">餐饮</option>
  <option value="交通">交通</option>
</select>
```

**标签的规律**：通常成对出现，`<开始标签>内容</结束标签>`。

**几个重要的概念**：

- **语义化标签**：用正确的标签描述正确的内容。`<button>` 是按钮，`<nav>` 是导航，`<main>` 是主内容，`<footer>` 是页脚。就像写作要用恰当的词。
- **`id` 和 `class`**：给元素贴标签，方便 CSS 找到它、JS 找到它。`id` 是唯一的（一个页面只能有一个），`class` 可以重复使用。

```html
<!-- id 唯一标识一个元素 -->
<div id="total-amount">¥0.00</div>

<!-- class 描述一类元素 -->
<div class="record-card">...</div>
<div class="record-card">...</div>
```

### 2.3 CSS：页面的皮肤

CSS 的作用是"选中元素，然后设置样式"：

```css
/* 选中所有 h1 标题 */
h1 {
  font-size: 24px;
  color: #333333;
}

/* 选中 class="record-card" 的元素 */
.record-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* 选中 id="total-amount" 的元素 */
#total-amount {
  font-size: 32px;
  font-weight: bold;
  color: #6366f1;
}
```

**CSS 最重要的布局工具**：

**Flexbox（弹性布局）**——让子元素横排或竖排，自动分配空间：

```css
.toolbar {
  display: flex;        /* 开启弹性布局 */
  align-items: center;  /* 垂直居中 */
  gap: 12px;            /* 子元素之间的间距 */
}
```

**CSS 变量（自定义属性）**——一次定义，到处使用：

```css
:root {
  --brand-color: #6366f1;  /* 定义变量 */
  --text-color: #333;
}

.button { background: var(--brand-color); }  /* 使用变量 */
.title  { color: var(--brand-color); }
```

好处：想换主题色，只改一行，全部生效。

### 2.4 JavaScript：页面的大脑

JavaScript 让页面"活起来"。本门课中你接触到的 JS 主要做这几件事：

**1. 响应用户操作（事件监听）**

```javascript
// 找到按钮，监听"点击"事件
document.getElementById('btn-add').addEventListener('click', function() {
  // 用户点了按钮，就执行这里的代码
  console.log('按钮被点击了！');
});
```

**2. 读取和修改页面内容（DOM 操作）**

```javascript
// 读取输入框的值
const amount = document.getElementById('amount-input').value;

// 修改页面上某个元素的内容
document.getElementById('total-amount').textContent = '¥' + total;
```

**3. 处理数据（变量和函数）**

```javascript
// 数组：存放一组数据
let records = [];

// 对象：描述一条有结构的数据
const newRecord = {
  id: Date.now(),      // 唯一 ID（用时间戳）
  amount: 28.5,
  category: '餐饮',
  date: '2026-03-12'
};

// 函数：可以被重复调用的一段逻辑
function addRecord(record) {
  records.push(record);    // 加入数组
  saveToStorage();         // 保存
  renderList();            // 刷新页面
}
```

---

## 第三章　数据：如何存储信息

### 3.1 为什么需要"数据设计"

在动手写代码之前，先想清楚你的数据长什么样。

想象你要设计一张表格来记账。你会设哪些列？

```
金额 | 类型（收/支）| 分类 | 日期 | 备注
-----|-------------|-----|------|----
28.5 | 支出        | 餐饮 | 3/12 | 午饭
100  | 收入        | 工资 | 3/12 | 兼职
```

这张表格的"表头"就是**数据结构**。在 JavaScript 里，一行记录就是一个**对象（Object）**：

```javascript
{
  id: "r001",           // 唯一 ID
  amount: 28.5,         // 金额
  type: "expense",      // 类型：expense=支出，income=收入
  category: "餐饮",    // 分类
  date: "2026-03-12",  // 日期
  note: "午饭"         // 备注
}
```

所有记录放在一个**数组（Array）**里：

```javascript
let records = [
  { id: "r001", amount: 28.5, ... },
  { id: "r002", amount: 100,  ... },
];
```

### 3.2 localStorage：浏览器里的小仓库

`localStorage` 是浏览器提供的本地存储空间。特点：

- ✅ 关掉浏览器再打开，数据还在
- ✅ 不需要服务器，完全离线可用
- ⚠️ 只能存字符串（文本）
- ⚠️ 每个网站的 localStorage 是隔离的

**三个核心操作**：

```javascript
// 存：把数组/对象转成 JSON 字符串后存进去
localStorage.setItem('my-records', JSON.stringify(records));

// 取：取出字符串后转回数组/对象
const saved = localStorage.getItem('my-records');
if (saved) {
  records = JSON.parse(saved);
}

// 删：清除某个 key 的数据
localStorage.removeItem('my-records');
```

> **小技巧**：在浏览器的开发者工具（F12）→「Application」→「Local Storage」里，可以直接看到和编辑存储的数据。

### 3.3 数组的常用操作

JavaScript 数组有很多内置的"工具方法"，以下是课程中最常用的几个：

**`push`** — 添加一条记录：
```javascript
records.push(newRecord);
```

**`filter`** — 筛选满足条件的记录：
```javascript
// 只保留支出记录
const expenses = records.filter(r => r.type === 'expense');

// 只保留餐饮分类
const foodOnly = records.filter(r => r.category === '餐饮');
```

**`find`** — 找到第一条满足条件的记录：
```javascript
const record = records.find(r => r.id === targetId);
```

**`map`** — 对每条记录做转换，得到新数组：
```javascript
// 提取所有金额，得到金额数组
const amounts = records.map(r => r.amount);
// → [28.5, 100, 15.0, ...]
```

**`reduce`** — 把数组"压缩"成一个值（常用于求和）：
```javascript
// 计算总支出
const totalExpense = records
  .filter(r => r.type === 'expense')
  .reduce((sum, r) => sum + r.amount, 0);
```

**`sort`** — 排序：
```javascript
// 按日期从新到旧排序
records.sort((a, b) => new Date(b.date) - new Date(a.date));
```

---

## 第四章　向 AI 提需求：Prompt 写作基础

### 4.1 什么是好的 Prompt

Prompt 就是你发给 AI 的指令。好的 Prompt 的关键在于**让 AI 不用猜**：

| 差的 Prompt | 好的 Prompt |
|------------|------------|
| "做个记账应用" | "做一个纯 HTML/CSS/JS 的记账应用，功能包括：1. 表单输入金额/分类/日期；2. 点击保存后显示在列表；3. 数据用 localStorage 持久化" |
| "加个搜索" | "在现有日记列表上方增加一个搜索框，实时过滤列表，匹配 title 和 content 字段，不区分大小写" |
| "好看一点" | "把卡片的背景色改为白色，加 8px 圆角，加细阴影，设置 16px 内边距，卡片间距 12px" |

**好的 Prompt 四要素**：

```
1. 角色设定（可选）
   "你是一个前端开发专家"

2. 明确约束
   "纯 HTML/CSS/JS，不使用任何框架"
   "在现有代码基础上修改，不要重写整个文件"

3. 具体需求
   "实现 X 功能，要求：a. b. c."

4. 验收标准
   "完成后用户应该能看到/做到 Y"
```

### 4.2 三阶段协作方式

在三款应用的练习中，你与 AI 的合作方式会逐步进化：

**第一阶段（记账本）：照做模式**

讲师给你准备好 Prompt 模板，你直接发给 AI，得到代码后粘贴进文件，验证能跑即可。

```
目标：建立信心，了解流程
你的角色：执行者
```

**第二阶段（日记本）：引导模式**

讲师给你需求描述，你自己把它翻译成 Prompt，发给 AI，根据结果决定是否需要调整。

```
目标：学会描述需求
你的角色：决策者
```

**第三阶段（待办清单）：驾驭模式**

你负责设计方案，让 AI 实现，再去审查 AI 写的代码是否有问题，让 AI 改。

```
目标：能判断和纠错
你的角色：架构师
```

### 4.3 当 AI 给出的结果不对时

不要沮丧。AI 不是每次都对，这很正常。遇到问题时：

**情况 1：代码报错了**
```
把报错信息复制给 AI：
"运行上面的代码，控制台出现了这个错误：[粘贴错误信息]
请帮我修复"
```

**情况 2：功能不对**
```
描述"预期 vs 实际"的差距：
"我点击保存按钮后，期望列表里新增一条记录，
但实际上什么都没发生。请检查问题出在哪里。"
```

**情况 3：样式不满意**
```
具体描述你想要的效果：
"按钮太宽了，我希望它的宽度只有内容文字的宽度加 24px 左右的内边距，
请修改 CSS"
```

---

## 第五章　开发流程：从想法到运行

### 5.1 每次迭代的标准流程

不管做哪款应用的哪个迭代，都遵循这个节奏：

```
┌──────────────────────────────────────────────────┐
│  1. 明确目标                                      │
│     这次迭代要实现什么？（对照检查清单）             │
└──────────────────┬───────────────────────────────┘
                   ↓
┌──────────────────────────────────────────────────┐
│  2. 构思方案                                      │
│     功能逻辑是什么？数据怎么流转？（纸笔草图）        │
└──────────────────┬───────────────────────────────┘
                   ↓
┌──────────────────────────────────────────────────┐
│  3. 写 Prompt → 让 AI 实现                       │
│     给 AI 描述需求，得到代码                        │
└──────────────────┬───────────────────────────────┘
                   ↓
┌──────────────────────────────────────────────────┐
│  4. 复制代码 → 测试运行                            │
│     在浏览器里测试，看是否符合预期                   │
└──────────────────┬───────────────────────────────┘
                   ↓
                   ◇ 符合预期？
                  /          \
                 是            否
                 ↓             ↓
         ┌───────────┐  ┌───────────────────┐
         │  进入下   │  │ 向 AI 要求修改或  │
         │  一步     │  │ 调整 Prompt 重试  │
         └───────────┘  └─────────┬─────────┘
                                  │
                           回到第 3 步
```

### 5.2 如何保存你的工作

每个迭代完成后，**立刻复制一份到新文件夹**：

```
money-tracker/
├── iter-1/        ← 第一版（骨架）
├── iter-2/        ← 第二版（有数据了）
├── iter-3/        ← 第三版（好看了）
├── iter-4/        ← 第四版（稳定了）
└── iter-5/        ← 第五版（最终版）
```

这就是最简单的"版本控制"——随时可以回到之前的版本。

> 专业开发者用的是 Git，原理是一样的，只是工具更强大。

### 5.3 浏览器开发者工具（必学）

按 **F12**（或右键 → 检查）打开，你会看到三个最常用的面板：

**Console（控制台）**：
- 查看 `console.log()` 输出的调试信息
- 查看 JavaScript 报错（红色文字）
- 直接输入 JS 代码测试

**Elements（元素）**：
- 看当前页面的 HTML 结构
- 实时修改样式（改了不会保存，但可以快速试效果）

**Application（应用）**：
- 查看 `localStorage` 存了什么
- 可以直接清除存储数据（测试"第一次打开"的场景）

---

## 第六章　安全：保护用户的数据

### 6.1 为什么要关心安全

你做的是本地应用，数据存在用户自己的浏览器里，所以不存在服务器被入侵的风险。但有一类安全问题仍然需要注意：**XSS（跨站脚本注入）**。

### 6.2 什么是 XSS

想象用户在你的记账备注里填了这样的内容：

```
<script>alert('你的密码被盗了！')</script>
```

如果你直接把这段内容插入到页面的 HTML 里，这段脚本会真的执行！这就是 XSS 攻击。

### 6.3 怎么防止

**原则：永远不要把用户输入的内容直接插入 HTML**。

❌ 危险写法：
```javascript
// 直接把用户输入塞进 HTML
element.innerHTML = userInput;
```

✅ 安全写法方案一——用 `textContent`（最简单）：
```javascript
// textContent 会把所有内容当纯文本，不执行 HTML 标签
element.textContent = userInput;
```

✅ 安全写法方案二——转义 HTML 特殊字符：
```javascript
// 把 < > & " 等符号替换为 HTML 实体
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 使用转义后的内容
element.innerHTML = `<span>${escapeHtml(userInput)}</span>`;
```

✅ 安全写法方案三——用 DOMPurify（用于 Markdown 渲染）：
```javascript
// DOMPurify 是专业的 XSS 防护库
// 日记应用中用 marked.js 把 Markdown 转为 HTML 后，
// 必须先用 DOMPurify 清洗再插入页面
import DOMPurify from 'dompurify';
const cleanHtml = DOMPurify.sanitize(marked.parse(userMarkdown));
element.innerHTML = cleanHtml;
```

> **课程中我们怎么做**：在记账本和待办清单里，所有用户输入都会经过 `escapeHtml()` 再插入 HTML。在日记本里，Markdown 渲染之后会经过 DOMPurify 清洗。

---

## 第七章　软件工程基础概念

### 7.1 MVP：从最小版本开始

**MVP = Minimum Viable Product（最小可行版本）**

刚开始做产品，不要想着一口气做完所有功能。先做一个"虽然简陋但能用"的版本，把核心价值跑通。

记账本的 MVP 就是：**能填一条记录，能看到这条记录**。不需要图表、不需要统计、不需要分类——先做最核心的那一件事。

然后每次迭代加一层：
```
记账本 MVP  →  +删除功能  →  +统计图表  →  +更好的界面  →  可交付版本
     ↑              ↑              ↑              ↑
  Iteration 1   Iteration 2   Iteration 3   Iteration 4
```

**为什么这样做**：
- 早点有可运行的东西，能快速发现方向错了
- 每次只加一个功能，问题好追踪
- 不会因为想得太完美而永远不开始

### 7.2 User Story：用故事描述需求

需求不要只写"加一个搜索功能"，要写成**用户故事**的格式：

```
作为一个记账用户，
我希望能按分类筛选账目，
这样我就可以知道我在餐饮上花了多少。
```

这种格式的好处：
- **"作为XX"** → 明确是谁的需求（用户视角）
- **"我希望XX"** → 明确要做什么（功能描述）
- **"这样我就可以XX"** → 明确为什么要做（价值说明）

用这个格式描述需求，也能帮助你向 AI 提出更好的 Prompt。

### 7.3 关注点分离

HTML 管结构，CSS 管样式，JS 管逻辑——这三件事不要混在一起。

❌ 混乱写法：
```html
<!-- 样式写在 HTML 里 -->
<div style="color: red; font-size: 18px; padding: 10px;">
  ...
</div>

<!-- 脚本写在 HTML 里 -->
<button onclick="if(amount > 0) { records.push({...}); renderList(); }">
```

✅ 分离写法：
```html
<!-- HTML 只描述结构 -->
<div class="error-msg" id="amount-error">金额不能为空</div>
<button id="btn-add">记一笔</button>
```
```css
/* CSS 只管样式 */
.error-msg { color: red; font-size: 18px; padding: 10px; }
```
```javascript
// JS 只管逻辑
document.getElementById('btn-add').addEventListener('click', handleAddRecord);
```

**为什么这样好**：修改样式时不用碰 JS，修改逻辑时不用碰 HTML，互不干扰。

### 7.4 DRY 原则：别重复自己

**DRY = Don't Repeat Yourself（不要重复自己）**

如果你发现同样的代码写了两遍，应该把它提取成一个函数复用：

```javascript
// ❌ 重复
const totalExpense = records
  .filter(r => r.type === 'expense')
  .reduce((sum, r) => sum + r.amount, 0);

const marchExpense = records
  .filter(r => r.type === 'expense' && r.date.startsWith('2026-03'))
  .reduce((sum, r) => sum + r.amount, 0);

// ✅ 提取函数
function sumByType(records, type, monthPrefix = null) {
  return records
    .filter(r => r.type === type && (!monthPrefix || r.date.startsWith(monthPrefix)))
    .reduce((sum, r) => sum + r.amount, 0);
}

const totalExpense = sumByType(records, 'expense');
const marchExpense = sumByType(records, 'expense', '2026-03');
```

### 7.5 迭代思维

软件不是做一次就完成的，它是不断演进的。

把每次迭代想成"给应用升一级"：

```
Iter 1: 能看到页面 → 建立信心
Iter 2: 能操作起来 → 功能可用
Iter 3: 体验打磨 → 好看好用
Iter 4: 质量提升 → 稳定可靠
Iter 5: 产品完善 → 可以交付
```

每个迭代都有明确的终点（检查清单），到达终点才进入下一迭代。

---

## 第八章　调试：当事情不对的时候

### 8.1 调试的基本思路

遇到问题时，不要慌。按这个顺序排查：

```
1. 看控制台（F12 → Console）
   有没有红色错误信息？
   ↓
2. 缩小范围
   是哪个部分出了问题？用 console.log() 打印中间值
   ↓
3. 复现问题
   清楚描述"做了什么操作 → 出现了什么现象 → 期望什么现象"
   ↓
4. 问 AI
   把上面三点告诉 AI，让它帮你找原因
```

### 8.2 console.log：最简单的调试工具

在代码里加 `console.log()`，可以把变量的值打印到控制台：

```javascript
function addRecord() {
  const amount = document.getElementById('amount-input').value;
  console.log('输入的金额是：', amount);   // 检查值是否正确
  console.log('类型是：', typeof amount); // 检查是数字还是字符串
  
  const record = { id: Date.now(), amount: parseFloat(amount), ... };
  console.log('即将保存的记录：', record); // 检查对象是否正确
  
  records.push(record);
  console.log('当前所有记录：', records);  // 检查数组状态
}
```

> 调试完成后，记得删除 `console.log()`，别留在最终版本里。

### 8.3 常见问题速查

| 现象 | 可能原因 | 排查方式 |
|------|---------|---------|
| 页面空白 | HTML 结构有问题 | 看控制台是否有红字 |
| 按钮点了没反应 | 事件没绑定上 | 检查 id 拼写，看控制台 |
| 数据保存了但刷新消失 | 没调用 `localStorage.setItem` | 检查 Application → Local Storage |
| 数字计算结果奇怪 | 字符串相加而不是数字相加 | 用 `parseFloat()` 转换 |
| 界面没更新 | 忘记调用渲染函数 | 检查操作完后是否调用了 `renderList()` |

---

## 第九章　术语速查表

| 术语 | 简单解释 |
|------|---------|
| **HTML** | 描述页面结构的语言，用 `<标签>` 写 |
| **CSS** | 设置元素样式的语言，选中元素后设置属性 |
| **JavaScript (JS)** | 让页面动起来的编程语言 |
| **DOM** | 浏览器把 HTML 变成的"对象树"，JS 可以操作它 |
| **事件** | 用户操作（点击、输入、拖拽）触发的信号 |
| **函数** | 可以重复调用的一段代码，像食谱 |
| **数组** | 有序的数据列表，用 `[]` 表示 |
| **对象** | 有字段的数据结构，用 `{}` 表示 |
| **localStorage** | 浏览器本地存储，关了再开数据还在 |
| **JSON** | 一种把对象变成字符串的格式，方便存储和传输 |
| **CDN** | 内容分发网络，用来"借用"第三方库 |
| **Markdown** | 用简单符号写格式的文本语言 |
| **MVP** | 最小可行版本，先跑通核心功能 |
| **迭代** | 每次在现有版本上改进一点，循环前进 |
| **DRY** | 不要重复自己，相同逻辑提取成函数 |
| **XSS** | 跨站脚本攻击，用户输入被当代码执行 |
| **Prompt** | 发给 AI 的指令/请求 |
| **Vibe Coding** | 用自然语言让 AI 写代码，你来验收和迭代 |
| **版本控制** | 保存每个版本，可以回溯历史 |
| **调试 (Debug)** | 找到并修复程序里的错误 |
| **控制台** | 浏览器 F12 的 Console 面板，可以看错误和打印信息 |

---

## 附录：有用的代码片段

### 获取当前日期（格式：2026-03-12）
```javascript
const today = new Date().toISOString().split('T')[0];
```

### 格式化金额（¥ 28.50）
```javascript
function formatMoney(amount) {
  return '¥' + parseFloat(amount).toFixed(2);
}
```

### 生成唯一 ID
```javascript
const id = 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
```

### 防 XSS 转义
```javascript
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

### 节流函数（防止输入时频繁触发）
```javascript
function debounce(fn, delay = 300) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// 使用：搜索框输入时，300ms 内只触发一次搜索
searchInput.addEventListener('input', debounce(handleSearch, 300));
```

### 从 localStorage 安全读取数据
```javascript
function loadFromStorage(key, defaultValue = []) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch {
    return defaultValue;
  }
}
```

---

*本手册会随课程进展持续更新。如有疑问，请在课堂上提出或提交到课程问答区。*
