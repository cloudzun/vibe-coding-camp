# TodoFlow iter-4 — 提示词记录

## Prompt 1：ARIA 属性全面添加

```
请为我的 TodoFlow 应用添加完整的 ARIA 无障碍属性。

要求：
1. 在 HTML 结构中添加：
   - <ul class="task-list"> 添加 role="list" 和 aria-label
   - 每个 <li class="task-card"> 添加 role="listitem" 和完整的 aria-label（包含任务标题、状态、优先级）
   - 看板列的 <ul> 添加 role="list"，<div class="board-col"> 添加 role="region"
   - 视图切换按钮添加 aria-pressed（值随激活状态动态变化）
   - 过滤按钮添加 aria-pressed
   - 编辑面板 <aside> 添加 role="dialog" aria-modal="true" aria-labelledby
   - 表单控件（input/select）添加 aria-label
   - 工具栏添加 role="toolbar"

2. 在 JS 中维护 aria-pressed 状态：
   - 视图切换时同步更新 btn-list-view / btn-board-view 的 aria-pressed
   - 过滤按钮激活时同步 aria-pressed
   - 面板内状态/优先级按钮也要同步 aria-pressed

3. 添加屏幕阅读器公告区：
   - <div id="sr-announce" aria-live="polite" class="sr-only">
   - .sr-only 样式：position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0) 等
   - 提供 announceToScreenReader(msg) 函数，先清空再异步设置，强制重新朗读

以上修改保持已有功能不变，只是叠加无障碍属性。
```

**期望结果：** 更新后的 index.html（带 aria 属性）+ app.js 中的 `announceToScreenReader()` 函数

---

## Prompt 2：键盘替代拖拽（Alt+方向键）

```
在 TodoFlow 中为鼠标拖拽操作添加键盘替代方案。

需求：
1. 列表视图：Alt+↑ 将选中任务向上移动一位；Alt+↓ 向下移动一位
   - 必须有 selectedIndex 处于有效位置
   - 交换相邻两个任务的 order 值
   - 移动后更新 selectedIndex 跟随任务
   - 通过 announceToScreenReader 朗读："任务'xxx'已移动到第 N 位"

2. 看板视图：Alt+← 将选中任务移入左侧列；Alt+→ 移入右侧列
   - 列顺序：todo → in_progress → done
   - 朗读："任务'xxx'移动到进行中列"

3. 在快捷键帮助面板的表格里增加这两组快捷键的说明

注意：Alt+Arrow 应在 keydown 监听器中最先处理（在 inInput 判断之前），
因为用户可能在列表视图已选中任务但当前焦点在别处。
```

**期望结果：** `reorderSelectedTask(direction)` + `shiftSelectedTaskColumn(direction)` 函数，以及快捷键帮助更新

---

## Prompt 3：焦点管理

```
优化 TodoFlow 的焦点管理，让键盘用户体验更顺畅。

要求：
1. 打开编辑面板时：
   - 记录打开前的焦点元素：prePanelFocus = document.activeElement
   - 用 requestAnimationFrame 将焦点移入面板的"标题"输入框

2. 关闭编辑面板时：
   - 把焦点归还到 prePanelFocus（如果其 .focus() 可用）
   - 清除 prePanelFocus = null

3. 添加任务后：
   - 保持焦点在任务标题输入框（支持快速连续添加）
   - 通过 announceToScreenReader 朗读已添加的任务名

4. 删除任务后：
   - selectedIndex 重置为 -1
   - 焦点回到任务标题输入框

5. 打开快捷键帮助面板时：
   - 将焦点移到"关闭"按钮（使得按 Tab 即可在表格内导航，Esc 可关闭）

在所有以上场景中调用 announceToScreenReader，让屏幕阅读器用户得到操作反馈。
```

**期望结果：** 更新后的 `openEditPanel()`、`closeEditPanel()`、`deleteTask()`、表单 submit handler 和 `toggleShortcutsHelp()`
