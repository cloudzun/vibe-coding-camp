# TodoFlow iter-5 — 讲师笔记

## 本节教学目标

1. **理解模块化价值**：为什么 700 行的单文件需要拆分？
2. **掌握 ES6 import/export 语法**：named exports、re-exports、dynamic imports
3. **识别并解决模块化的常见挑战**：循环依赖、inline 事件处理器与模块作用域的冲突
4. **实现产品级 Onboarding UX**：首次运行检测、多步骤引导、焦点管理

---

## 一、为什么要拆模块

### "意大利面代码"的痛点

当 `app.js` 超过 500 行后，常见问题：
- **找代码难**：改一个拖拽 bug，需要翻遍整个文件
- **并行开发难**：两人修改同一文件，Git 合并冲突不断
- **测试难**：想测 `getFilteredTasks()` 但它依赖全局状态
- **复用难**：想在另一个项目用相同的 `announceToScreenReader`，只能复制粘贴

### 模块化带来的收益

| 维度 | 单文件 | 模块化 |
|------|--------|--------|
| 可读性 | 需要上下滚动 | 每个文件 < 150 行，职责清晰 |
| 可维护性 | 修改一处可能影响全局 | 改动局部，接口不变即安全 |
| 可测试性 | 函数耦合全局变量 | 纯函数可单独测试 |
| 可复用性 | 整个文件打包 | 按需 import 单个函数 |

**课堂引导问题**：看看我们的模块列表，能猜到每个文件的职责吗？（让学生先猜）

---

## 二、ES6 import/export 语法精讲

### Named Export（命名导出）

```javascript
// modules/announce.js
export function announceToScreenReader(msg) {
  //...
}
// 也可以先定义，文件末尾统一导出：
// export { announceToScreenReader };
```

### Named Import（命名导入）

```javascript
// app.js
import { announceToScreenReader } from './modules/announce.js';
// 注意：路径必须写完整，包含 .js 后缀（浏览器环境）
```

### 引入多个

```javascript
import { loadTasks, saveTasks, addTask, tasks } from './modules/taskStore.js';
```

### 重命名（避免命名冲突）

```javascript
import { render as renderList } from './modules/taskRenderer.js';
```

### type="module" 的特性

```html
<script type="module" src="app.js"></script>
```

- 自动 `defer`（等 DOM 解析完才执行，iter-4 的 `DOMContentLoaded` 还是需要保留）
- 模块作用域隔离（全局变量不泄漏到 `window`）
- 只能在 HTTP(S) 协议下工作（`file://` 会报 CORS 错误）
- 相同 URL 的模块只会下载一次（浏览器自动缓存）

---

## 三、核心挑战：inline 事件处理与模块作用域

### 问题复现

```html
<!-- index.html 里的 innerHTML 渲染结果 -->
<li ondragstart="handleDragStart(event, 1)">...</li>
```

```javascript
// modules/taskRenderer.js（模块）
import { handleDragStart } from './dragDrop.js';

// 渲染时生成 HTML 字符串
li.innerHTML = `<li ondragstart="handleDragStart(event, ${t.id})">`;
// ❌ 运行时报错："handleDragStart is not defined"
// 因为 inline onclick 属性在全局作用域查找函数，
// 而模块作用域里的函数对全局不可见！
```

### 解决方案：window.__tf 桥接模式

```javascript
// app.js（入口，可以访问所有模块的导入）
import { handleDragStart, handleDragEnd } from './modules/dragDrop.js';

// 将函数挂到 window 上，让 inline 事件处理器可访问
window.__tf = {
  handleDragStart,
  handleDragEnd,
  // ...
};
```

```javascript
// modules/taskRenderer.js（渲染模块）
// 不需要 import dragDrop 函数，直接通过 window.__tf 引用
innerHTML = `<li ondragstart="window.__tf.handleDragStart(event, ${t.id})">`;
// ✅ 有效！window 是全局对象，inline 处理器可以访问
```

**教学重点**：
- `__tf` 是 TodoFlow 的命名空间前缀，避免与其他全局变量冲突
- 这是一种"有意为之的妥协"，不是最优解，但清晰可控
- 更好的方式是用事件委托（Event Delegation），但那需要更多重构

---

## 四、循环依赖的识别与解决

### 问题场景

```
taskStore.js → (被导入)
dragDrop.js  → import { saveTasks } from './taskStore.js'
taskStore.js → import { handleDrop } from './dragDrop.js'  ← 循环！
```

浏览器处理循环依赖时，模块可能处于"未完成初始化"状态，导致变量是 `undefined`。

### 解决方案：动态 import()

```javascript
// dragDrop.js 中的 handleDropOnColumn
async function handleDropOnColumn(e, status) {
  // 动态导入，在需要时才加载，此时 taskStore.js 已初始化完毕
  const { saveTasks, tasks } = await import('./taskStore.js');
  // ...
}
```

**课堂类比**：就像两个同学互相等对方先自我介绍，谁都等着谁。动态 import 的意思是"我先自我介绍完，你什么时候需要我再来找我"。

---

## 五、Onboarding UX 模式

### 首次运行检测

```javascript
function checkAndShowOnboarding() {
  if (localStorage.getItem('todoflow-onboarded')) return; // 已完成过
  // 显示引导...
}

function finishOnboarding() {
  localStorage.setItem('todoflow-onboarded', '1'); // 记录完成
  overlay.hidden = true;
}
```

### 多步骤管理

```javascript
// 用 hidden 属性控制步骤显隐（比 display:none 更语义化）
function showStep(n) {
  for (let i = 1; i <= 3; i++) {
    document.getElementById(`onboarding-step${i}`).hidden = (i !== n);
    document.getElementById(`dot${i}`).classList.toggle('active', i === n);
  }
}
```

### 焦点管理（无障碍要求）

```javascript
// 打开引导时：焦点到第一个操作按钮
requestAnimationFrame(() => document.getElementById('onboarding-next1').focus());

// 完成引导时：焦点到应用主要输入区域
document.getElementById('task-title-input').focus();
```

---

## 六、课堂节奏建议

| 时间 | 内容 | 方法 |
|------|------|------|
| 0–10 min | 展示"重构前"（iter-4 700行的 app.js）vs "重构后"（模块目录） | 对比演示，让学生说感受 |
| 10–25 min | Prompt 1：单函数提取 `announce.js` | 学生跟做，讲 export/import 语法 |
| 25–50 min | Prompt 2：完整模块规划 | 分组画依赖图，再参考完成版 |
| 50–65 min | 讲解 `window.__tf` 问题与解决方案 | 现场重现错误，再给解决方案 |
| 65–80 min | Prompt 3：Onboarding 功能 | 学生独立完成，讲师观察 |
| 80–90 min | 验收清单检查 + 课程总结 | 分享 completed 代码 |

---

## 七、常见错误汇总

### 错误 1：文件协议 CORS 报错
```
Access to script at 'file:///...modules/taskStore.js' has been blocked by CORS policy
```
**原因**：ES6 modules 必须通过 HTTP 服务器加载。  
**解决**：`python -m http.server 8080` 或 VS Code Live Server 插件

### 错误 2：路径不加 .js 后缀
```javascript
import { tasks } from './modules/taskStore'; // ❌
import { tasks } from './modules/taskStore.js'; // ✅
```
**原因**：Node.js 可以省略后缀，浏览器不行。

### 错误 3：inline 事件 "is not defined"
```
Uncaught ReferenceError: handleDragStart is not defined
```
**原因**：忘记设置 `window.__tf` 桥接，或者 innerHTML 里用的是 `handleDragStart` 而非 `window.__tf.handleDragStart`。

### 错误 4：shared array 引用丢失
```javascript
// ❌ 错误写法：重新赋值导致引用断开
export let tasks = [];
function loadTasks() {
  tasks = JSON.parse(localStorage.getItem('todoflow-tasks')) || [];
  // 其他模块里 import 的 tasks 还是旧的空数组！
}

// ✅ 正确写法：修改数组内容，保持引用
export let tasks = [];
function loadTasks() {
  const saved = JSON.parse(localStorage.getItem('todoflow-tasks')) || [];
  tasks.length = 0;
  tasks.push(...saved);
}
```

### 错误 5：忘记 DOMContentLoaded
```javascript
// ❌ 模块顶层直接 querySelector，可能在 DOM ready 前执行
const form = document.getElementById('add-task-form');

// ✅ 放在 DOMContentLoaded 回调里（type="module" 虽然自动 defer，但显式写更清晰）
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('add-task-form');
  // ...
});
```
