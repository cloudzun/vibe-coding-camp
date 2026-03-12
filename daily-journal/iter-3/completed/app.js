// ============================================================
// 日记本 app.js — Iteration 3：CSS 变量 + 暗黑模式
//
// 新增：
//   1. initTheme()  — 从 localStorage 读取并应用上次的主题
//   2. toggleTheme() — 明暗模式切换，持久化到 localStorage
//   3. 所有颜色已在 style.css 中改用 CSS 变量，JS 只负责切换
//      <html data-theme="dark"> 属性
// ============================================================

// ──────────────── 常量 ────────────────

const STORAGE_KEY       = 'journal-entries';
const THEME_STORAGE_KEY = 'journal-theme';  // 主题偏好的存储键

// ──────────────── 状态变量 ────────────────

let entries  = [];
let activeId = null;

// ──────────────── 初始化 ────────────────

function init() {
  initTheme();     // 首先恢复主题（避免白屏闪烁）
  loadEntries();
  bindEvents();
  renderEntryList();
  if (entries.length > 0) {
    openEntry(entries[0].id);
  }
}

// ──────────────── 主题管理 ────────────────

/**
 * 初始化主题：读取上次保存的偏好，应用到 <html> 元素
 * 在 DOM 加载完成后立即执行，减少主题闪烁
 */
function initTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark') {
    applyTheme('dark');
  }
}

/**
 * 切换亮色/暗色主题
 * 通过在 <html> 上设置 data-theme 属性，CSS 变量自动生效
 */
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next   = isDark ? 'light' : 'dark';

  applyTheme(next);
  localStorage.setItem(THEME_STORAGE_KEY, next);
}

/**
 * 应用主题
 * @param {string} theme - 'dark' | 'light'
 */
function applyTheme(theme) {
  const btn = document.getElementById('btn-theme');

  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (btn) btn.textContent = '☀️'; // 暗色模式显示"切换亮色"图标
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (btn) btn.textContent = '🌙'; // 亮色模式显示"切换暗色"图标
  }
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  document.getElementById('btn-new').addEventListener('click', createNewEntry);
  document.getElementById('btn-save').addEventListener('click', saveActiveEntry);
  document.getElementById('btn-delete').addEventListener('click', deleteActiveEntry);

  // 主题切换按钮
  document.getElementById('btn-theme').addEventListener('click', toggleTheme);

  // Tab 切换
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      switchTab(btn.dataset.tab);
    });
  });
}

// ──────────────── 新建日记 ────────────────

function createNewEntry() {
  const newEntry = {
    id:        'journal_' + Date.now(),
    title:     '',
    content:   '',
    date:      today(),
    updatedAt: Date.now(),
  };

  entries.unshift(newEntry);
  saveEntries();
  renderEntryList();
  openEntry(newEntry.id);
}

// ──────────────── 保存当前日记 ────────────────

function saveActiveEntry() {
  if (!activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries[index].title     = document.getElementById('entry-title').value.trim() || '无标题';
  entries[index].content   = document.getElementById('entry-content').value;
  entries[index].date      = document.getElementById('entry-date').value;
  entries[index].updatedAt = Date.now();

  saveEntries();
  renderEntryList();
  renderPreview();

  // 显示保存成功提示（1.5s后消失）
  showAutosaveTip('已保存 ✓');
}

// ──────────────── 删除当前日记 ────────────────

function deleteActiveEntry() {
  if (!activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries.splice(index, 1);
  saveEntries();
  activeId = null;
  showEmptyState();
  renderEntryList();

  if (entries.length > 0) {
    openEntry(entries[0].id);
  }
}

// ──────────────── 打开日记 ────────────────

function openEntry(id) {
  const entry = entries.find(function(e) { return e.id === id; });
  if (!entry) return;

  activeId = id;

  document.getElementById('entry-title').value   = entry.title;
  document.getElementById('entry-content').value = entry.content;
  document.getElementById('entry-date').value    = entry.date;

  document.getElementById('empty-state').style.display = 'none';
  document.getElementById('editor-area').style.display = 'flex';

  switchTab('edit');
  renderEntryList();
}

// ──────────────── 渲染日记列表 ────────────────

function renderEntryList() {
  const list = document.getElementById('entry-list');

  if (entries.length === 0) {
    list.innerHTML = '<li style="padding:16px;text-align:center;font-size:0.85rem;color:var(--text-muted)">还没有日记</li>';
    return;
  }

  list.innerHTML = entries.map(function(entry) {
    const isActive     = entry.id === activeId;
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

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  document.getElementById('tab-edit').style.display    = tab === 'edit'    ? 'flex' : 'none';
  document.getElementById('tab-preview').style.display = tab === 'preview' ? 'flex' : 'none';

  if (tab === 'preview') {
    renderPreview();
  }
}

// ──────────────── Markdown 预览 ────────────────

function renderPreview() {
  const content   = document.getElementById('entry-content').value;
  const previewEl = document.getElementById('preview-content');

  if (!content.trim()) {
    previewEl.innerHTML = '<p style="color:var(--text-muted)">还没有内容…</p>';
    return;
  }

  // iter-5 将在此处包裹 DOMPurify.sanitize()
  previewEl.innerHTML = marked.parse(content);
}

// ──────────────── 自动保存提示 ────────────────

let autosaveTipTimer = null;

function showAutosaveTip(text) {
  const tip = document.getElementById('autosave-tip');
  if (!tip) return;

  tip.textContent = text;

  // 清除上一个定时器（防止快速重复点击乱跳）
  clearTimeout(autosaveTipTimer);
  autosaveTipTimer = setTimeout(function() {
    tip.textContent = '';
  }, 1500);
}

// ──────────────── 空状态 ────────────────

function showEmptyState() {
  document.getElementById('empty-state').style.display = 'flex';
  document.getElementById('editor-area').style.display = 'none';
}

// ──────────────── localStorage ────────────────

function loadEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    entries = stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.warn('日记加载失败：', e.message);
    entries = [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ──────────────── 工具函数 ────────────────

function today() {
  return new Date().toISOString().split('T')[0];
}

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
