# TodoFlow iter-4 — 验收检查清单

## 一、ARIA 结构属性
- [ ] `#task-list` 有 `role="list"` 和 `aria-label`
- [ ] 每个 `.task-card` 有 `role="listitem"` 和包含标题/状态/优先级的 `aria-label`
- [ ] 看板列 `<div class="board-col">` 有 `role="region"` 和 `aria-label`
- [ ] 看板列内 `<ul>` 有 `role="list"`
- [ ] 编辑面板 `<aside>` 有 `role="dialog"` `aria-modal="true"` `aria-labelledby`
- [ ] 视图切换按钮有正确的 `aria-pressed`（激活时 true，未激活时 false）
- [ ] 过滤按钮组有 `role="group"` 和 `aria-label`，每个过滤按钮有 `aria-pressed`
- [ ] 状态/优先级按钮组有 `role="group"`，各按钮有 `aria-pressed`
- [ ] 表单输入框有 `aria-label`（标题、优先级、截止日期输入框）
- [ ] 纯装饰性元素（优先级点、drag-handle 图标）有 `aria-hidden="true"`
- [ ] 状态栏有 `role="status"` 和 `aria-live="polite"`
- [ ] 看板列计数角标有 `aria-live="polite"`

## 二、屏幕阅读器公告
- [ ] 添加任务后，朗读："已添加任务：XXX"
- [ ] 删除任务后，朗读："任务'XXX'已删除"
- [ ] 完成/取消完成任务后，朗读状态变化
- [ ] 保存编辑面板后，朗读："任务'XXX'已保存"
- [ ] 键盘导航（↑↓）时，朗读选中任务名称
- [ ] Alt+↑↓ 重排后，朗读新位置
- [ ] Alt+←→ 切换列后，朗读新列名称

## 三、焦点管理
- [ ] 打开编辑面板时，焦点自动移入"标题"输入框
- [ ] 关闭编辑面板时，焦点归还到打开前的元素
- [ ] 打开快捷键帮助时，焦点移到"关闭"按钮
- [ ] 添加任务后，焦点留在任务标题输入框
- [ ] 删除任务后，焦点移到任务标题输入框
- [ ] 页面首次加载时，焦点在任务标题输入框

## 四、键盘替代拖拽
- [ ] 在列表视图中选中任务后：Alt+↑ 将任务上移一位，刷新后顺序保持
- [ ] Alt+↓ 将任务下移一位
- [ ] 到达顶部/底部时，Alt+↑/↓ 不继续操作（不报错）
- [ ] 在看板视图中选中任务后：Alt+→ 将任务移到下一列
- [ ] Alt+← 将任务移到上一列
- [ ] 已在最左列（todo），Alt+← 不触发任何操作
- [ ] 已在最右列（done），Alt+→ 不触发任何操作

## 五、:focus-visible 样式
- [ ] 使用键盘 Tab 导航时，所有可交互元素有可见的焦点环（蓝色 outline）
- [ ] 使用鼠标点击时，焦点环不显示（`:focus:not(:focus-visible)` 无 outline）
- [ ] 选中的 task-card（.selected）有蓝色边框
- [ ] 编辑面板中的输入框取得焦点时有边框颜色变化

## 六、屏幕阅读器实测（可选，条件允许时）
- [ ] 用 NVDA 或 VoiceOver 打开，Tab 能遍历所有可交互元素
- [ ] 测试添加任务时能听到新增任务的公告
- [ ] 测试 Alt+↑↓ 时能听到位置变化公告

## 七、代码自查（Code Review）
- [ ] 所有 `aria-pressed` 属性在 JS 中与 `.active` class 保持同步
- [ ] `announceToScreenReader()` 先清空再拼赋值，确保重复内容也能触发朗读
- [ ] `prePanelFocus` 在打开面板时保存、关闭时恢复、归还后清 null
- [ ] 没有 `aria-hidden="true"` 被误加在可聚焦元素上
