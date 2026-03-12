// ============================================================
// app.js — 我的记账本
// Iteration 4：表单验证 + 边界处理 + XSS 防护
// ============================================================

const records = [];
let expenseChart = null;

// ── 安全工具：防止 XSS 注入 ──────────────────────────────
// XSS (跨站脚本攻击)：攻击者在输入框填入 <script> 标签，
// 如果直接用 innerHTML 显示，脚本就会执行。
// 解决方法：用 textContent 或转义特殊字符。
function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ── 数据持久化 ────────────────────────────────────────────

function loadRecords() {
    try {
        // 用 try/catch 防止 localStorage 数据损坏时整个应用崩溃
        const saved = localStorage.getItem('money-records');
        if (saved) { records.push(...JSON.parse(saved)); }
    } catch (e) {
        console.warn('读取本地数据失败，已重置：', e);
        localStorage.removeItem('money-records');
    }
}

function saveRecords() {
    localStorage.setItem('money-records', JSON.stringify(records));
}

// ── 表单验证 ──────────────────────────────────────────────
// 验证规则：只在这一个函数里集中定义，便于修改和审查

function validateForm() {
    let isValid = true;

    // 先清除上次验证的错误提示
    clearErrors();

    // 验证金额
    const amountVal = document.getElementById('amount').value;
    const amount = parseFloat(amountVal);
    if (!amountVal || isNaN(amount)) {
        showError('amount', '请输入金额');
        isValid = false;
    } else if (amount <= 0) {
        showError('amount', '金额必须大于 0');
        isValid = false;
    } else if (amount > 99999999) {
        // 防止输入超大数字导致显示异常
        showError('amount', '金额不能超过 9,999,9999');
        isValid = false;
    }

    // 验证分类
    if (!document.getElementById('category').value) {
        showError('category', '请选择分类');
        isValid = false;
    }

    // 验证日期
    if (!document.getElementById('date').value) {
        showError('date', '请选择日期');
        isValid = false;
    }

    return isValid;
}

// 在字段下方显示错误提示，同时给输入框加红色边框
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById('error-' + fieldId);
    if (field) field.classList.add('is-error');
    if (errorEl) errorEl.textContent = message;
}

// 清除所有字段的错误状态
function clearErrors() {
    ['amount', 'category', 'date'].forEach(fieldId => {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById('error-' + fieldId);
        if (field) field.classList.remove('is-error');
        if (errorEl) errorEl.textContent = '';
    });
}

// ── 本月汇总 ──────────────────────────────────────────────

function getCurrentMonth() {
    return new Date().toISOString().slice(0, 7);
}

function renderSummary() {
    const currentMonth = getCurrentMonth();
    const monthRecords = records.filter(r => r.date.startsWith(currentMonth));

    const income = monthRecords.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0);
    const expense = monthRecords.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0);
    const balance = income - expense;

    document.getElementById('total-income').textContent = '¥' + income.toFixed(2);
    document.getElementById('total-expense').textContent = '¥' + expense.toFixed(2);
    const balanceEl = document.getElementById('total-balance');
    balanceEl.textContent = (balance >= 0 ? '¥' : '-¥') + Math.abs(balance).toFixed(2);
    balanceEl.style.color = balance >= 0 ? '#2980b9' : '#e74c3c';
}

// ── 图表 ─────────────────────────────────────────────────

function renderChart() {
    const canvas = document.getElementById('expense-chart');
    const emptyTip = document.getElementById('chart-empty-tip');
    const currentMonth = getCurrentMonth();

    const expenseRecords = records.filter(r => r.type === 'expense' && r.date.startsWith(currentMonth));

    if (expenseRecords.length === 0) {
        canvas.style.display = 'none';
        emptyTip.style.display = 'block';
        // 如果之前有图表，也要销毁，防止内存占用
        if (expenseChart) { expenseChart.destroy(); expenseChart = null; }
        return;
    }

    canvas.style.display = 'block';
    emptyTip.style.display = 'none';

    const categoryTotals = expenseRecords.reduce((acc, r) => {
        acc[r.category] = (acc[r.category] || 0) + r.amount;
        return acc;
    }, {});

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'];

    if (expenseChart) {
        expenseChart.data.labels = labels;
        expenseChart.data.datasets[0].data = data;
        expenseChart.update();
    } else {
        expenseChart = new Chart(canvas, {
            type: 'pie',
            data: {
                labels,
                datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderWidth: 2, borderColor: '#fff' }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 8 } },
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const total = data.reduce((a, b) => a + b, 0);
                                return `¥${ctx.raw.toFixed(2)}（${((ctx.raw / total) * 100).toFixed(1)}%）`;
                            }
                        }
                    }
                }
            }
        });
    }
}

// ── 界面渲染 ──────────────────────────────────────────────

function renderList() {
    const list = document.getElementById('record-list');

    if (records.length === 0) {
        list.innerHTML = '<li class="empty-tip">还没有记录，来记第一笔吧 ✏️</li>';
        return;
    }

    list.innerHTML = records.map(record => {
        // escapeHtml 防止用户输入的备注中包含 HTML 标签（XSS 防护）
        const noteText = record.note ? escapeHtml(record.note) : '无备注';
        const amountClass = record.type === 'income' ? 'record-amount income' : 'record-amount';
        const amountPrefix = record.type === 'income' ? '+¥' : '-¥';
        return `
            <li class="record-item" data-id="${record.id}">
                <div class="record-info">
                    <span class="record-category">${escapeHtml(record.category)}</span>
                    <span class="record-note">${noteText}</span>
                    <span class="record-date">${record.date}</span>
                </div>
                <div class="record-right">
                    <span class="${amountClass}">${amountPrefix}${record.amount.toFixed(2)}</span>
                    <button class="btn-delete" onclick="deleteRecord('${record.id}')">删除</button>
                </div>
            </li>
        `;
    }).join('');
}

function renderAll() {
    renderList();
    renderSummary();
    renderChart();
}

// ── 业务逻辑 ──────────────────────────────────────────────

function addRecord(event) {
    event.preventDefault();

    // 先验证，不通过就停在这里
    if (!validateForm()) return;

    // 金额保留两位小数，防止浮点数精度问题
    const amount = Math.round(parseFloat(document.getElementById('amount').value) * 100) / 100;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    // trim() 去掉首尾空格，防止只输入空格的情况
    const note = document.getElementById('note').value.trim();

    records.unshift({
        id: 'record_' + Date.now(),
        amount,
        type: 'expense',   // Iteration 5 加收入/支出切换
        category,
        date,
        note
    });

    saveRecords();
    renderAll();
    event.target.reset();
    setTodayAsDefault();
}

function deleteRecord(id) {
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) {
        records.splice(index, 1);
        saveRecords();
        renderAll();
    }
}

function setTodayAsDefault() {
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

// ── 初始化 ────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
    loadRecords();
    renderAll();
    document.getElementById('record-form').addEventListener('submit', addRecord);
    setTodayAsDefault();
});
