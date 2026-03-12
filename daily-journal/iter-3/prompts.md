# Prompts — DailyJournal Iteration 3：暗黑模式

> **AI 协作等级**：L2  
> **预计耗时**：1.5 小时

---

## 课前思考（5 分钟）

打开你的手机设置，切换到暗色模式，看看常用 App 的变化。想想：

- 它不是"换了一张皮"，所有组件的颜色都变了。是一条条改的吗？
- 这背后的技术是什么？

---

## Prompt 3-1：将所有颜色改为 CSS 变量

**发送给 AI 的内容**：
```
请帮我把 style.css 中所有硬编码的颜色值（如 #333、#4a90e2、#f8f9fa 等）改成 CSS 自定义属性。

步骤：
1. 在 :root {} 中定义所有颜色变量，例如：
   --bg-page:     #f8f9fa;
   --bg-surface:  #ffffff;
   --bg-sidebar:  #f0f2f5;
   --text-primary:  #333333;
   --text-heading:  #2c5364;
   --border-color:  #e0e3e7;
   --primary:       #4a90e2;
   等...

2. 把 CSS 文件里的所有具体颜色值替换为 var(--变量名)

3. 添加 [data-theme="dark"] 块（暂时不用填内容，留空）

请不要改变任何视觉效果，只是把硬编码颜色变成变量。

[粘贴当前 style.css]
```

---

## Prompt 3-2：添加暗色主题值

**发送给 AI 的内容**：
```
现在请在 [data-theme="dark"] 块中，为所有 CSS 变量提供暗色版本的颜色值：

暗色主题参考：
- --bg-page:    #1a1a2e（深蓝黑）
- --bg-surface: #16213e
- --bg-sidebar: #0f3460
- --text-primary:  #e0e0e0
- --text-heading:  #93d2f3
- --border-color:  #2d3748
- --primary:  #60a5fa

同时在 *, *::before, *::after 里添加：
transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;

这样主题切换时会有平滑的颜色过渡动画。

[粘贴当前 style.css]
```

---

## Prompt 3-3：实现主题切换按钮

**发送给 AI 的内容**：
```
请帮我在 HTML 和 JS 中实现暗黑模式切换：

HTML：在侧边栏标题旁边，加一个切换按钮（id="btn-theme"，初始显示 🌙）

JS 需求：
1. toggleTheme() 函数：
   - 检查 <html> 是否有 data-theme="dark" 属性
   - 有则移除（切回亮色），没有则添加（切换暗色）
   - 同时更新按钮图标（暗色显示 ☀️，亮色显示 🌙）
   - 把用户的选择保存到 localStorage（键名 'journal-theme'）
   
2. initTheme() 函数（页面启动时立即执行）：
   - 读取 localStorage 中保存的主题
   - 如果是 'dark'，立即应用暗色主题（这样刷新后不会闪烁白色）

[粘贴当前 index.html 和 app.js]
```
