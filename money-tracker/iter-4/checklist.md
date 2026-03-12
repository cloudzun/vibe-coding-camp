# 验收清单 — MoneyTracker Iteration 4：质量提升

---

## 🛡️ 表单验证

- [ ] 空金额提交：提示"请输入金额"，不保存数据
- [ ] 负数金额提交：提示"金额必须大于 0"
- [ ] 字母金额（如 abc）：提示错误，不保存
- [ ] 未选分类提交：提示"请选择分类"
- [ ] 未选日期提交：提示"请选择日期"
- [ ] 错误字段的输入框边框变红
- [ ] 修正错误后再次提交，错误提示消失

## 🔒 安全性

- [ ] 备注输入 `<script>alert(1)</script>` 后提交，列表中显示的是文字，不执行脚本
- [ ] 备注输入框有最大字数限制（maxlength 属性）

## 💪 健壮性

- [ ] 打开 DevTools → Application → Local Storage → 删除 `money-records` → 刷新页面正常
- [ ] 手动把 localStorage 中 `money-records` 改成乱码 → 刷新页面不崩溃，显示空状态

## 🔍 Code Review

- [ ] 已向 AI 发送 Code Review 请求并收到反馈
- [ ] 按"必须修复/建议修复/可选优化"整理了问题清单
- [ ] 至少修复了 1 个"必须修复"级别的问题

## 🧠 概念理解

- [ ] "什么是 XSS？`<script>alert(1)</script>` 在什么情况下是危险的？"
- [ ] "为什么要给 localStorage 的读取加 try/catch？"
- [ ] "防御性编程是什么意思？"

---

**✅ 全部打勾后，可以进入 Iteration 5！**
