// 日记本 app.js — Iteration 1
// 本轮只完成 HTML/CSS 布局，JS 逻辑留到 Iteration 2 实现
// 目前只做：点击 Tab 切换"编辑"和"预览"面板

document.querySelectorAll('.tab-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    // 清除所有 Tab 激活状态
    document.querySelectorAll('.tab-btn').forEach(function(b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');

    // 隐藏所有面板，显示对应面板
    const target = btn.dataset.tab;
    document.getElementById('tab-edit').style.display    = target === 'edit'    ? 'flex' : 'none';
    document.getElementById('tab-preview').style.display = target === 'preview' ? 'flex' : 'none';
  });
});
