# Prompts — MoneyTracker Iteration 3：体验打磨

> **AI 协作等级**：L1→L2 过渡（学员开始自主描述需求，尝试修改模板）  
> **预计耗时**：2 小时

---

## Prompt 3-1：引入 Chart.js 并绘制支出饼图

**目标**：通过 CDN 引入 Chart.js，按分类统计本月支出并绘制饼图。

**发送给 AI 的内容**：
```
我正在做一个记账应用，现在要添加支出分类饼图。

技术要求：
1. 在 index.html 的 <head> 中通过 CDN 引入 Chart.js：
   <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
2. 在页面中添加一个 <canvas id="expense-chart"> 用于绘图
3. 在 app.js 中添加 renderChart() 函数：
   - 只统计本月（当前年月）的支出记录（type === "expense"）
   - 按 category 分类汇总金额
   - 用 Chart.js 的饼图（type: 'pie'）显示各分类占比
   - 如果没有支出数据，显示"暂无支出数据"文字
   - 每次添加或删除记录时，调用 renderChart() 更新图表
4. 注意：用一个变量存储 Chart 实例，更新时调用 .update() 而不是重新创建，避免图表叠加

当前 app.js 关键代码：
[粘贴你的 app.js 中 addRecord 和 deleteRecord 函数]
```

**学员验证方式**：
1. 记录几条不同分类的支出
2. 能看到饼图按分类显示占比
3. 删除记录后饼图自动更新

---

## Prompt 3-2：添加本月收支汇总

**目标**：在页面顶部显示本月总收入、总支出、结余。

**发送给 AI 的内容**：
```
请在记账应用顶部添加本月汇总区域，显示三个数字：
1. 本月总收入（绿色）
2. 本月总支出（红色）
3. 本月结余 = 收入 - 支出（正数蓝色，负数红色）

HTML 结构建议：
<div class="summary-bar">
    <div class="summary-item income">
        <span class="summary-label">本月收入</span>
        <span id="total-income">¥0.00</span>
    </div>
    ... (支出和结余同理)
</div>

在 app.js 中实现 renderSummary() 函数，只统计当月数据。
每次增删记录时都要调用。
```

---

## Prompt 3-3：界面美化升级

**目标**：让页面从"能用"变成"好看"，引入双栏布局。

**发送给 AI 的内容**（可自行修改措辞，这是 L2 练习）：
```
请帮我美化记账应用，让它看起来更专业：

布局调整：
1. 页面最大宽度改为 900px
2. 图表卡片和表单卡片并排（用 flex），图表占 40%，表单占剩余空间

样式优化：
3. 配色主色调保持深灰蓝 #2c5364
4. 按钮在悬停时有颜色变化
5. 收入记录的金额显示绿色（+¥），支出显示红色（-¥）
6. 在小屏幕（< 680px）下恢复上下排列（Media Query）

请直接修改 style.css，不改动 HTML 结构。
```

**常见问题**：
- **问题**：图表创建后第二次更新变成两层叠加 → 确保 AI 用了 `chart.update()` 而不是重新 `new Chart()`
- **问题**：本月和上月记录一起显示在饼图 → 检查是否按 `r.date.startsWith(currentMonth)` 过滤
