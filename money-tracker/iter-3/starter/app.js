// ============================================================
// app.js — 我的记账本（Iteration 2 完成版 / Iteration 3 起始版）
// ============================================================

const records = [];

function loadRecords() {
    const saved = localStorage.getItem('money-records');
    if (saved) { records.push(...JSON.parse(saved)); }
}

function saveRecords() {
    localStorage.setItem('money-records', JSON.stringify(records));
}

function setTodayAsDefault() {
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

function renderList() {
    const list = document.getElementById('record-list');
    if (records.length === 0) {
        list.innerHTML = '<li class="empty-tip">还没有记录，来记第一笔吧 ✏️</li>';
        return;
    }
    list.innerHTML = records.map(record => {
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
}

function addRecord(event) {
    event.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const note = document.getElementById('note').value.trim();
    records.unshift({ id: 'record_' + Date.now(), amount, type: 'expense', category, date, note });
    saveRecords();
    renderList();
    event.target.reset();
    setTodayAsDefault();
}

function deleteRecord(id) {
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) { records.splice(index, 1); saveRecords(); renderList(); }
}

document.addEventListener('DOMContentLoaded', function () {
    loadRecords();
    renderList();
    document.getElementById('record-form').addEventListener('submit', addRecord);
    setTodayAsDefault();
});
