// ============================================================
// 记账本 app.js — Iteration 5：收入支出区分 + 月份历史筛选
// 新增功能：
//   1. 表单上方的收入/支出切换按钮（类型选择器）
//   2. 记录列表顶部的月份下拉筛选器
//   3. renderSummary() 支持显示真实的收入和结余
//   4. 饼图只显示支出类别
// ============================================================

// ──────────────── 状态变量 ────────────────

// localStorage 存储键名
const STORAGE_KEY = 'money-records';

// 所有记录的内存数组（加载自 localStorage）
let records = [];

// 当前要记入的类型：'expense' 支出 | 'income' 收入
let currentType = 'expense';

// 当前选中的月份筛选：'YYYY-MM' | 'all'（全部）
let filterMonth = getCurrentMonth();

// Chart.js 实例（模块级变量，避免重复创建）
let expenseChart = null;

// ──────────────── 初始化 ────────────────

function init() {
  loadRecords();           // 从 localStorage 恢复数据
  setTodayAsDefault();     // 日期默认今天
  bindEvents();            // 绑定所有事件
  renderAll();             // 渲染列表 + 汇总 + 图表
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  // 表单提交
  document.getElementById('record-form').addEventListener('submit', addRecord);

  // 类型切换按钮：收入 / 支出
  document.querySelectorAll('.type-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      setType(btn.dataset.type);
    });
  });

  // 月份筛选下拉框
  document.getElementById('month-filter').addEventListener('change', function() {
    filterMonth = this.value;
    renderAll(); // 切换月份后刷新所有显示
  });

  // 页面加载时激活"支出"按钮（默认状态）
  setType('expense');
}

// ──────────────── 类型切换 ────────────────

/**
 * 设置当前记账类型（expense / income）
 * 同时更新两个按钮的视觉状态
 */
function setType(type) {
  currentType = type;

  // 更新按钮激活状态
  document.querySelectorAll('.type-btn').forEach(function(btn) {
    // 只有 data-type 匹配的按钮才加 active class
    btn.classList.toggle('active', btn.dataset.type === type);
  });
}

// ──────────────── 添加记录 ────────────────

function addRecord(event) {
  event.preventDefault(); // 阻止表单重新加载页面

  // 先验证，不通过就直接返回
  if (!validateForm()) return;

  const amountRaw = parseFloat(document.getElementById('amount').value);
  // 保留两位小数，避免浮点精度问题（如 0.1 + 0.2）
  const amount = Math.round(amountRaw * 100) / 100;

  const newRecord = {
    id:       'record_' + Date.now(),
    amount:   amount,
    type:     currentType, // 'expense' 或 'income'
    category: document.getElementById('category').value,
    date:     document.getElementById('date').value,
    note:     document.getElementById('note').value.trim(),
  };

  // 新记录插入数组最前面（越新的越在最上方）
  records.unshift(newRecord);
  saveRecords();

  // 添加新记录后，确保月份选择器包含新记录的月份
  updateMonthFilter();

  renderAll();

  // 清空表单，准备下一条
  event.target.reset();
  setTodayAsDefault();

  // 类型切换回支出（最常用的操作）
  setType('expense');
}

// ──────────────── 删除记录 ────────────────

function deleteRecord(id) {
  const index = records.findIndex(function(r) { return r.id === id; });
  if (index === -1) return; // 没找到就忽略（防御性检查）

  records.splice(index, 1);
  saveRecords();
  updateMonthFilter();
  renderAll();
}

// ──────────────── 渲染汇总 + 图表 + 列表 ────────────────

/**
 * 渲染所有 UI 的总入口
 * 每次数据变化（新增/删除/筛选）后调用
 */
function renderAll() {
  renderSummary();
  renderChart();
  renderList();
}

/**
 * 渲染月份汇总栏
 * 收入汇总、支出汇总、结余（收入 - 支出）
 * 注意：汇总始终显示【当前月份】，不受列表筛选器影响
 */
function renderSummary() {
  const month = getCurrentMonth(); // 始终汇总当前月

  // 过滤出当前月的所有记录
  const monthRecords = records.filter(function(r) {
    return r.date && r.date.startsWith(month);
  });

  // 分别累加收入和支出
  let totalIncome  = 0;
  let totalExpense = 0;

  monthRecords.forEach(function(r) {
    if (r.type === 'income') {
      totalIncome += r.amount;
    } else {
      totalExpense += r.amount;
    }
  });

  const balance = totalIncome - totalExpense;

  document.getElementById('summary-income').textContent  = '¥' + totalIncome.toFixed(2);
  document.getElementById('summary-expense').textContent = '¥' + totalExpense.toFixed(2);

  // 结余可以是负数（超支），用颜色区分
  const balanceEl = document.getElementById('summary-balance');
  balanceEl.textContent = (balance >= 0 ? '¥' : '-¥') + Math.abs(balance).toFixed(2);
  balanceEl.style.color = balance >= 0 ? '#2c5364' : '#e74c3c';
}

/**
 * 渲染支出饼图（始终显示当前月支出，不受筛选器影响）
 */
function renderChart() {
  const month = getCurrentMonth();

  // 只取当前月的支出记录
  const expenseRecords = records.filter(function(r) {
    return r.type === 'expense' && r.date && r.date.startsWith(month);
  });

  const noTip = document.getElementById('no-chart-tip');
  const canvas = document.getElementById('expense-chart');

  // 没有支出数据时：隐藏画布，显示提示文字
  if (expenseRecords.length === 0) {
    canvas.style.display = 'none';
    noTip.style.display  = 'block';
    if (expenseChart) {
      expenseChart.destroy();
      expenseChart = null;
    }
    return;
  }

  canvas.style.display = 'block';
  noTip.style.display  = 'none';

  // 按分类累加金额，生成 { 餐饮: 123, 交通: 56, ... }
  const categoryTotals = expenseRecords.reduce(function(acc, r) {
    acc[r.category] = (acc[r.category] || 0) + r.amount;
    return acc;
  }, {});

  const labels = Object.keys(categoryTotals);
  const data   = Object.values(categoryTotals);
  const colors = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e67e22','#34495e'];

  if (expenseChart) {
    // 图表已存在，直接更新数据（比 destroy + recreate 更流畅）
    expenseChart.data.labels         = labels;
    expenseChart.data.datasets[0].data            = data;
    expenseChart.data.datasets[0].backgroundColor = colors.slice(0, labels.length);
    expenseChart.update();
  } else {
    // 首次渲染，创建图表
    const ctx = document.getElementById('expense-chart').getContext('2d');
    expenseChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data:            data,
          backgroundColor: colors.slice(0, labels.length),
          borderWidth:     2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { boxWidth: 12, font: { size: 11 } },
          },
        },
      },
    });
  }
}

/**
 * 渲染记录列表
 * 根据 filterMonth 过滤，支持 'all'（全部）或 'YYYY-MM'
 */
function renderList() {
  const list = document.getElementById('record-list');

  // 根据月份筛选器过滤
  const filtered = (filterMonth === 'all')
    ? records
    : records.filter(function(r) { return r.date && r.date.startsWith(filterMonth); });

  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty-tip">还没有记录，来记第一笔吧 ✨</li>';
    return;
  }

  list.innerHTML = filtered.map(function(r) {
    const isIncome = r.type === 'income';

    // +/- 前缀符号
    const sign = isIncome ? '+' : '-';

    // 色彩 class：收入绿色，支出红色
    const amountClass = isIncome ? 'is-income' : 'is-expense';

    // 记录列表项左边的颜色线 class
    const typeClass = isIncome ? 'type-income' : 'type-expense';

    // 用 escapeHtml 防止 XSS（用户输入的 note/category 不能直接插入 innerHTML）
    const safeCat  = escapeHtml(r.category || '');
    const safeNote = escapeHtml(r.note     || '');

    return `
      <li class="record-item ${typeClass}">
        <div class="record-info">
          <strong>${safeCat}</strong>
          <div class="record-meta">${r.date}${safeNote ? '・' + safeNote : ''}</div>
        </div>
        <span class="record-amount ${amountClass}">${sign}¥${r.amount.toFixed(2)}</span>
        <button class="btn-delete" onclick="deleteRecord('${r.id}')">删除</button>
      </li>
    `;
  }).join('');
}

// ──────────────── 月份筛选器管理 ────────────────

/**
 * 从记录中提取所有出现过的月份，重建下拉选项
 * 始终保留"全部"选项在最前面
 */
function updateMonthFilter() {
  const select = document.getElementById('month-filter');

  // 从所有记录中提取唯一月份，并按倒序排列（最新的在前）
  const months = [...new Set(
    records
      .map(function(r) { return r.date ? r.date.slice(0, 7) : null; })
      .filter(Boolean) // 过滤掉 null（date 字段为空的记录）
  )].sort().reverse();

  // 重新构建 <option> 列表
  select.innerHTML = '<option value="all">全部</option>' +
    months.map(function(m) {
      return `<option value="${m}">${m}</option>`;
    }).join('');

  // 记住之前选中的月份（如果该月份还存在的话）
  if (months.includes(filterMonth)) {
    select.value = filterMonth;
  } else {
    // 原来选的月份记录都被删完了，切回"全部"
    filterMonth = 'all';
    select.value = 'all';
  }
}

// ──────────────── localStorage 持久化 ────────────────

function loadRecords() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    records = stored ? JSON.parse(stored) : [];
  } catch (e) {
    // localStorage 数据损坏（如手动改坏），降级为空数组
    console.warn('记录加载失败，重置为空：', e.message);
    records = [];
  }

  // 老数据兼容：老版本没有 type 字段，默认当作支出
  records.forEach(function(r) {
    if (!r.type) r.type = 'expense';
  });
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// ──────────────── 工具函数 ────────────────

/** 返回当前年月，格式 'YYYY-MM' */
function getCurrentMonth() {
  const now = new Date();
  const y   = now.getFullYear();
  const m   = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** 日期输入框默认值设为今天 */
function setTodayAsDefault() {
  document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

/**
 * 表单验证
 * @returns {boolean} 全部通过返回 true，否则 false
 */
function validateForm() {
  clearErrors(); // 清除上一次的错误状态

  let isValid = true;

  const amountEl   = document.getElementById('amount');
  const categoryEl = document.getElementById('category');
  const dateEl     = document.getElementById('date');

  const amount   = parseFloat(amountEl.value);
  const category = categoryEl.value;
  const date     = dateEl.value;

  // 验证金额
  if (!amountEl.value || isNaN(amount)) {
    showError('amount', '请输入有效金额');
    isValid = false;
  } else if (amount <= 0) {
    showError('amount', '金额必须大于 0');
    isValid = false;
  } else if (amount > 99999999) {
    showError('amount', '金额不能超过 9,999 万');
    isValid = false;
  }

  // 验证分类
  if (!category) {
    showError('category', '请选择分类');
    isValid = false;
  }

  // 验证日期
  if (!date) {
    showError('date', '请选择日期');
    isValid = false;
  }

  return isValid;
}

/** 显示指定字段的错误提示 */
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById('error-' + fieldId);
  if (field)   field.classList.add('is-error');
  if (errorEl) errorEl.textContent = message;
}

/** 清除所有字段的错误状态 */
function clearErrors() {
  document.querySelectorAll('.is-error').forEach(function(el) {
    el.classList.remove('is-error');
  });
  document.querySelectorAll('.field-error').forEach(function(el) {
    el.textContent = '';
  });
}

/**
 * 防 XSS：转义 HTML 特殊字符
 * 直接把用户输入插入 innerHTML 会有 XSS 风险
 * 这个函数让输入的任何 HTML 标签都变成普通文本显示
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ──────────────── 启动 ────────────────
init();
