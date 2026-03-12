# TodoFlow iter-5 — 提示词参考

## 背景

iter-5 的核心主题是**代码重构与模块化**：将 iter-4 的单文件 `app.js`（~700 行）拆分为 ES6 模块架构，并新增首次使用引导（Onboarding）。

---

## Prompt 1 — 单函数模块化热身

**训练目标**：体验把一个函数提取到独立模块，掌握 `export` / `import` 的基础语法。

```
我有一段 JavaScript 代码，里面包含 announceToScreenReader 函数：

function announceToScreenReader(msg) {
  const el = document.getElementById('sr-announce');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
}

请帮我把它提取到一个单独的文件 modules/announce.js，
使用 ES6 export 语法导出该函数。
然后告诉我在 app.js 里应该怎么用 import 语句引入它。
```

**预期结果**：
- `modules/announce.js` 只有一个 `export function announceToScreenReader(msg)`
- `app.js` 顶部加 `import { announceToScreenReader } from './modules/announce.js';`
- HTML `<script>` 必须改为 `type="module"`

---

## Prompt 2 — 整体模块架构拆分

**训练目标**：学会按"关注点分离"原则把单文件应用拆成多个模块，理解各模块的职责边界。

```
我有一个 TodoFlow 任务管理应用，目前所有逻辑都写在一个 app.js（约700行）里。
功能包括：localStorage 数据存储、筛选逻辑、DOM 渲染、拖拽处理、键盘快捷键。

请帮我制定一个模块拆分方案，把它拆成以下文件：
- modules/taskStore.js  — 数据 CRUD 和 localStorage
- modules/filters.js    — 筛选状态和 getFilteredTasks()
- modules/taskRenderer.js — DOM 渲染函数
- modules/dragDrop.js   — 拖拽事件处理
- modules/shortcuts.js  — 键盘快捷键绑定
- modules/announce.js   — 无障碍屏幕阅读器通知
- app.js               — 入口，组合以上模块

对于每个模块，请说明：
1. 它 export 哪些东西
2. 它 import 哪些依赖
3. 有什么需要注意的循环依赖风险
```

**预期结果**：清晰的模块依赖图，无循环依赖，`app.js` 作为唯一的"胶水层"。

---

## Prompt 3 — 新用户引导 Onboarding

**训练目标**：学会用 `localStorage` 实现"首次运行检测"，用多步骤 overlay 构建引导流程。

```
为我的 TodoFlow 应用添加一个新用户引导功能：

需求：
1. 只在用户第一次打开应用时显示（检测 localStorage 中是否有 'todoflow-onboarded' 键）
2. 引导分 3 步：
   - 第1步：欢迎介绍，告诉用户这是个任务管理工具
   - 第2步：介绍两种视图（列表视图和看板视图）
   - 第3步：介绍键盘快捷键
3. 每步有"下一步"按钮，最后一步有"开始使用"按钮
4. 底部显示步骤圆点指示器（当前步高亮）
5. 完成后设置 localStorage.setItem('todoflow-onboarded', '1')，隐藏引导

请帮我实现：
- HTML：引导 overlay 的结构（3 个 step div）
- CSS：overlay 全屏半透明背景，面板居中，步骤切换时 hidden 属性控制显隐
- JavaScript：checkAndShowOnboarding() 函数，管理步骤跳转和完成逻辑
```

**预期结果**：
- 首次访问显示引导，完成后不再显示
- 清除 localStorage 后可重新触发（用于测试）
- 无障碍：打开时焦点移到第一个按钮，完成后焦点回到任务输入框
