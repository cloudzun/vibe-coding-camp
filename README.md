# Vibe Coding 独立开发者实操营

> **面向对象**：课程学员及讲师  
> **版本**：v1.0 | **日期**：2026-03-12

---

## 目录结构

```
vibecoding-camp/
├── README.md                          本文件
│
├── docs/                              📋 课程设计文档（讲师参考）
│   ├── PRD-Master.md                  总纲 PRD（课程整体设计）
│   ├── PRD-MoneyTracker.md            记账应用 PRD
│   ├── PRD-DailyJournal.md            日记应用 PRD
│   ├── PRD-TodoFlow.md                待办应用 PRD
│   └── IMPLEMENTATION-GUIDE.md       施工指南
│
├── textbooks/                         📚 学员教材（学员阅读）
│   ├── textbook-foundations.md        公共基础手册（所有学员必读）
│   ├── textbook-money-tracker.md      MoneyTracker 学习手册
│   ├── textbook-daily-journal.md      DailyJournal 学习手册
│   └── textbook-todo-flow.md          TodoFlow 学习手册
│
├── money-tracker/                     💰 Week 1：记账应用
│   ├── iter-1/  骨架搭建：能看到页面
│   ├── iter-2/  数据与交互：能操作起来
│   ├── iter-3/  体验打磨：好看好用
│   ├── iter-4/  质量提升：稳定可靠（含 test-cases.md）
│   ├── iter-5/  产品完善：可以交付
│   └── offline/ 离线资源（chart.min.js）
│
├── daily-journal/                     📔 Week 2：日记应用
│   ├── iter-1/ ~ iter-5/
│   └── offline/ 离线资源（marked.min.js / purify.min.js）
│
├── todo-flow/                         ✅ Week 3：待办应用
│   ├── iter-1/ ~ iter-5/（iter-5 含 modules/ 目录）
│   └── offline/
│
└── integration/                       🎯 Week 4 整合资源
    └── design-tokens.css
```

---

## 学员快速开始

**第一步：阅读教材**

先阅读 [textbooks/textbook-foundations.md](textbooks/textbook-foundations.md)（公共基础手册），建立整体认知。  
然后在进入每个项目前，阅读对应的学习手册。

| 手册 | 文件 | 适合时机 |
|------|------|---------|
| 📚 公共基础手册 | [textbooks/textbook-foundations.md](textbooks/textbook-foundations.md) | 开营前通读，之后随时查阅 |
| 📚 MoneyTracker 学习手册 | [textbooks/textbook-money-tracker.md](textbooks/textbook-money-tracker.md) | Week 1 开始前，边学边读 |
| 📚 DailyJournal 学习手册 | [textbooks/textbook-daily-journal.md](textbooks/textbook-daily-journal.md) | Week 2 开始前，边学边读 |
| 📚 TodoFlow 学习手册 | [textbooks/textbook-todo-flow.md](textbooks/textbook-todo-flow.md) | Week 3 开始前，边学边读 |

**第二步：按迭代操作**

| 步骤 | 操作 |
|------|------|
| 1 | 进入当前 Iteration 文件夹（如 `money-tracker/iter-2/`） |
| 2 | 打开 `starter/`，这是你的起始代码 |
| 3 | 按照 `prompts.md` 里的提示与 AI 对话 |
| 4 | 完成后对照 `checklist.md` 验收 |
| 5 | 如有困惑，查看 `completed/` 参考答案 |

> **掉队了？** 直接把 `completed/` 复制到本地，跟上当前进度继续学习。

---

## 每个 Iteration 文件说明

| 文件 | 说明 |
|------|------|
| `starter/` | 本轮起始代码（= 上一轮 completed/） |
| `completed/` | 本轮参考完成版 |
| `prompts.md` | AI 对话 Prompt 模板 |
| `checklist.md` | 出口验收清单 |
| `instructor-notes.md` | 讲师备注（教学要点/踩坑点） |
| `test-cases.md` | 边界测试用例（仅 Iteration 4） |

---

## 三款产品学习路径

```
Week 1  💰 MoneyTracker  →  掌握：数据结构 + 表单 + localStorage + 图表
Week 2  📔 DailyJournal  →  掌握：Markdown + 搜索 + 主题 + 响应式
Week 3  ✅ TodoFlow       →  掌握：状态机 + 拖拽 + 组件化 + 无障碍
```

---

## 课程设计文档（讲师）

讲师相关文档存放于 `docs/` 目录：

| 文件 | 说明 |
|------|------|
| [docs/PRD-Master.md](docs/PRD-Master.md) | 课程整体设计、教学目标、五阶段迭代模型 |
| [docs/PRD-MoneyTracker.md](docs/PRD-MoneyTracker.md) | 记账应用的详细教学设计 |
| [docs/PRD-DailyJournal.md](docs/PRD-DailyJournal.md) | 日记应用的详细教学设计 |
| [docs/PRD-TodoFlow.md](docs/PRD-TodoFlow.md) | 待办应用的详细教学设计 |
| [docs/IMPLEMENTATION-GUIDE.md](docs/IMPLEMENTATION-GUIDE.md) | 施工指南（文件命名规范、目录约定） |

---

*"你们不是在写三个应用的代码，你们是在编排一场学习体验。"*
