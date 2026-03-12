// ============================================================
// app.js — 我的记账本
// Iteration 2：数据存储 + 增删 + 列表显示
// ============================================================

// 用数组存储所有记账记录
// 格式：每条记录是一个对象，包含以下字段
// { id, amount, type, category, date, note }
const records = [];

// ── 数据持久化：localStorage 操作 ──────────────────────────

// 从浏览器的 localStorage 加载已保存的记录
// localStorage 就像浏览器自带的储物柜，关掉浏览器再打开数据还在
function loadRecords() {
    const saved = localStorage.getItem('money-records');
    if (saved) {
        // localStorage 只能存字符串，JSON.parse 把字符串转回数组
        const parsed = JSON.parse(saved);
        // 把已保存的记录添加到当前数组中
        records.push(...parsed);
    }
}

// 把当前数组保存到 localStorage
function saveRecords() {
    // JSON.stringify 把数组转成字符串才能存进去
    localStorage.setItem('money-records', JSON.stringify(records));
}

// ── 界面渲染 ──────────────────────────────────────────────

// 把 records 数组里的数据渲染到页面的列表区域
function renderList() {
    const list = document.getElementById('record-list');

    // 没有记录时显示友好提示，而不是空白
    if (records.length === 0) {
        list.innerHTML = '<li class="empty-tip">还没有记录，来记第一笔吧 ✏️</li>';
        return;
    }

    // 把每条记录转成 HTML，然后拼接显示
    // map() 把数组中的每个对象转成一段 HTML 字符串
    list.innerHTML = records.map(record => {
        // textContent 方式防止 XSS，这里用模板字符串展示已知字段
        // 备注为空时显示"无备注"
        const noteText = record.note ? record.note : '无备注';
        return `
            <li class="record-item" data-id="${record.id}">
                <div class="record-info">
                    <span class="record-category">${record.category}</span>
                    <span class="record-note">${noteText}</span>
                    <span class="record-date">${record.date}</span>
                </div>
                <div class="record-right">
                    <span class="record-amount">¥${record.amount.toFixed(2)}</span>
                    <button class="btn-delete" onclick="deleteRecord('${record.id}')">删除</button>
                </div>
            </li>
        `;
    }).join('');
    // join('') 把字符串数组合并成一整段 HTML
}

// ── 业务逻辑 ──────────────────────────────────────────────

// 添加一条新记账记录
function addRecord(event) {
    // 阻止表单默认的"提交跳转"行为（否则页面会刷新）
    event.preventDefault();

    // 从表单中读取用户输入的值
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const note = document.getElementById('note').value.trim();

    // 用当前时间戳作为 ID，保证每条记录的 ID 都不一样
    const id = 'record_' + Date.now();

    // 创建标准格式的记录对象
    // type 默认为 "expense"（支出），Iteration 5 会加入收入/支出切换
    const newRecord = {
        id: id,
        amount: amount,
        type: 'expense',
        category: category,
        date: date,
        note: note
    };

    // 把新记录插入到数组最前面，这样最新的记录排在最上面
    records.unshift(newRecord);

    // 保存到 localStorage，确保刷新页面后数据还在
    saveRecords();

    // 更新页面展示
    renderList();

    // 清空表单，方便用户继续输入下一条
    event.target.reset();

    // 重设日期为今天（reset 会清掉日期）
    setTodayAsDefault();
}

// 删除一条记账记录
function deleteRecord(id) {
    // 找到这条记录在数组中的位置
    const index = records.findIndex(r => r.id === id);

    if (index !== -1) {
        // splice 从数组的指定位置删除 1 个元素
        records.splice(index, 1);

        // 保存更新后的数据
        saveRecords();

        // 刷新页面显示
        renderList();
    }
}

// ── 工具函数 ──────────────────────────────────────────────

// 把日期输入框的默认值设为今天
// 避免学员每次都要手动选日期
function setTodayAsDefault() {
    const dateInput = document.getElementById('date');
    // toISOString 返回 "2026-03-12T..." 格式，split('T')[0] 取日期部分
    dateInput.value = new Date().toISOString().split('T')[0];
}

// ── 初始化：页面加载完成后运行 ─────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
    // 第一步：从 localStorage 读取已有数据
    loadRecords();

    // 第二步：渲染记录列表
    renderList();

    // 第三步：监听表单提交事件
    document.getElementById('record-form').addEventListener('submit', addRecord);

    // 第四步：日期默认选今天，提升使用体验
    setTodayAsDefault();
});
