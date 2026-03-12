// ============================================================
// 日记本 app.js — Iteration 4：搜索（Debounce）+ 标签系统
//
// 新增功能：
//   1. 搜索框：实时过滤日记列表（搜索标题和正文）
//   2. Debounce：停止输入 300ms 后才执行搜索，避免频繁渲染
//   3. 标签输入：Enter 添加标签，点 × 删除标签
//   4. 标签筛选栏：点击标签快速过滤日记
// ============================================================

// ──────────────── 常量 ────────────────

const STORAGE_KEY       = 'journal-entries';
const THEME_STORAGE_KEY = 'journal-theme';

// ──────────────── 状态变量 ────────────────

let entries         = [];
let activeId        = null;
let searchQuery     = '';       // 当前搜索关键词（小写）
let activeTagFilter = null;     // 当前激活的标签筛选（null = 全部）
let searchDebounceTimer = null; // Debounce 定时器引用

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

// ──────────────── 主题管理（同 iter-3）────────────────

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

  // 搜索框：用 Debounce 避免每次输入都重新渲染
  document.getElementById('search-input').addEventListener('input', function() {
    clearTimeout(searchDebounceTimer);

    // 300ms 内再次输入就重置计时器，停止输入 300ms 后才执行搜索
    searchDebounceTimer = setTimeout(function() {
      searchQuery = document.getElementById('search-input').value.toLowerCase().trim();
      renderEntryList(); // 只重新渲染列表，不刷新编辑区
    }, 300);
  });

  // 标签输入框：按 Enter 添加标签
  document.getElementById('tag-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault(); // 防止触发表单提交
      addTagToActive(this.value.trim());
      this.value = '';
    }
  });

  // Tab 切换
  document.querySelectorAll('.tab-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      switchTab(btn.dataset.tab);
    });
  });
}

// ──────────────── 搜索过滤 ────────────────

/**
 * 根据当前 searchQuery 和 activeTagFilter 过滤日记列表
 * @returns {Array} 过滤后的日记数组
 */
function getFilteredEntries() {
  return entries.filter(function(entry) {
    // 标签筛选：activeTagFilter 为 null 时不过滤
    if (activeTagFilter) {
      const tags = entry.tags || [];
      if (!tags.includes(activeTagFilter)) return false;
    }

    // 搜索关键词过滤：空字符串时不过滤
    if (!searchQuery) return true;

    const titleMatch   = (entry.title   || '').toLowerCase().includes(searchQuery);
    const contentMatch = (entry.content || '').toLowerCase().includes(searchQuery);

    return titleMatch || contentMatch;
  });
}

// ──────────────── 标签系统 ────────────────

/**
 * 给当前编辑中的日记添加一个标签
 * @param {string} tag - 标签文字
 */
function addTagToActive(tag) {
  if (!tag || !activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  // 确保 tags 字段存在
  if (!entries[index].tags) entries[index].tags = [];

  // 去重：同一个标签不添加两次
  if (entries[index].tags.includes(tag)) return;

  entries[index].tags.push(tag);
  saveEntries();

  renderTagsDisplay(entries[index].tags);
  renderTagFilterBar(); // 标签筛选栏也要更新
}

/**
 * 从当前编辑日记中删除指定标签
 * @param {string} tag - 要删除的标签
 */
function removeTagFromActive(tag) {
  if (!activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries[index].tags = (entries[index].tags || []).filter(function(t) { return t !== tag; });
  saveEntries();

  renderTagsDisplay(entries[index].tags);
  renderTagFilterBar();
}

/**
 * 渲染编辑区的标签气泡（已添加的标签 + 删除按钮）
 * @param {string[]} tags
 */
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

/**
 * 渲染左侧标签筛选栏
 * 从所有日记中提取唯一标签，生成筛选按钮
 */
function renderTagFilterBar() {
  const bar = document.getElementById('tag-filter-bar');
  if (!bar) return;

  // 收集所有日记的标签，去重
  const allTags = [...new Set(
    entries.flatMap(function(e) { return e.tags || []; })
  )];

  if (allTags.length === 0) {
    bar.innerHTML = '';
    return;
  }

  // "全部"按钮 + 各标签按钮
  bar.innerHTML =
    `<span class="tag-filter-chip ${activeTagFilter === null ? 'active' : ''}"
           onclick="setTagFilter(null)">全部</span>` +
    allTags.map(function(tag) {
      return `
        <span class="tag-filter-chip ${activeTagFilter === tag ? 'active' : ''}"
              onclick="setTagFilter('${escapeHtml(tag)}')">
          ${escapeHtml(tag)}
        </span>
      `;
    }).join('');
}

/**
 * 设置标签筛选器
 * @param {string|null} tag - 要筛选的标签，null 表示全部
 */
function setTagFilter(tag) {
  activeTagFilter = tag;
  renderTagFilterBar(); // 更新筛选栏按钮的激活状态
  renderEntryList();    // 重新渲染日记列表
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

// ──────────────── 保存当前日记 ────────────────

function saveActiveEntry() {
  if (!activeId) return;

  const index = entries.findIndex(function(e) { return e.id === activeId; });
  if (index === -1) return;

  entries[index].title     = document.getElementById('entry-title').value.trim() || '无标题';
  entries[index].content   = document.getElementById('entry-content').value;
  entries[index].date      = document.getElementById('entry-date').value;
  entries[index].updatedAt = Date.now();
  // tags 字段已在 addTagToActive/removeTagFromActive 里实时更新，这里不覆盖

  saveEntries();
  renderEntryList();
  renderPreview();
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

  // 渲染标签气泡
  renderTagsDisplay(entry.tags || []);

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

// ──────────────── Markdown 预览 ────────────────

function renderPreview() {
  const content   = document.getElementById('entry-content').value;
  const previewEl = document.getElementById('preview-content');

  if (!content.trim()) {
    previewEl.innerHTML = '<p style="color:var(--text-muted)">还没有内容…</p>';
    return;
  }

  // iter-5 会在这里加 DOMPurify.sanitize()
  previewEl.innerHTML = marked.parse(content);
}

// ──────────────── 自动保存提示 ────────────────

let autosaveTipTimer = null;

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

  // 老数据兼容：没有 tags 字段的日记默认为空数组
  entries.forEach(function(e) {
    if (!e.tags) e.tags = [];
  });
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
