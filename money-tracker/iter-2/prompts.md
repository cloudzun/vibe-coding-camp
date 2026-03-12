# Prompts — MoneyTracker Iteration 2：数据与交互

> **AI 协作等级**：L1 照做（过渡中，学员开始尝试小幅修改 Prompt）  
> **预计耗时**：3 小时

---

## 概念前置：先理解数据结构

在发 Prompt 之前，请先看讲师写在白板上的内容：

```
一条记账记录 = 一个 JavaScript 对象

{
  id: "record_001",       ← 唯一编号（用时间戳）
  amount: 28.5,           ← 金额（数字）
  type: "expense",        ← 收入还是支出
  category: "餐饮",       ← 分类
  date: "2026-03-12",     ← 日期
  note: "午餐"            ← 备注
}
```

---

## Prompt 2-1：实现"添加记录"功能

**目标**：点击"记一笔"按钮后，数据保存到 localStorage，列表实时更新。

**发送给 AI 的内容**：
```
请帮我完善 app.js，实现记账功能。

背景：我有一个记账应用，index.html 包含 id 为 "record-form" 的表单和 id 为 "record-list" 的列表。

需要实现：
1. 用数组 records = [] 存储所有记账记录
2. 每条记录格式：{ id, amount, type, category, date, note }
   - id: 用时间戳生成（"record_" + Date.now()）
   - type 默认为 "expense"
3. 点击"记一笔"按钮时：
   - 读取表单中 id="amount"、"category"、"date"、"note" 的值
   - 创建新记录对象，插入数组最前面（最新的在上面）
   - 保存到 localStorage（key: "money-records"）
   - 在 record-list 列表中渲染所有记录
   - 提交后清空表单，日期重置为今天
4. 页面加载时，从 localStorage 读取已保存的记录并渲染
5. 每条记录显示：分类 + 备注 + 日期（左侧），金额（右侧）
6. 暂时不显示删除按钮（下个 Prompt 加）

用中文写注释，解释每个函数的作用。
```

**AI 预期输出**：完整的 app.js，包含 `loadRecords()`、`saveRecords()`、`renderList()`、`addRecord()` 函数。

**学员验证方式**：
1. 替换 `app.js` 内容
2. 刷新浏览器，填写表单点"记一笔"
3. 确认记录出现在列表中
4. **关键测试**：刷新页面，记录还在 → 证明 localStorage 有效

---

## Prompt 2-2：添加"删除记录"功能

**目标**：每条记录有删除按钮，点击后从列表和存储中移除。

**发送给 AI 的内容**：
```
请在现有 app.js 代码基础上，为每条记录添加删除功能。

要求：
1. 渲染每条记录时，在右侧添加一个"删除"按钮
2. 点击删除时：
   - 从 records 数组中移除对应记录（用 id 匹配）
   - 更新 localStorage
   - 重新渲染列表
3. 没有任何记录时，显示提示文字"还没有记录，来记第一笔吧 ✏️"

当前 app.js 代码如下：
[把你当前的 app.js 完整内容粘贴在这里]
```

**AI 预期输出**：更新后的 `app.js`，包含 `deleteRecord(id)` 函数。

**学员验证方式**：

| 测试操作 | 预期结果 |
|---------|---------|
| 添加一条记录 | 列表出现新记录，表单清空 |
| 刷新页面 | 记录仍然存在 |
| 点"删除" | 记录从列表消失 |
| 刷新页面 | 被删除的记录不再出现 |
| 删完所有记录 | 显示"还没有记录"提示 |

**常见问题**：
- **问题**：点删除没效果 → 检查 AI 是否正确使用了 `onclick="deleteRecord(id)"` 格式，或者是否把 `deleteRecord` 定义为全局函数（不在某个函数内部）
- **问题**：刷新后记录消失 → 检查 `loadRecords()` 是否在 `DOMContentLoaded` 里被调用
