// ============================================================
// app.js — 我的记账本
// Iteration 3：新增图表、月度汇总、界面更新
// ============================================================

const records = [];

// 用于存储 Chart.js 实例，避免重复创建导致画面叠加
let expenseChart = null;

// ── 数据持久化 ────────────────────────────────────────────

function loadRecords() {
    const saved = localStorage.getItem('money-records');
    if (saved) {
        records.push(...JSON.parse(saved));
    }
}

function saveRecords() {
    localStorage.setItem('money-records', JSON.stringify(records));
}

// ── 工具函数 ──────────────────────────────────────────────

function setTodayAsDefault() {
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

// 获取当前年月，用于筛选"本月"数据，格式：'2026-03'
function getCurrentMonth() {
    return new Date().toISOString().slice(0, 7);
}

// ── 本月汇总统计 ───────────────────────────────────────────

// 计算并显示本月收入、支出、结余
function renderSummary() {
    const currentMonth = getCurrentMonth();

    // 筛选出本月的记录
    const monthRecords = records.filter(r => r.date.startsWith(currentMonth));

    // 累加本月收入
    const income = monthRecords
        .filter(r => r.type === 'income')
        .reduce((sum, r) => sum + r.amount, 0);

    // 累加本月支出
    const expense = monthRecords
        .filter(r => r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0);

    // 结余 = 收入 - 支出
    const balance = income - expense;

    // 更新页面显示
    document.getElementById('total-income').textContent = '¥' + income.toFixed(2);
    document.getElementById('total-expense').textContent = '¥' + expense.toFixed(2);

    const balanceEl = document.getElementById('total-balance');
    balanceEl.textContent = (balance >= 0 ? '¥' : '-¥') + Math.abs(balance).toFixed(2);
    // 结余为负时显示红色，提醒超支了
    balanceEl.style.color = balance >= 0 ? '#2980b9' : '#e74c3c';
}

// ── 图表渲染（使用 Chart.js）─────────────────────────────

// 绘制或更新支出分类饼图
function renderChart() {
    const canvas = document.getElementById('expense-chart');
    const emptyTip = document.getElementById('chart-empty-tip');
    const currentMonth = getCurrentMonth();

    // 只统计本月的支出记录
    const expenseRecords = records.filter(
        r => r.type === 'expense' && r.date.startsWith(currentMonth)
    );

    if (expenseRecords.length === 0) {
        // 没有支出数据时，显示空状态提示，隐藏画布
        canvas.style.display = 'none';
        emptyTip.style.display = 'block';
        return;
    }

    canvas.style.display = 'block';
    emptyTip.style.display = 'none';

    // 按分类汇总支出金额
    // reduce 把记录数组折叠成 { 餐饮: 150, 交通: 60, ... } 这种格式
    const categoryTotals = expenseRecords.reduce((acc, r) => {
        acc[r.category] = (acc[r.category] || 0) + r.amount;
        return acc;
    }, {});

    const labels = Object.keys(categoryTotals);      // 分类名称数组
    const data = Object.values(categoryTotals);       // 对应金额数组

    // 图表配色方案
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'];

    if (expenseChart) {
        // 已有图表实例：更新数据，而不是新建（避免叠加）
        expenseChart.data.labels = labels;
        expenseChart.data.datasets[0].data = data;
        expenseChart.update();
    } else {
        // 第一次创建图表实例
        expenseChart = new Chart(canvas, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { font: { size: 12 }, padding: 10 }
                    },
                    // 悬停显示金额和百分比
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const total = data.reduce((a, b) => a + b, 0);
                                const pct = ((context.raw / total) * 100).toFixed(1);
                                return `¥${context.raw.toFixed(2)}（${pct}%）`;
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
        const noteText = record.note ? record.note : '无备注';
        // 收入和支出用不同颜色区分
        const amountClass = record.type === 'income' ? 'record-amount income' : 'record-amount';
        const amountPrefix = record.type === 'income' ? '+¥' : '-¥';
        return `
            <li class="record-item" data-id="${record.id}">
                <div class="record-info">
                    <span class="record-category">${record.category}</span>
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

// 统一刷新所有界面元素（列表 + 汇总 + 图表）
function renderAll() {
    renderList();
    renderSummary();
    renderChart();
}

// ── 业务逻辑 ──────────────────────────────────────────────

function addRecord(event) {
    event.preventDefault();

    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const note = document.getElementById('note').value.trim();

    const newRecord = {
        id: 'record_' + Date.now(),
        amount: amount,
        type: 'expense',   // Iteration 5 会加收入/支出切换
        category: category,
        date: date,
        note: note
    };

    records.unshift(newRecord);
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

// ── 初始化 ────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
    loadRecords();
    renderAll();
    document.getElementById('record-form').addEventListener('submit', addRecord);
    setTodayAsDefault();
});
