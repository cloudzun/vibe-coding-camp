# TodoFlow iter-5 — 验收清单

## 前置条件
- [ ] iter-5/starter/ 文件与 iter-4/completed/ 完全一致
- [ ] iter-5/completed/ 包含：index.html、style.css、app.js、modules/（6 个文件）
- [ ] `index.html` 中 `<script>` 标签带有 `type="module"`
- [ ] 在现代浏览器（Chrome / Firefox / Edge 最新版）中直接打开可正常运行（需要 HTTP 服务器，不能用 `file://` 协议）

---

## 一、模块结构验证

### 1.1 文件存在性
- [ ] `modules/taskStore.js` 存在
- [ ] `modules/filters.js` 存在
- [ ] `modules/taskRenderer.js` 存在
- [ ] `modules/dragDrop.js` 存在
- [ ] `modules/shortcuts.js` 存在
- [ ] `modules/announce.js` 存在

### 1.2 导入/导出正确性
- [ ] `app.js` 顶部有 `import` 语句，从所有模块引入对应函数
- [ ] 每个模块只 `export` 自己负责的内容，没有"大杂烩"
- [ ] 没有循环依赖（A → B → A）
- [ ] `dragDrop.js` 中对 `taskStore.js` 的调用使用动态 `import()` 或通过参数传入，避免循环

### 1.3 window.__tf 桥接
- [ ] `app.js` 中设置了 `window.__tf = { ... }`
- [ ] `window.__tf` 包含：`handleDragStart`、`handleDragEnd`、`handleDragOverCard`、`handleDropOnCard`、`handleCardClick`、`toggleTaskDoneById`、`openEditPanel`
- [ ] `taskRenderer.js` 中 innerHTML 内联事件用 `window.__tf.*` 调用
- [ ] 打开控制台，在 HTML 渲染后输入 `window.__tf`，可看到对象（不报 undefined）

---

## 二、功能回归测试

所有 iter-4 功能在模块化后应保持不变：

### 2.1 核心任务操作
- [ ] 添加任务（输入标题回车）
- [ ] 勾选复选框切换完成状态
- [ ] 点击任务卡片打开编辑面板
- [ ] 在编辑面板修改标题/描述/截止日期/标签并保存
- [ ] 删除任务，有 `.removing` 淡出动画（约 220ms）

### 2.2 视图切换
- [ ] 点击"列表视图"/"看板视图"按钮切换
- [ ] `aria-pressed` 属性随视图状态正确更新
- [ ] 看板视图展示三列（待办/进行中/已完成），各列任务数量正确

### 2.3 拖拽
- [ ] 列表视图：拖动卡片重新排序，松手后顺序固定
- [ ] 看板视图：拖动卡片到不同列，任务状态改变

### 2.4 筛选
- [ ] 优先级筛选：点击高/中/低按钮，只显示对应任务
- [ ] 状态筛选：点击待办/进行中/完成按钮，只显示对应任务
- [ ] 搜索输入框：实时过滤任务标题
- [ ] `aria-pressed` 在激活的筛选按钮上为 `"true"`

### 2.5 键盘快捷键
- [ ] `N` — 聚焦任务输入框
- [ ] `/` — 聚焦搜索框
- [ ] `↑` / `↓` — 在列表视图中移动选中项
- [ ] `Enter` — 打开选中任务的编辑面板
- [ ] `D` — 删除选中任务
- [ ] `Alt+↑` / `Alt+↓` — 在列表中上下移动选中任务的位置
- [ ] `Alt+←` / `Alt+→` — 在看板视图中改变任务状态（左移/右移一列）
- [ ] `?` — 打开/关闭快捷键面板
- [ ] `Esc` — 关闭编辑面板或快捷键面板

### 2.6 无障碍（继承自 iter-4）
- [ ] `sr-announce` 区域在操作后有文本更新
- [ ] 打开编辑面板后焦点移动到面板内
- [ ] 关闭面板后焦点恢复到触发元素
- [ ] 键盘可访问所有交互元素（Tab 能到所有按钮/输入）

---

## 三、Onboarding 引导

### 3.1 首次启动
- [ ] 清除 localStorage（DevTools → Application → Local Storage → Clear All）后刷新
- [ ] 页面加载后显示全屏半透明遮罩和居中面板
- [ ] 默认显示第 1 步，「dot1」有 `.active` 类
- [ ] 焦点自动移到第 1 步的"下一步"按钮

### 3.2 步骤切换
- [ ] 点击"下一步"显示第 2 步，dot2 高亮，dot1 不高亮
- [ ] 点击第 2 步的"下一步"显示第 3 步，dot3 高亮
- [ ] 每步内容不同（第 1 步欢迎、第 2 步视图介绍、第 3 步快捷键介绍）

### 3.3 完成引导
- [ ] 点击第 3 步的"开始使用"按钮，overlay 隐藏
- [ ] `localStorage.getItem('todoflow-onboarded')` 返回 `'1'`
- [ ] 焦点自动移到任务标题输入框

### 3.4 记忆功能
- [ ] 完成引导后刷新页面，引导不再显示
- [ ] 清除 localStorage 后刷新，引导重新显示

---

## 四、HTTP 服务器要求

ES6 模块必须通过 HTTP(S) 协议加载，`file://` 会报 CORS 错误：

```bash
# Python（推荐用于快速测试）
python -m http.server 8080

# Node.js（如已安装）
npx serve .

# VS Code：安装 Live Server 扩展，右键 index.html → Open with Live Server
```

- [ ] 验证：浏览器控制台没有 `CORS` 相关错误
- [ ] 验证：Network 面板下可看到各 `.js` 模块文件被独立加载（type: script）

---

## 五、代码自审

- [ ] 没有 `console.log` 调试语句遗留在 completed 代码里
- [ ] `escapeHtml()` 函数覆盖了所有用户输入的 innerHTML 插入点
- [ ] 每个模块文件顶部有注释说明其职责
- [ ] `app.js` 是唯一调用 `document.addEventListener('DOMContentLoaded', ...)` 的地方
