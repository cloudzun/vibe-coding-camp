# Prompts — TodoFlow Iteration 1：骨架搭建

> **AI 协作等级**：L3（学员驾驭 AI）  
> **预计耗时**：2 小时

---

## 课堂练习：先独立设计数据结构（5 分钟）

> 在纸上写出一条任务应该包含哪些字段，不准问 AI！  
> 完成后再和参考答案对比。

---

## Prompt 1-1：搭建基础页面

**发送给 AI 的内容**：
```
请帮我搭建一个待办事项应用 TodoFlow 的基础页面，包含以下部分：

布局（从上到下）：
1. 顶部工具栏（.topbar）
   - 左边：应用名称 "✅ TodoFlow"
   - 右边：搜索框 + "📋 列表" 和 "🗂 看板" 两个视图切换按钮

2. 任务输入区（.input-section）
   - 一个文字输入框 + 一个"＋ 添加"按钮
   - 使用 <form> 标签，提交时阻止页面刷新

3. 主内容区（.main-content）
   - 列表视图容器（id="list-view"）
   - 看板视图容器（id="board-view"，默认 display:none）

4. 底部状态栏（.statusbar）
   - 显示：待办：0  进行中：0  已完成：0

任务数据结构：
{
  id: 'task_XXX',
  title: '任务标题',
  status: 'todo',      // todo | in_progress | done
  priority: 'medium',  // high | medium | low
  dueDate: '',
  createdAt: Date.now(),
  order: 0
}

样式：
- 最大宽度 900px，居中
- 顶部工具栏固定，白色背景
- 卡片式设计，圆角边框
- 全局字体：系统默认字体
```

---

## Prompt 1-2：任务基础交互

**发送给 AI 的内容**：
```
请帮我实现任务的基础交互：

1. 提交表单：创建新任务（状态默认 todo），追加到列表最前
2. 任务卡片（.task-card）：
   - 左边：checkbox（勾选 = 完成，取消勾选 = 未完成）
   - 中间：任务标题 + 优先级圆点 + 截止日期（如果有）
   - 右边：删除按钮🗑（鼠标悬停时才显示）
3. 完成任务时，标题加删除线并变灰
4. 所有数据保存到 localStorage（key: 'todoflow-tasks'）
5. 刷新页面后数据保持

底部状态栏根据 status 字段统计并显示数量。
```
