# TodoFlow iter-4 — 讲师笔记

## 教学目标

本次迭代专注于**无障碍开发（Accessibility）**，让学员从"能用"走向"所有人都能用"：

1. **ARIA 语义** — 让屏幕阅读器理解界面结构
2. **键盘替代拖拽** — 不能使用鼠标的用户也能完成所有操作
3. **焦点管理** — 操作完成后，焦点应该去哪里？

---

## 核心概念讲解

### 1. "渐进增强"的 ARIA 哲学

ARIA（Accessible Rich Internet Applications)不是让元素变得可交互，
而是**告诉屏幕阅读器"这个元素是什么"**。

```
原则：第一步用语义化 HTML 标签；第二步，当原生语义不足时才加 ARIA。
```

常见误区表：

| 误区 | 正确做法 |
|------|---------|
| 把所有 div 都加 role | 优先用 `<button>` `<nav>` `<main>` 等语义标签 |
| 给装饰图标不加 aria-hidden | 装饰性内容必须 `aria-hidden="true"` |
| aria-pressed 忘记在 JS 里同步 | 所有状态变化都要同步 aria 属性 |

---

### 2. aria-live 的工作原理

`aria-live="polite"` 区域：当内容改变时，屏幕阅读器在用户空闲时朗读。

```html
<div id="sr-announce" aria-live="polite" class="sr-only"></div>
```

```js
function announceToScreenReader(msg) {
  const el = document.getElementById('sr-announce');
  el.textContent = '';                              // 先清空
  requestAnimationFrame(() => { el.textContent = msg; });  // 再设置
}
// 为什么要先清空？因为如果内容一样，aria-live 不会重新朗读。
```

课堂演示：用 Windows 自带讲述人（Win+Enter）或 Chrome + ChromeVox，
演示添加任务时能听到"已添加任务：开会准备"。

---

### 3. 焦点管理三原则

1. **打开弹窗/面板** → 焦点移入弹窗，通常是第一个可交互元素
2. **关闭弹窗/面板** → 焦点归还到触发弹窗的元素
3. **删除/操作完成** → 焦点移到合理的"下一步操作"位置（本例：输入框）

```js
// 保存触发点
let prePanelFocus = null;

function openEditPanel(id) {
  prePanelFocus = document.activeElement;  // 记录
  // ...
  requestAnimationFrame(() => document.getElementById('panel-title').focus());
}

function closeEditPanel() {
  // ...
  if (prePanelFocus) prePanelFocus.focus();  // 归还
  prePanelFocus = null;
}
```

---

### 4. 键盘替代：让拖拽"文字化"

用 Alt+方向键替代拖拽，核心是**操作相同的数据结构**：

```js
// 列表视图：交换相邻 order 值
function reorderSelectedTask(direction) {
  const task      = filtered[selectedIndex];
  const neighbour = filtered[selectedIndex + direction];
  [task.order, neighbour.order] = [neighbour.order, task.order];
  selectedIndex += direction;  // 跟随任务
  // ...
}

// 看板视图：修改 status
function shiftSelectedTaskColumn(direction) {
  const cols   = ['todo', 'in_progress', 'done'];
  const newCol = cols[cols.indexOf(task.status) + direction];
  if (newCol) task.status = newCol;
}
```

教学重点：**键盘用户需要"公告"**，鼠标用户看到的视觉反馈（拖拽动画）对他们不可见。
所以每次操作后必须调用 `announceToScreenReader()`。

---

## 课堂节奏建议

| 阶段 | 时间 | 内容 |
|------|------|------|
| 引入：为什么做无障碍 | 10 min | 数据：全球10亿+残障人士；品牌形象；法规要求 |
| ARIA 概念讲解 | 15 min | role / aria-label / aria-live / aria-pressed 四类 |
| 学员添加 ARIA 属性 | 20 min | Prompt 1 → 用 Chrome DevTools 无障碍工具验证 |
| 焦点管理讲解与实现 | 20 min | Prompt 3 → 演示打开面板焦点跳入 |
| Alt+方向键 | 20 min | Prompt 2 → 测试键盘完整操作任务 |
| 代码自查 | 15 min | CheckList 中的代码自查部分 |

---

## Chrome DevTools 无障碍验证方法

1. 右键点击元素 → Inspect
2. 切到 **Accessibility** 标签
3. 查看 Computed Properties 里的 role、name、state
4. 检查 `aria-pressed` 是否为 true/false（而不是字符串 "active"）

---

## 常见问题预警

1. **aria-pressed 只加了 HTML 忘记 JS 同步** → 需要在每次状态变更后 `btn.setAttribute('aria-pressed', 'true/false')`
2. **announceToScreenReader 内容相同不朗读** → 必须先 `el.textContent = ''` 清空再设值
3. **prePanelFocus 对象已被删除后 .focus() 报错** → 加 `if (prePanelFocus && prePanelFocus.isConnected) prePanelFocus.focus()`
4. **Alt+↑↓ 在文本框内也触发** → Alt+Arrow 处理必须在 `inInput` 判断之前（本例已处理）
5. **aria-label 没有随状态更新** → 每次 renderTaskList 时要重新生成带最新状态的 aria-label
