// ============================================================
// 日记本 app.js — Iteration 5：安全 + 导入导出 + 字数统计
//
// 新增功能：
//   1. DOMPurify：sanitize marked.parse() 输出，防止 XSS
//   2. 字数统计：编辑区实时显示正文字数
//   3. JSON 导出：将所有日记下载为 .json 文件
//   4. JSON 导入：从 .json 文件导入日记（合并，不删除已有数据）
// ============================================================

// ──────────────── 常量 ────────────────

const STORAGE_KEY       = 'journal-entries';
const THEME_STORAGE_KEY = 'journal-theme';

// ──────────────── 状态变量 ────────────────

let entries         = [];
let activeId        = null;
let searchQuery     = '';
let activeTagFilter = null;
let searchDebounceTimer = null;
let autosaveTipTimer    = null;

// ──────────────── 初始化 ────────────────

function init() {
  initTheme();
  loadEntries();
  bindEvents();
  renderTagFilterBar();
  renderEntryList();
  if (entries.length > 0) {
    openEntry(entries[0].id);
  }
}

// ──────────────── 主题管理 ────────────────

function initTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark') applyTheme('dark');
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next   = isDark ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_STORAGE_KEY, next);
}

function applyTheme(theme) {
  const btn = document.getElementById('btn-theme');
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (btn) btn.textContent = '☀️';
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (btn) btn.textContent = '🌙';
  }
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  document.getElementById('btn-new').addEventListener('click', createNewEntry);
  document.getElementById('btn-save').addEventListener('click', saveActiveEntry);
  document.getElementById('btn-delete').addEventListener('click', deleteActiveEntry);
  document.getElementById('btn-theme').addEventListener('click', toggleTheme);

  // 导出按钮
  document.getElementById('btn-export').addEventListener('click', exportEntries);

  // 导入文件选择器
  document.getElementById('import-file').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) importEntries(file);
    // 重置 input，允许重复导入相同文件
    e.target.value = '';
  });

  // 搜索框：Debounce 300ms
  document.getElementById('search-input').addEventListener('input', function() {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(function() {
      searchQuery = document.getElementById('search-input').value.toLowerCase().trim();
      renderEntryList();
    }, 300);
  });

  // 标签输入框：Enter 添加标签
  document.getElementById('tag-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTagToActive(this.value.trim());
      this.value = '';
    }
  });

  // 编辑区：实时更新字数统计
  document.getElementById('entry-content').addEventListener('input', updateWordCount);

  // Tab 切换
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      switchTab(btn.dataset.tab);
    });
  });
}

// ──────────────── 字数统计 ────────────────

/**
 * 统计正文字数并更新工具栏上的显示
 * 汉字 / 字母 / 数字各算一个字符
 */
function updateWordCount() {
  const content  = document.getElementById('entry-content').value;
  const countEl  = document.getElementById('word-count');
  if (!countEl) return;

  // 去掉空白符后的字符数（中文友好）
  const charCount = content.replace(/\s/g, '').length;
  countEl.textContent = charCount + ' 字';
}

// ──────────────── JSON 导出 ────────────────

/**
 * 将所有日记序列化为 JSON，通过 Blob 触发浏览器下载
 * 不依赖服务器，纯前端实现
 */
function exportEntries() {
  if (entries.length === 0) {
    alert('还没有日记可以导出');
    return;
  }

  const json     = JSON.stringify(entries, null, 2);
  const blob     = new Blob([json], { type: 'application/json' });
  const url      = URL.createObjectURL(blob);

  // 动态创建一个隐藏的 <a> 并模拟点击，触发下载
  const a        = document.createElement('a');
  a.href         = url;
  a.download     = 'journal-' + today() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // 释放临时 URL（避免内存泄漏）
  URL.revokeObjectURL(url);

  showAutosaveTip('导出成功 ✓');
}

// ──────────────── JSON 导入 ────────────────

/**
 * 读取用户选择的 JSON 文件，合并日记到现有数据中
 * 合并规则：以 id 为键，已存在的 id 不覆盖（保护本地数据）
 * @param {File} file
 */
function importEntries(file) {
  const reader = new FileReader();

  reader.onload = function(e) {
    let imported;
    try {
      imported = JSON.parse(e.target.result);
    } catch (err) {
      alert('文件格式错误，请选择有效的 JSON 文件');
      return;
    }

    if (!Array.isArray(imported)) {
      alert('导入失败：文件内容不是日记数组格式');
      return;
    }

    // 兼容性修复：确保每条导入的日记都有 tags 字段
    imported.forEach(function(entry) {
      if (!entry.tags) entry.tags = [];
    });

    // 合并：只导入当前不存在的 id（防止覆盖本地已修改的数据）
    const existingIds = new Set(entries.map(function(e) { return e.id; }));
    const newEntries  = imported.filter(function(entry) { return !existingIds.has(entry.id); });

    entries = entries.concat(newEntries);
    saveEntries();

    renderTagFilterBar();
    renderEntryList();

    showAutosaveTip('已导入 ' + newEntries.length + ' 篇 ✓');
  };

  reader.readAsText(file, 'utf-8');
}

// ──────────────── 搜索过滤 ────────────────

function getFilteredEntries() {
  return entries.filter(function(entry) {
    if (activeTagFilter) {
      const tags = entry.tags || [];
      if (!tags.includes(activeTagFilter)) return false;
    }
    if (!searchQuery) return true;

    const titleMatch   = (entry.title   || '').toLowerCase().includes(searchQuery);
    const contentMatch = (entry.content || '').toLowerCase().includes(searchQuery);
    return titleMatch || contentMatch;
  });
}

// ──────────────── 标签系统 ────────────────

function addTagToActive(tag) {
  if (!tag || !activeId) return;
  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;
  if (!entries[index].tags) entries[index].tags = [];
  if (entries[index].tags.includes(tag)) return;
  entries[index].tags.push(tag);
  saveEntries();
  renderTagsDisplay(entries[index].tags);
  renderTagFilterBar();
}

function removeTagFromActive(tag) {
  if (!activeId) return;
  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;
  entries[index].tags = (entries[index].tags || []).filter(function(t) { return t !== tag; });
  saveEntries();
  renderTagsDisplay(entries[index].tags);
  renderTagFilterBar();
}

function renderTagsDisplay(tags) {
  const container = document.getElementById('tags-display');
  if (!container) return;
  container.innerHTML = (tags || []).map(function(tag) {
    return `
      <span class="tag-badge">
        ${escapeHtml(tag)}
        <span class="tag-remove" onclick="removeTagFromActive('${escapeHtml(tag)}')">✕</span>
      </span>
    `;
  }).join('');
}

function renderTagFilterBar() {
  const bar = document.getElementById('tag-filter-bar');
  if (!bar) return;
  const allTags = [...new Set(entries.flatMap(function(e) { return e.tags || []; }))];
  if (allTags.length === 0) { bar.innerHTML = ''; return; }

  bar.innerHTML =
    `<span class="tag-filter-chip ${activeTagFilter === null ? 'active' : ''}"
           onclick="setTagFilter(null)">全部</span>` +
    allTags.map(function(tag) {
      return `<span class="tag-filter-chip ${activeTagFilter === tag ? 'active' : ''}"
                    onclick="setTagFilter('${escapeHtml(tag)}')">${escapeHtml(tag)}</span>`;
    }).join('');
}

function setTagFilter(tag) {
  activeTagFilter = tag;
  renderTagFilterBar();
  renderEntryList();
}

// ──────────────── 新建日记 ────────────────

function createNewEntry() {
  const newEntry = {
    id:        'journal_' + Date.now(),
    title:     '',
    content:   '',
    date:      today(),
    tags:      [],
    updatedAt: Date.now(),
  };
  entries.unshift(newEntry);
  saveEntries();
  renderTagFilterBar();
  renderEntryList();
  openEntry(newEntry.id);
}

// ──────────────── 保存日记 ────────────────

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
  showAutosaveTip('已保存 ✓');
}

// ──────────────── 删除日记 ────────────────

function deleteActiveEntry() {
  if (!activeId) return;
  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries.splice(index, 1);
  saveEntries();
  activeId = null;
  showEmptyState();
  renderTagFilterBar();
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

  renderTagsDisplay(entry.tags || []);
  updateWordCount(); // 打开日记时同步字数

  document.getElementById('empty-state').style.display = 'none';
  document.getElementById('editor-area').style.display = 'flex';

  switchTab('edit');
  renderEntryList();
}

// ──────────────── 渲染日记列表 ────────────────

function renderEntryList() {
  const list     = document.getElementById('entry-list');
  const filtered = getFilteredEntries();

  if (filtered.length === 0) {
    list.innerHTML = `<li class="no-result-tip">${searchQuery || activeTagFilter ? '没有匹配的日记' : '还没有日记'}</li>`;
    return;
  }

  list.innerHTML = filtered.map(function(entry) {
    const isActive     = entry.id === activeId;
    const displayTitle = entry.title || '新日记';
    const tags         = entry.tags  || [];

    return `
      <li class="entry-item ${isActive ? 'active' : ''}" onclick="openEntry('${entry.id}')">
        <div class="entry-item-title">${escapeHtml(displayTitle)}</div>
        ${tags.length > 0 ? `
          <div class="entry-item-tags">
            ${tags.map(function(t) { return `<span class="entry-tag-chip">${escapeHtml(t)}</span>`; }).join('')}
          </div>` : ''}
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
  if (tab === 'preview') renderPreview();
}

// ──────────────── Markdown 预览（使用 DOMPurify 防 XSS）────────────────

function renderPreview() {
  const content   = document.getElementById('entry-content').value;
  const previewEl = document.getElementById('preview-content');

  if (!content.trim()) {
    previewEl.innerHTML = '<p style="color:var(--text-muted)">还没有内容…</p>';
    return;
  }

  // DOMPurify.sanitize() 清洗 marked.parse() 输出的 HTML
  // 如果日记内容包含 <script> 等危险标签，DOMPurify 会移除它们
  previewEl.innerHTML = DOMPurify.sanitize(marked.parse(content));
}

// ──────────────── 保存提示 ────────────────

function showAutosaveTip(text) {
  const tip = document.getElementById('autosave-tip');
  if (!tip) return;
  tip.textContent = text;
  clearTimeout(autosaveTipTimer);
  autosaveTipTimer = setTimeout(function() { tip.textContent = ''; }, 1500);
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
  entries.forEach(function(e) { if (!e.tags) e.tags = []; });
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ──────────────── 工具函数 ────────────────

function today() { return new Date().toISOString().split('T')[0]; }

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
