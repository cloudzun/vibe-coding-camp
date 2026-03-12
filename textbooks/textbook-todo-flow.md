# TodoFlow 学习手册
## 第三个项目：待办清单与状态管理

> **学习阶段**：Week 3–4（5 次迭代，共约 10–11 小时）  
> **AI 协作等级**：L3 驾驭（你来设计方案，AI 来实现，你来审查纠错）  
> **核心收获**：状态机、拖拽排序、看板视图、键盘快捷键、无障碍设计、ES6 模块化

---

## 开始之前

### 你会做出什么

完成这个项目后，你会拥有一款真正"专业级"的待办清单应用：

- 📋 列表视图 + 看板视图（同一数据，两种展示方式）
- 🖱️ 拖拽排序（在看板列之间移动任务，改变状态）
- ⌨️ 键盘快捷键（N=新建、D=完成、?=帮助……）
- ♿ 无障碍支持（Tab 键可以操作全部功能，有语音播报）
- 🧩 ES6 模块化代码（6 个模块文件，互不干扰）

### 这个项目为什么最难

| 难点 | 说明 |
|------|------|
| 状态管理 | 任务状态切换有规则，数据一变，两个视图都要同步更新 |
| 拖拽实现 | 4 个拖拽事件，每个职责不同，顺序不能错 |
| 键盘全操作 | 快捷键要考虑焦点、冲突、上下文 |
| 无障碍设计 | ARIA 属性、焦点管理、键盘替代方案 |
| 代码组织 | 功能多了之后，单文件代码会乱成一团 |

### AI 协作升级到 L3

在前两个项目里，你的角色是：
- MoneyTracker：执行者（照搬 Prompt 模板）
- DailyJournal：决策者（自己写 Prompt，选择方案）

在 TodoFlow 里，你的角色是：
- **架构师**：你负责设计数据结构和功能方案
- **审查员**：你负责审查 AI 写的代码有没有问题
- **纠错者**：你负责发现 AI 的错误并让它修正

这是 Vibe Coding 的最高境界——**你驾驭 AI，而不是 AI 带着你走**。

### 项目文件结构

```
todo-flow/
├── index.html            ← 页面结构（看板/列表两套 HTML 区域）
├── style.css             ← 样式（拖拽高亮、动画、暗色模式）
└── app.js                ← 单文件版（iter-1 到 iter-4）
    └── modules/          ← 模块化版（iter-5 拆分）
        ├── taskStore.js  ← 数据层（增删改查 + localStorage）
        ├── filters.js    ← 过滤逻辑
        ├── taskRenderer.js ← 渲染层（DOM 更新）
        ├── dragDrop.js   ← 拖拽逻辑
        ├── shortcuts.js  ← 键盘快捷键
        └── announce.js   ← 无障碍播报
```

---

## Iteration 1：骨架搭建

**目标**：搭建任务列表的基本结构，设计数据模型，理解状态机和组件化概念。

**预计耗时**：2 小时

### 你将学到

- 用"组件化草图"规划界面
- 自主设计数据结构（复用前两个项目的经验）
- 状态机的概念和任务状态流转规则

### 1.1 先画组件草图

在动手写代码之前，用纸笔把界面拆成独立的"组件块"：

```
┌──────────────────────────────────────────┐
│  [组件1] 顶部工具栏                        │
│  ✅ TodoFlow    🔍 搜索   📋列表 🗂看板    │
├──────────────────────────────────────────┤
│  [组件2] 任务输入区                        │
│  [ 输入新任务标题...           ] [+ 添加]  │
├──────────────────────────────────────────┤
│  [组件3] 任务列表区域                      │
│  ┌──────────────────────────────────────┐ │
│  │ [组件3a] 单条任务卡片                 │ │
│  │ ☐ 买菜       🔴高  📅今天  [编辑][删] │ │
│  └──────────────────────────────────────┘ │
├──────────────────────────────────────────┤
│  [组件4] 状态栏                            │
│  待办: 3  进行中: 1  已完成: 5             │
└──────────────────────────────────────────┘
```

**组件化的意义**：把大界面拆成小零件，每个零件可以独立开发和修改。这正是 React/Vue 等框架的核心思想——你现在用纸笔理解了它。

**你的草图任务**：
1. 画出你认为合理的界面布局
2. 标出每个区域的名字（组件名）
3. 标出每个区域里有哪些元素
4. 标出关键按钮的 id（待会写 JS 要用）

### 1.2 理解状态机

任务有它的"一生"：

```
创建 → [待办 TODO] ──→ [进行中 IN_PROGRESS] ──→ [已完成 DONE]
              ↑              ↓                        ↓
              └──────────────┘                       （可退回进行中）
```

**状态机的三个要素**：
- **状态（State）**：事物当前处于什么阶段（待办 / 进行中 / 已完成）
- **转换（Transition）**：允许从哪个状态跳到哪个状态
- **规则（Rule）**：什么情况下可以转换

这不只是待办清单里的概念。你手机上任何一个按钮（播放/暂停/停止）、任何一笔订单（待付款/待发货/已收货/退款中）都是状态机。**理解状态机，就理解了大半个软件世界。**

### 1.3 自主设计数据结构

这是 L3 模式的第一个练习：不看参考，不问 AI，自己先设计。

**练习（5 分钟）**：在纸上写出"一条任务"需要包含的字段，从你做过的 MoneyTracker 和 DailyJournal 中汲取经验。

完成后再对照参考答案：

```javascript
{
  id: "task_1710235200000",     // 唯一 ID
  title: "买菜",                // 任务标题（必填）
  description: "西红柿、鸡蛋", // 详细描述（可为空）
  status: "todo",               // todo | in_progress | done
  priority: "high",             // high | medium | low（默认 medium）
  tags: ["生活"],               // 标签数组（可为空 []）
  dueDate: "2026-03-15",        // 截止日期（可为 null）
  createdAt: "2026-03-12T10:00:00",  // 创建时间
  completedAt: null,            // 完成时间（null = 未完成）
  order: 1                      // 排序序号（拖拽时更新）
}
```

把你的设计和参考答案比较：你遗漏了哪些字段？你多想了哪些？这个对比本身就是学习。

然后把你的设计发给 AI，问它有什么补充建议。

### 1.4 搭建基础页面

**你来写 Prompt**，把你的草图翻译成文字描述。这是 L3 模式——Prompt 应该体现你的设计决策，而不是让 AI 替你决定布局。

你的 Prompt 要说清楚：
- 界面整体布局（几个区域）
- 每个区域的结构和元素
- 关键元素的 id 命名
- 技术约束（纯 HTML/CSS/JS，不用框架）
- `app.js` 先只写基本的数组和 console.log，功能后面加

### 1.5 实现基本的任务创建和状态切换

完成页面骨架后，让 AI 实现第一个可操作的功能：

```
请在现有 app.js 基础上，实现：
1. 维护一个 tasks 数组，从 localStorage（key: 'tf-tasks'）读取初始数据
2. 点击"添加"按钮时，创建新任务并渲染到列表
3. 每条任务有一个 checkbox，勾选时切换 todo ↔ done
4. 每次操作后保存到 localStorage
5. renderList() 函数重新渲染整个任务列表
```

### Iter 1 完成标准

- [ ] 基本任务列表布局在浏览器里显示正常
- [ ] 能创建新任务，任务出现在列表
- [ ] checkbox 能切换完成状态
- [ ] 你能画出任务的状态流转图
- [ ] 你能解释"组件化"是什么意思

---

## Iteration 2：数据与交互

**目标**：实现完整的三状态流转，引入看板视图，实现任务详情编辑面板。

**预计耗时**：3 小时

### 你将学到

- 三状态切换的实现（按规则转换）
- 看板视图的布局（CSS Grid 三列）
- 侧滑编辑面板
- "同一数据，多种视图"的设计思想

### 2.1 三状态流转的实现

从 Iter 1 的"两态切换（todo/done）"升级为"三态流转"：

```javascript
// 状态转换规则
const VALID_TRANSITIONS = {
  'todo':        ['in_progress', 'done'],
  'in_progress': ['done', 'todo'],
  'done':        ['in_progress']
};

function transitionTask(taskId, newStatus) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;
  
  // 验证转换是否合法
  if (!VALID_TRANSITIONS[task.status].includes(newStatus)) {
    console.warn(`不允许从 ${task.status} 转到 ${newStatus}`);
    return;
  }
  
  task.status = newStatus;
  if (newStatus === 'done') {
    task.completedAt = new Date().toISOString();
  } else {
    task.completedAt = null;
  }
  
  saveToStorage();
  render();  // 更新两种视图
}
```

**为什么要验证转换合法性？**  
因为状态机的规则是业务逻辑的一部分。今天是 todo→in_progress，明天需求改了也许会引入"待审核"状态。验证规则集中在一处，改一处就全改了。

### 2.2 看板视图：同一数据，不同视图

看板视图和列表视图展示的是**完全相同的数据**，只是组织方式不同：

```
列表视图（按优先级排列）       看板视图（按状态分列）
─────────────────────          ──────────────────────────────────
🔴 买菜         [待办]          待办          进行中      已完成
🟡 写报告     [进行中]          ─────────    ──────────  ──────────
🟢 读书       [已完成]          买菜          写报告      读书
🔴 打电话     [待办]            打电话                    买水果
```

两个视图监听**同一个 tasks 数组**。数据变了，两个视图都重新渲染。这就是"Model（数据）和 View（视图）分离"的好处：View 可以随便换，Model 不需要改。

**让 AI 实现看板视图**：

```
在 index.html 和 app.js 中，实现看板视图：

1. HTML 结构：
   - 用 CSS Grid 实现三列等宽布局
   - 每列对应一个状态：待办 | 进行中 | 已完成
   - 列标题显示该状态的任务数量

2. 头部添加视图切换按钮：📋 列表  🗂 看板
3. 切换时在 localStorage 记住用户的选择
4. 两种视图共用同一个 tasks 数组，切换时重新渲染

请给出需要修改的 HTML 和 JS 代码。
```

### 2.3 任务编辑面板

点击任务标题，从右侧滑出一个编辑面板（而不是弹窗）：

**为什么用侧滑面板，不用弹窗（Modal）？**
- 弹窗需要用户"处理完再关闭"，阻断了主流程
- 侧滑面板可以一边看任务列表，一边编辑某一条，视野更好

把这个思考写进你的 Prompt：告诉 AI 你想要侧滑面板，并说明你的理由。AI 应该帮你实现你期望的，而不是自作主张选择弹窗。

**Prompt 要点**：
- 面板从右侧滑入（CSS `transform: translateX(100%)` → `translateX(0)`）
- 面板内的字段：标题（输入框）、描述（文本框）、优先级（三色按钮）、截止日期、标签
- 点击面板外部区域或按 Esc 关闭
- 关闭时自动保存

### Iter 2 完成标准

- [ ] 三状态（待办/进行中/已完成）切换有效，按规则约束
- [ ] 列表视图和看板视图可以切换，数据同步
- [ ] 任务编辑侧滑面板可用
- [ ] 你能解释为什么两种视图可以共用同一个数据数组

---

## Iteration 3：体验打磨

**目标**：实现本项目最有挑战的功能——拖拽排序，同时加入键盘快捷键和过滤。

**预计耗时**：2 小时

### 你将学到

- HTML5 原生拖拽 API 的四个事件
- 键盘事件监听和快捷键冲突规避
- 任务过滤的多条件组合

### 3.1 理解拖拽的四幕剧

原生 HTML5 拖拽是一套事件组合。先理解每个事件的职责，再让 AI 实现：

```
被拖动的元素（draggable="true"）触发的事件：
  dragstart  → 开始拖动。记住"我是谁"（taskId），给自己变透明
  dragend    → 拖动结束（无论成功放置还是取消）。清理透明效果

目标区域（可以被放入的地方）触发的事件：
  dragover   → 有元素正在经过。必须 preventDefault() 才能允许 drop！
               同时给自己加高亮，表示"可以放这里"
  dragleave  → 元素离开了。移除高亮
  drop       → 元素放下了！读取"被拖的是谁"，执行放置逻辑
```

**最关键的一点**：`dragover` 里必须调用 `event.preventDefault()`，否则浏览器默认不允许放置，`drop` 事件永远不会触发。这是新手最容易踩的坑。

### 3.2 让 AI 实现拖拽，要求加注释

关于拖拽，你要特别要求 AI 在代码里加注释：

```
请实现任务拖拽功能，要求：

在看板视图中：
1. 每个任务卡片设置 draggable="true"
2. 拖拽时，卡片变为半透明（opacity: 0.5）
3. 拖拽到不同的看板列时，目标列出现蓝色高亮边框
4. 放下后：
   - 更新任务的 status 为目标列对应的状态
   - 更新任务的 order 值
   - 保存到 localStorage，重新渲染看板

在列表视图中：
1. 拖拽可以改变上下顺序
2. 放置位置有指示线
3. 完成后更新各任务的 order 字段

技术要求：
- 使用原生 HTML5 Drag and Drop API
- 不使用任何第三方拖拽库
- 在每个事件处理函数的第一行加注释，说明该事件的触发时机和职责

请给出完整的拖拽实现代码。
```

### 3.3 亲测拖拽是否工作

拿到代码后，先测试这几个场景：

| 场景 | 预期结果 |
|------|---------|
| 在看板里拖"待办"任务到"进行中"列 | 任务移动，状态变为 in_progress |
| 拖到"已完成"列再拖回来 | 状态随着列变化 |
| 刷新页面 | 任务的位置和状态都保留 |
| 快速连续拖拽多个任务 | 不出现任务消失或重复 |

如果有问题，把具体现象描述给 AI（"拖到进行中列后，任务消失了，控制台显示......"），让 AI 帮你找原因。

### 3.4 键盘快捷键

键盘快捷键的实现模式：

```javascript
document.addEventListener('keydown', function(e) {
  // 当输入框获得焦点时，不拦截单字母键（避免干扰输入）
  const activeTag = document.activeElement.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
  
  switch(e.key) {
    case 'n': case 'N':
      e.preventDefault();  // 阻止浏览器默认行为
      document.getElementById('new-task-input').focus();
      break;
    case '/':
      e.preventDefault();
      document.getElementById('search-input').focus();
      break;
    case '?':
      toggleShortcutsHelp();
      break;
    case 'Escape':
      // 关闭所有打开的面板
      closeEditPanel();
      closeShortcutsHelp();
      break;
  }
});
```

**向 AI 提供你想要的快捷键列表**，让它实现完整的快捷键系统，包括：
- 显示帮助面板（? 键）
- 新建任务（N 键）
- 搜索（/ 键）
- 上下选中任务（↑↓ 键）
- 完成选中任务（D 键）
- 退出/关闭（Esc 键）

### Iter 3 完成标准

- [ ] 拖拽在看板视图中可以改变任务状态
- [ ] 拖拽在列表视图中可以改变任务顺序
- [ ] 至少 5 个键盘快捷键有效
- [ ] 过滤功能（按状态/优先级）可用
- [ ] 你能向别人讲解"为什么 dragover 里要 preventDefault()"

---

## Iteration 4：质量提升

**目标**：深入无障碍设计，完成你整个学习旅程中最高难度的 Code Review，确保状态一致性。

**预计耗时**：2 小时

### 你将学到

- ARIA 属性的使用（让屏幕阅读器能理解你的 UI）
- 焦点管理（操作后焦点去哪里）
- 键盘替代拖拽（Alt+方向键）
- 独立主导 Code Review 的全流程

### 4.1 无障碍：为什么这是专业门槛

想象这些场景：

```
场景 A：你在地铁上，用一只手握着扶手，另一只手用拇指操作待办清单
       → 需要大的点击区域

场景 B：你手受伤，只能用键盘操作电脑
       → 所有功能都必须有键盘路径

场景 C：一位视力障碍的用户在用屏幕阅读器
       → 屏幕上的视觉信息需要转化为语音
       → 你的 DOM 结构需要有语义

场景 D：你的设计稿里用红色表示"高优先级"
       → 约 8% 的男性是色盲
       → 颜色不能是唯一的信息传递方式
```

**无障碍不是"额外功能"，是"基础质量"。**

### 4.2 ARIA 实践

ARIA（Accessible Rich Internet Applications）是一套给 HTML 元素加"语义注释"的属性，帮助屏幕阅读器理解界面逻辑：

```html
<!-- 任务列表容器 -->
<ul role="list" aria-label="待办任务列表">
  
  <!-- 单条任务 -->
  <li role="listitem" aria-label="买菜，高优先级，待办">
    
    <!-- 状态切换按钮 -->
    <button 
      aria-pressed="false"           <!-- 当前是否被按下（是/否） -->
      aria-label="标记为已完成：买菜"  <!-- 按钮的文字说明 -->
    >☐</button>
    
    <!-- 删除按钮（纯图标时必须有文字说明） -->
    <button aria-label="删除任务：买菜">🗑</button>
    
  </li>
</ul>

<!-- 操作结果播报区（屏幕阅读器会读出这里的变化） -->
<div 
  aria-live="polite"    <!-- polite = 等当前说完再播报 -->
  aria-atomic="true"    <!-- 整块内容一起播报 -->
  class="sr-only"       <!-- 视觉上隐藏，但屏幕阅读器能读到 -->
  id="status-announce"
></div>
```

```javascript
// 每次状态变化时，更新播报文字
function announce(message) {
  const el = document.getElementById('status-announce');
  el.textContent = '';         // 先清空，触发 aria-live 重新播报
  requestAnimationFrame(() => {
    el.textContent = message;  // 再设置新内容
  });
}

// 使用示例
transitionTask(id, 'done');
announce(`任务"${task.title}"已标记为完成`);
```

### 4.3 焦点管理

键盘用户操作后，焦点应该去哪里？

| 操作 | 焦点应该移到 |
|------|------------|
| 新建任务后 | 新的任务卡片（或继续在输入框，让用户可以连续创建） |
| 删除任务后 | 上一条任务（如果没有，则到下一条） |
| 打开编辑面板后 | 面板里的第一个输入框（标题） |
| 关闭编辑面板后 | 回到触发打开面板的那个任务 |

```javascript
// 删除任务后移动焦点
function deleteTask(taskId) {
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  const prevTask = tasks[taskIndex - 1];
  const nextTask = tasks[taskIndex + 1];
  
  tasks.splice(taskIndex, 1);
  saveToStorage();
  render();
  
  // 焦点移到相邻任务
  const siblingId = (prevTask || nextTask)?.id;
  if (siblingId) {
    const el = document.querySelector(`[data-id="${siblingId}"]`);
    el?.focus();
  }
  
  announce(`任务已删除`);
}
```

### 4.4 键盘替代拖拽（Alt + 方向键）

拖拽对键盘用户来说是不可用的。你必须提供替代方案：

```
Alt + ↑    → 当前选中任务上移一位（在列表视图）
Alt + ↓    → 当前选中任务下移一位（在列表视图）
Alt + ←    → 任务状态退一步（done→in_progress，in_progress→todo）
Alt + →    → 任务状态前进一步（todo→in_progress，in_progress→done）
```

向 AI 描述这个需求，让它实现，然后你来测试：**只用键盘，不碰鼠标，能完成"新建任务、改变顺序、改变状态、删除任务"的完整流程吗？**

### 4.5 你来主导这次 Code Review

这是整个课程中最高难度的 Code Review——完全由你自主设计审查清单。

**步骤**：

1. **不看任何参考**，在纸上写出你认为应该检查的所有维度（目标 10 条以上）

2. 完成后，对比下面这个参考框架，补充你遗漏的：

```
无障碍维度：
  - 所有交互元素是否可以通过 Tab 聚焦？
  - aria-label 是否描述清楚了每个按钮的作用？
  - aria-live 区域是否正确播报了状态变化？
  - 颜色是否是唯一的信息传递方式（如优先级只用颜色区分？）

状态一致性：
  - 看板视图改了状态，切换到列表视图是否同步？
  - 拖拽改了顺序，刷新页面后顺序是否保留？
  - 同时有搜索词和优先级过滤时，结果是否正确？

性能维度：
  - 任务很多时（100+），每次操作是否重绘了整个列表？
  - 拖拽时是否频繁更新 localStorage？

安全维度：
  - 用户输入的任务标题不会被当 HTML 执行？

代码质量：
  - 有没有重复的代码（违背 DRY 原则）？
  - 有没有函数超过 50 行需要拆分？
  - 变量命名是否清晰？
```

3. 把你的最终清单发给 AI，让它按清单审查

4. 审查结果分三级处理：🔴 立刻修 / 🟡 Iter 5 修 / 🟢 记录为技术债

### Iter 4 完成标准

- [ ] 所有交互元素可以用 Tab 键导航
- [ ] 有 aria-live 区域播报操作结果
- [ ] Alt+方向键可以替代拖拽移动任务
- [ ] 优先级除颜色外还有文字标识
- [ ] 你主导完成了 Code Review，处理了所有🔴级问题
- [ ] 你能用一句话解释 aria-live 的作用

---

## Iteration 5：产品完善

**目标**：用 ES6 模块化重构代码，实现新用户引导，完成最终版本。

**预计耗时**：1 小时

### 你将学到

- ES6 模块（`import`/`export`）的使用
- 代码分层：数据层、渲染层、交互层分治
- 新用户引导（Onboarding）的实现

### 5.1 为什么需要模块化

经过 4 个迭代，你的 `app.js` 可能已经有一两千行代码了。在一个文件里找代码、修改代码，越来越难。

**类比**：想象一个 1000 平方米的毛坯房，所有东西都堆在一起——厨具、衣服、书、工具……进去找一把剪刀要翻半天。

模块化就是给房间分区：厨房放厨具，书房放书，每个区域有自己的职责。

```javascript
// ❌ 混在一起（单文件 1000 行）
function saveToStorage() { ... }
function renderList() { ... }
function handleDragStart() { ... }
function bindShortcuts() { ... }

// ✅ 按职责分模块
// taskStore.js  —— 数据层（增删改查 + localStorage）
// taskRenderer.js —— 渲染层（DOM 更新）
// dragDrop.js   —— 拖拽（所有拖拽事件）
// shortcuts.js  —— 快捷键
// announce.js   —— 无障碍播报
// app.js        —— 入口（初始化 + 把各模块串联起来）
```

### 5.2 ES6 模块语法

```javascript
// taskStore.js（数据模块）
const STORAGE_KEY = 'tf-tasks';
let tasks = [];

export function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  tasks = saved ? JSON.parse(saved) : [];
  return tasks;
}

export function addTask(title) {
  const task = {
    id: 'task_' + Date.now(),
    title,
    status: 'todo',
    priority: 'medium',
    tags: [],
    createdAt: new Date().toISOString(),
    completedAt: null,
    order: tasks.length
  };
  tasks.push(task);
  saveTasks();
  return task;
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
```

```javascript
// app.js（入口模块）
import { loadTasks, addTask } from './modules/taskStore.js';
import { renderList, renderBoard } from './modules/taskRenderer.js';
import { initDragDrop } from './modules/dragDrop.js';
import { bindShortcuts } from './modules/shortcuts.js';

document.addEventListener('DOMContentLoaded', function() {
  loadTasks();
  renderList();
  initDragDrop();
  bindShortcuts();
});
```

**重要**：使用 ES6 模块时，`index.html` 里引入 `app.js` 要加 `type="module"`：

```html
<script type="module" src="app.js"></script>
```

### 5.3 让 AI 帮你重构

这个工作量很大，但你已经明白了模块化的目标，就可以清楚地向 AI 描述：

```
请帮我把 app.js 重构为以下 6 个模块文件：

1. modules/taskStore.js
   职责：所有数据操作（CRUD）和 localStorage 读写
   导出函数：loadTasks, saveTasks, addTask, updateTask, deleteTask, getTasks

2. modules/filters.js
   职责：过滤和搜索逻辑
   导出函数：filterByStatus, filterByPriority, searchTasks

3. modules/taskRenderer.js
   职责：所有 DOM 操作（渲染列表和看板）
   导出函数：renderList, renderBoard
   注意：这个模块不直接操作数据，通过参数接收需要渲染的任务数组

4. modules/dragDrop.js
   职责：所有拖拽事件绑定和处理逻辑
   导出函数：initDragDrop

5. modules/shortcuts.js
   职责：键盘事件监听和快捷键处理
   导出函数：bindShortcuts

6. modules/announce.js
   职责：无障碍播报（aria-live 更新）
   导出函数：announce

7. app.js（重写为入口文件）
   职责：从 localStorage 加载数据，初始化所有模块，绑定全局事件

要求：
- index.html 的 script 标签改为 type="module"
- 各模块之间尽量减少相互依赖
- 数据变化时通过函数参数传递，不共用全局变量

请给出所有文件的完整代码。
```

### 5.4 新用户引导（Onboarding）

第一次打开 TodoFlow 会看到一个空列表，用户不知道能做什么。好的产品有"引导流程"：

```
第一次打开 → 出现引导遮罩
  ┌───────────────────────────────┐
  │  👋 欢迎使用 TodoFlow！        │
  │                               │
  │  你可以：                    │
  │  📝 创建任务，设定优先级       │
  │  🗂 切换列表/看板视图          │
  │  🖱️ 拖拽任务改变状态           │
  │  ⌨️ 按 ? 查看键盘快捷键        │
  │                               │
  │  [跳过]  [下一步 →]            │
  └───────────────────────────────┘
```

向 AI 描述你想要的引导 UI，让它实现。要点：
- 只有第一次打开才显示（检查 localStorage 里有没有 `tf-onboarded` 标记）
- 多步引导（3–4 步）
- 用户点"完成"或"跳过"后，记录到 localStorage，下次不再显示

### Iter 5 完成标准

- [ ] 代码成功拆分为 6 个模块，功能正常运行
- [ ] 模块间的依赖关系清晰（通过 import/export）
- [ ] 新用户引导在第一次打开时显示，之后不再出现
- [ ] 完成最终版本文件夹备份
- [ ] 你能解释为什么要做模块化

---

## 整个项目的总结

完成 TodoFlow 意味着你经历了整个课程的完整旅程，积累了所有核心技能：

### 新增技术清单

| 技术 | 在哪用到 | 你学到了什么 |
|------|---------|------------|
| 状态机 | Iter 1/2 | 状态 + 转换 + 规则，业务逻辑的核心模式 |
| 看板视图 | Iter 2 | 同一数据多视图，CSS Grid 多列布局 |
| 拖拽 API | Iter 3 | dragstart/dragover/drop/dragend 四幕剧 |
| 键盘快捷键 | Iter 3 | keydown 事件，焦点感知，避免冲突 |
| 无障碍 ARIA | Iter 4 | role、aria-label、aria-live、焦点管理 |
| ES6 模块 | Iter 5 | import/export，单一职责原则 |

### 工程思维的完整进化

| 迭代 | 学到的工程思维 |
|------|-------------|
| Iter 1 | 组件化设计，状态机概念 |
| Iter 2 | Model-View 分离，视图只是数据的呈现方式 |
| Iter 3 | 事件驱动编程，快捷键可发现性原则 |
| Iter 4 | 无障碍是基础素养，主导 Code Review |
| Iter 5 | 代码分层，单一职责，技术债管理 |

---

## 三个项目的综合对比

完成了三款应用，回头看一下你走过的路：

| 维度 | MoneyTracker | DailyJournal | TodoFlow |
|------|-------------|-------------|---------|
| AI 协作 | L1 照做 | L2 引导 | L3 驾驭 |
| 数据类型 | 结构化 | 半结构化 | 结构化+状态 |
| 交互复杂度 | ⭐ | ⭐⭐ | ⭐⭐⭐⭐ |
| 代码组织 | 单文件 | 单文件 | 多模块 |
| 重点 | 数据+存储 | 渲染+安全 | 状态+交互+可访问性 |
| Code Review | 被动接受 | 半主动 | 完全主导 |

你踩过的坑（JSON.stringify/parse、XSS、dragover preventDefault……）  
你写过的 Prompt（从照搬模板到完全自主）  
你审查过的代码（从相信 AI 到独立判断）  

**这些构成了你作为独立开发者的真实能力。**

---

## 结语：你现在能做什么

完成这三个项目后，你已经具备：

**技术能力**：
- 能独立做一个完整的纯前端应用（HTML + CSS + JS）
- 知道如何选择、引入和使用第三方库
- 知道如何保证应用的安全性和稳定性

**AI 协作能力**：
- 能写出清晰、准确的需求 Prompt
- 能判断 AI 生成的代码是否正确
- 能识别和修复 AI 犯的错误
- 能让 AI 审查代码质量

**工程思维**：
- 先设计数据，再写代码
- MVP 思维，迭代进化
- 防御性编程，考虑边界情况
- 版本管理意识，重要版本留快照

这些能力让你可以用 Vibe Coding 的方式，继续去构建你脑海中想做的任何应用。

**去做吧。**
