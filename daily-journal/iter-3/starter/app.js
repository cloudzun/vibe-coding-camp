// ============================================================
// 日记本 app.js — Iteration 2：日记 CRUD + Markdown 预览
// 
// 功能：
//   1. 新建日记（"新建日记"按钮）
//   2. 保存日记（"保存"按钮）
//   3. 删除日记（"删除"按钮）
//   4. 点击列表项切换编辑的日记
//   5. 切换"编辑"/"预览" Tab，预览时用 marked.js 渲染 Markdown
// ============================================================

// ──────────────── 状态变量 ────────────────

const STORAGE_KEY = 'journal-entries'; // localStorage 键名

let entries = [];       // 所有日记的内存数组
let activeId = null;    // 当前正在编辑的日记 ID（null 表示未选中）

// ──────────────── 初始化 ────────────────

function init() {
  loadEntries();
  bindEvents();
  renderEntryList();
  // 如果有日记，自动打开最新的一篇
  if (entries.length > 0) {
    openEntry(entries[0].id);
  }
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  // 新建日记
  document.getElementById('btn-new').addEventListener('click', createNewEntry);

  // 保存
  document.getElementById('btn-save').addEventListener('click', saveActiveEntry);

  // 删除
  document.getElementById('btn-delete').addEventListener('click', deleteActiveEntry);

  // Tab 切换：编辑 / 预览
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      switchTab(btn.dataset.tab);
    });
  });
}

// ──────────────── 新建日记 ────────────────

function createNewEntry() {
  const newEntry = {
    id:      'journal_' + Date.now(),
    title:   '',
    content: '',
    date:    today(), // 默认今天
    updatedAt: Date.now(),
  };

  // 新日记插到最前面
  entries.unshift(newEntry);
  saveEntries();
  renderEntryList();

  // 自动打开新建的日记
  openEntry(newEntry.id);
}

// ──────────────── 保存当前日记 ────────────────

function saveActiveEntry() {
  if (!activeId) return; // 没有激活的日记，不做任何操作

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  // 把编辑区的内容写回到数组
  entries[index].title     = document.getElementById('entry-title').value.trim() || '无标题';
  entries[index].content   = document.getElementById('entry-content').value;
  entries[index].date      = document.getElementById('entry-date').value;
  entries[index].updatedAt = Date.now();

  saveEntries();
  renderEntryList();

  // 保存后更新预览（如果预览 Tab 当前激活）
  renderPreview();
}

// ──────────────── 删除当前日记 ────────────────

function deleteActiveEntry() {
  if (!activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries.splice(index, 1);
  saveEntries();
  activeId = null;

  // 隐藏编辑区，显示空状态
  showEmptyState();
  renderEntryList();

  // 如果还有其他日记，自动打开第一篇
  if (entries.length > 0) {
    openEntry(entries[0].id);
  }
}

// ──────────────── 打开日记（加载到编辑器）────────────────

function openEntry(id) {
  const entry = entries.find(function(e) { return e.id === id; });
  if (!entry) return;

  activeId = id;

  // 填充编辑区
  document.getElementById('entry-title').value   = entry.title;
  document.getElementById('entry-content').value = entry.content;
  document.getElementById('entry-date').value    = entry.date;

  // 显示编辑区，隐藏空状态
  document.getElementById('empty-state').style.display  = 'none';
  document.getElementById('editor-area').style.display  = 'flex';

  // 默认切换到"编辑" Tab
  switchTab('edit');

  // 更新列表项的 active 样式
  renderEntryList();
}

// ──────────────── 渲染日记列表（左侧边栏）────────────────

function renderEntryList() {
  const list = document.getElementById('entry-list');

  if (entries.length === 0) {
    list.innerHTML = '<li style="padding:16px;color:#bbb;font-size:0.85rem;text-align:center">还没有日记</li>';
    return;
  }

  list.innerHTML = entries.map(function(entry) {
    const isActive = entry.id === activeId;
    // entry.title 可能为空（新建后还没保存标题）
    const displayTitle = entry.title || '新日记';

    return `
      <li class="entry-item ${isActive ? 'active' : ''}" onclick="openEntry('${entry.id}')">
        <div class="entry-item-title">${escapeHtml(displayTitle)}</div>
        <div class="entry-item-meta">${entry.date || '无日期'}</div>
      </li>
    `;
  }).join('');
}

// ──────────────── Tab 切换 ────────────────

/**
 * 切换编辑/预览 Tab
 * @param {string} tab - 'edit' | 'preview'
 */
function switchTab(tab) {
  // 更新按钮激活状态
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  // 显示/隐藏面板
  document.getElementById('tab-edit').style.display    = tab === 'edit'    ? 'flex' : 'none';
  document.getElementById('tab-preview').style.display = tab === 'preview' ? 'flex' : 'none';

  // 切换到预览时，立即渲染 Markdown
  if (tab === 'preview') {
    renderPreview();
  }
}

// ──────────────── Markdown 预览 ────────────────

/**
 * 把当前 textarea 内容用 marked.js 渲染为 HTML，显示在预览区
 */
function renderPreview() {
  const content = document.getElementById('entry-content').value;
  const previewEl = document.getElementById('preview-content');

  if (!content.trim()) {
    previewEl.innerHTML = '<p style="color:#bbb">还没有内容…</p>';
    return;
  }

  // marked.parse() 把 Markdown 字符串转换成 HTML 字符串
  // 注意：iter-5 会用 DOMPurify 对这里的输出做 XSS 净化
  previewEl.innerHTML = marked.parse(content);
}

// ──────────────── 空状态 ────────────────

function showEmptyState() {
  document.getElementById('empty-state').style.display = 'flex';
  document.getElementById('editor-area').style.display = 'none';
}

// ──────────────── localStorage 持久化 ────────────────

function loadEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    entries = stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.warn('日记加载失败，重置为空：', e.message);
    entries = [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ──────────────── 工具函数 ────────────────

/** 返回今天日期字符串，格式 'YYYY-MM-DD' */
function today() {
  return new Date().toISOString().split('T')[0];
}

/**
 * 防 XSS：转义 HTML 特殊字符（用于侧边栏列表项标题）
 * 不用于预览区（预览区由 marked.js + DOMPurify 处理）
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
