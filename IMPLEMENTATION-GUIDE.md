# 施工指南：Vibe Coding 独立开发者实操营

> **面向对象**：课程施工团队（内容制作、代码编写、素材准备）  
> **配套文档**：PRD-Master.md / PRD-MoneyTracker.md / PRD-DailyJournal.md / PRD-TodoFlow.md  
> **日期**：2026-03-12

---

## 一、文档关系总览

```
PRD-Master.md          ← 总纲：理念、学习路径、技术矩阵、评估体系
  ├── PRD-MoneyTracker.md  ← 第1个产品：5个Iteration的完整设计
  ├── PRD-DailyJournal.md  ← 第2个产品：5个Iteration的完整设计
  └── PRD-TodoFlow.md      ← 第3个产品：5个Iteration的完整设计
```

**阅读顺序**：先通读 Master（约20分钟），理解全局设计意图后，再按顺序读三个子 PRD。

---

## 二、施工产出物清单

每个产品需要交付以下内容，**三个产品 × 5 个 Iteration = 15 组交付物**：

### 2.1 每个 Iteration 需产出

| 产出物 | 说明 | 格式 |
|--------|------|------|
| **starter/** | 本轮迭代的起始文件，学员从这里开始 | HTML/CSS/JS 文件 |
| **completed/** | 本轮迭代的参考完成版 | HTML/CSS/JS 文件 |
| **prompts.md** | 本轮所有 AI 对话的 Prompt 模板 | Markdown |
| **checklist.md** | 本轮出口验收检查清单 | Markdown（可打印） |
| **instructor-notes.md** | 讲师备注（教学要点、易踩坑点、时间把控） | Markdown |

### 2.2 每个产品额外产出

| 产出物 | 说明 |
|--------|------|
| **test-cases.md** | 边界测试用例集（Iteration 4 专用） |
| **offline-backup/** | 离线资源（CDN 库本地副本、mock 数据等） |

### 2.3 整体额外产出

| 产出物 | 说明 |
|--------|------|
| **slides/** | 概念讲解用 PPT/PDF（可复用已有课件风格） |
| **design-tokens.css** | Week 4 整合用的统一设计变量 |

---

## 三、施工顺序与方法

### 3.1 推荐施工顺序

```
Phase 1 ──── MoneyTracker 全部 5 个 Iteration（约 2-3 天）
Phase 2 ──── DailyJournal 全部 5 个 Iteration（约 2-3 天）
Phase 3 ──── TodoFlow 全部 5 个 Iteration（约 3-4 天）
Phase 4 ──── 交叉验证 + 整合素材 + 讲师指南（约 1-2 天）
```

> [!IMPORTANT]
> **必须按产品顺序施工**，不要并行三个产品。因为后一个产品的 starter 文件和 Prompt 设计依赖学员在前一个产品中积累的认知水平。

### 3.2 单个 Iteration 的施工步骤

```
Step 1: 精读 PRD 中该 Iteration 的详细设计
           ↓
Step 2: 编写 completed/ 代码（先做出完成版）
           ↓
Step 3: 从上一轮 completed/ 中剥离本轮新增内容 → 得到 starter/
           ↓
Step 4: 用 starter/ 代码 + PRD 中的 Prompt 模板实际测试一遍
        （模拟学员操作，验证 AI 能生成正确代码）
           ↓
Step 5: 编写 checklist.md（验收清单）和 instructor-notes.md
           ↓
Step 6: 整理并定稿 prompts.md
```

> [!WARNING]
> **Step 4 是最重要的质量关卡**。必须实际用 AI 跑一遍 Prompt，确认生成的代码能达到 completed/ 的水平。不同 AI 模型（Claude / ChatGPT / 通义千问）的输出会有差异，建议至少用两个模型各测一次。

### 3.3 Iteration 间的"接力"规则

```
Iter 1 completed/ ──→ Iter 2 starter/（直接复制）
Iter 2 completed/ ──→ Iter 3 starter/（直接复制）
...以此类推
```

每个 `starter/` = 上一轮的 `completed/` 原封不动拷贝。学员掉队时可以用 `starter/` 直接跟上当前轮次。

---

## 四、代码编写规范

### 4.1 通用规范

| 规范 | 说明 |
|------|------|
| **纯原生** | HTML + CSS + JS，不用任何框架（React/Vue/Tailwind 全不用） |
| **第三方库仅限 CDN** | Chart.js、marked.js、DOMPurify 通过 CDN 引入 |
| **中文注释** | 所有代码注释用中文，面向非代码用户 |
| **注释密度高** | 关键逻辑行上方必须有注释，解释"为什么"而非"做了什么" |
| **命名可读** | 变量名用英文但加中文注释：`const records = []; // 所有记账记录` |
| **不要炫技** | 避免三元嵌套、链式调用过长、位运算等——代码要让非程序员能"大概看懂" |

### 4.2 代码注释标准（示例）

```javascript
// ✅ 好的注释——解释"为什么"
// 用时间戳作为 ID，确保每条记录都不重复
const id = 'record_' + Date.now();

// ❌ 差的注释——翻译代码
// 把 Date.now() 赋值给 id
const id = 'record_' + Date.now();
```

### 4.3 各产品的特殊规范

| 产品 | 特殊要求 |
|------|---------|
| **MoneyTracker** | 全部代码在单文件 `app.js` 中，不拆分 |
| **DailyJournal** | 全部代码在单文件 `app.js` 中，CSS 变量必须用 `:root` 和 `[data-theme]` |
| **TodoFlow** | Iteration 5 重构为多文件模块（`modules/` 目录），用 ES6 `import/export` |

---

## 五、Prompt 模板编写规范

PRD 中已给出部分 Prompt 示例，施工时需补全所有 Prompt 并统一格式。

### 5.1 Prompt 模板格式

```markdown
### Prompt {迭代编号}-{步骤编号}: {功能名称}

**目标**：{一句话说明这个 Prompt 要实现什么}

**发送给 AI 的内容**：
\```
{完整 Prompt 文本}
\```

**AI 预期输出**：{简要描述 AI 应该给出什么}

**学员验证方式**：{怎么确认 AI 输出是正确的}

**常见问题**：
- {AI 可能犯的错 + 怎么修正}
```

### 5.2 Prompt 质量检查清单

- [ ] Prompt 中是否给出了明确的技术约束（纯 HTML/CSS/JS）？
- [ ] 是否提供了现有代码上下文（当 Iter >= 2 时）？
- [ ] 是否有具体的验收标准（不是"做一个XX"，而是"做一个XX，需要满足1/2/3"）？
- [ ] 是否在至少两个 AI 模型上测试通过？

---

## 六、AI 协作阶段的施工要点

PRD 定义了三阶 AI 协作成熟度，施工时需要体现差异：

| 阶段 | 产品 | Prompt 模板风格 | 施工注意 |
|------|------|----------------|---------|
| **L1 照做** | 💰 MoneyTracker | 完整、详尽，学员直接复制发送 | Prompt 要写到"傻瓜式"，不给任何自由发挥空间 |
| **L2 引导** | 📔 DailyJournal | 给出结构框架，关键参数留空让学员填 | 提供"Prompt 骨架" + 填空指导，而非完整 Prompt |
| **L3 驾驭** | ✅ TodoFlow | 只给目标描述，不给 Prompt 模板 | 提供"Prompt 写作指南"和 review checklist |

**具体示例**：

```
L1（MoneyTracker）的 Prompt 模板：
"请帮我创建一个记账应用的基础页面。要求：1. 纯 HTML... 2. 包含... 3. ..."
→ 学员一字不改，直接发

L2（DailyJournal）的 Prompt 骨架：
"请帮我实现 [____] 功能。技术要求：1. [____] 2. [____]。
 当前代码结构如下：[粘贴你的 index.html]"
→ 学员需要填空和补充上下文

L3（TodoFlow）的写作指南：
"本轮目标是实现拖拽排序。请自行编写 Prompt 向 AI 描述你的需求。
 你的 Prompt 应包含：目标、技术约束、现有代码上下文、验收标准。
 写完后与参考 Prompt 对比。"
→ 学员完全自主编写
```

---

## 七、验收与质量门控

### 7.1 施工方自检

每个产品完成后，施工方需通过以下自检：

| 检查项 | 方法 |
|--------|------|
| **代码完整性** | 每个 Iteration 的 starter → completed 路径可通 |
| **Prompt 可用性** | 用 2+ AI 模型实测所有 Prompt，生成结果可用 |
| **Checklist 覆盖** | 验收清单覆盖 PRD 中所有"出口交付物" |
| **文件结构正确** | 目录树与 PRD 中定义的一致 |
| **浏览器兼容** | Chrome + Edge 最新版均正常（双击 HTML 可直接打开） |
| **离线可用** | 断网状态下 starter + completed 仍可运行（CDN 有本地备份） |

### 7.2 交叉验收

建议安排一位**非施工人员**（如讲师本人或另一位同事）扮演"零代码学员"，从 Phase 1 MoneyTracker Iteration 1 开始，完整走一遍所有 15 个 Iteration，记录卡点。

---

## 八、目录结构模板

```
vibecoding-camp/
├── README.md                          （项目总说明）
├── PRD-Master.md                      （总纲 PRD）
├── PRD-MoneyTracker.md                （记账 PRD）
├── PRD-DailyJournal.md                （日记 PRD）
├── PRD-TodoFlow.md                    （待办 PRD）
│
├── money-tracker/                     💰 记账应用
│   ├── iter-1/
│   │   ├── starter/
│   │   │   ├── index.html
│   │   │   ├── style.css
│   │   │   └── app.js
│   │   ├── completed/
│   │   │   ├── index.html
│   │   │   ├── style.css
│   │   │   └── app.js
│   │   ├── prompts.md
│   │   ├── checklist.md
│   │   └── instructor-notes.md
│   ├── iter-2/
│   │   ├── starter/                   (= iter-1/completed/ 的拷贝)
│   │   ├── completed/
│   │   ├── prompts.md
│   │   ├── checklist.md
│   │   └── instructor-notes.md
│   ├── iter-3/ ...
│   ├── iter-4/
│   │   ├── ...
│   │   └── test-cases.md              (边界测试用例)
│   ├── iter-5/ ...
│   └── offline/
│       └── chart.min.js               (Chart.js 离线副本)
│
├── daily-journal/                     📔 日记应用
│   ├── iter-1/ ... iter-5/            (同上结构)
│   └── offline/
│       ├── marked.min.js
│       └── purify.min.js
│
├── todo-flow/                         ✅ 待办应用
│   ├── iter-1/ ... iter-5/            (同上结构)
│   └── offline/                       (无额外库)
│
├── integration/                       🎯 Week 4 整合（可选）
│   ├── design-tokens.css
│   ├── shared-utils.js
│   └── dashboard/
│       └── index.html
│
└── slides/                            📊 课堂演示材料
    ├── concepts/                      (概念讲解 PPT)
    └── demos/                         (现场演示脚本)
```

---

## 九、沟通与问题上报

施工过程中如遇以下情况，请及时上报：

| 情况 | 处理方式 |
|------|---------|
| PRD 中某个功能用纯 JS 难以实现 | 提出替代方案，不要静默删减功能 |
| AI 对某个 Prompt 的输出质量不稳定 | 记录 Prompt + 多次输出样本，一起提交讨论 |
| 发现 PRD 中的前后矛盾 | 以 Master PRD 为准，记录差异 |
| 时间不够完成全部内容 | 优先保证 MoneyTracker 全量 > DailyJournal 全量 > TodoFlow 全量 |

---

> **一句话给施工方**：你们不是在写三个应用的代码，你们是在**编排一场学习体验**。代码只是载体，学员的"啊哈时刻"才是产出。
