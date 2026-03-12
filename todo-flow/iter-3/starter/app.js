// ============================================================
// TodoFlow app.js — Iteration 2：三状态流转 + 看板视图 + 编辑面板
//
// 新增功能：
//   1. 三状态：todo / in_progress / done（不再只是 checkbox）
//   2. 看板视图：三列展示，按 status 分类
//   3. 编辑面板：侧滑打开，可修改标题/描述/状态/优先级/截止日期/标签
// ============================================================

const STORAGE_KEY = 'todoflow-tasks';

let tasks           = [];
let currentView     = 'list'; // 'list' | 'board'
let editingTaskId   = null;   // 当前正在编辑的任务 id

// ──────────────── 初始化 ────────────────

function init() {
  loadTasks();
  bindEvents();
  setView('list');
  renderAll();
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  // 添加任务
  document.getElementById('add-task-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const title = document.getElementById('task-title-input').value.trim();
    if (!title) return;
    addTask(
      title,
      document.getElementById('priority-select').value,
      document.getElementById('due-date-input').value
    );
    document.getElementById('task-title-input').value = '';
    document.getElementById('due-date-input').value = '';
  });

  // 视图切换
  document.getElementById('btn-list-view').addEventListener('click', function()  { setView('list');  });
  document.getElementById('btn-board-view').addEventListener('click', function() { setView('board'); });

  // 编辑面板按钮
  document.getElementById('edit-panel-overlay').addEventListener('click', closeEditPanel);
  document.getElementById('panel-close').addEventListener('click', closeEditPanel);
  document.getElementById('btn-panel-save').addEventListener('click', savePanelChanges);
  document.getElementById('btn-panel-delete').addEventListener('click', deleteFromPanel);

  // 状态按钮（编辑面板内）
  document.querySelectorAll('.status-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.status-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

  // 优先级按钮（编辑面板内）
  document.querySelectorAll('.priority-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.priority-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

  // Esc 关闭编辑面板
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeEditPanel();
  });
}

// ──────────────── 视图切换 ────────────────

function setView(view) {
  currentView = view;
  document.getElementById('list-view').style.display  = view === 'list'  ? 'block' : 'none';
  document.getElementById('board-view').style.display = view === 'board' ? 'block' : 'none';

  document.getElementById('btn-list-view').classList.toggle('active',  view === 'list');
  document.getElementById('btn-board-view').classList.toggle('active', view === 'board');
}

// ──────────────── 数据操作 ────────────────

function addTask(title, priority, dueDate) {
  const task = {
    id:          'task_' + Date.now(),
    title:       title,
    description: '',
    status:      'todo',
    priority:    priority || 'medium',
    tags:        [],
    dueDate:     dueDate || '',
    createdAt:   Date.now(),
    order:       tasks.length,
  };
  tasks.unshift(task);
  saveTasks();
  renderAll();
}

/**
 * 切换任务状态（看板卡片右上角快速按钮）
 * 规则：todo → in_progress → done → todo（循环）
 */
function cycleStatus(id) {
  const task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;

  const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
  task.status = cycle[task.status] || 'todo';
  saveTasks();
  renderAll();
}

function deleteTask(id) {
  tasks = tasks.filter(function(t) { return t.id !== id; });
  saveTasks();
  renderAll();
}

// ──────────────── 编辑面板 ────────────────

function openEditPanel(id) {
  const task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;

  editingTaskId = id;

  // 填入当前值
  document.getElementById('panel-title').value = task.title;
  document.getElementById('panel-desc').value  = task.description || '';
  document.getElementById('panel-due').value   = task.dueDate || '';
  document.getElementById('panel-tags').value  = (task.tags || []).join(', ');

  // 状态按钮激活
  document.querySelectorAll('.status-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.status === task.status);
  });

  // 优先级按钮激活
  document.querySelectorAll('.priority-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.priority === task.priority);
  });

  document.getElementById('edit-panel-overlay').style.display = 'block';
  document.getElementById('edit-panel').style.display         = 'flex';
  document.getElementById('panel-title').focus();
}

function closeEditPanel() {
  editingTaskId = null;
  document.getElementById('edit-panel-overlay').style.display = 'none';
  document.getElementById('edit-panel').style.display         = 'none';
}

function savePanelChanges() {
  if (!editingTaskId) return;
  const task = tasks.find(function(t) { return t.id === editingTaskId; });
  if (!task) return;

  const activeStatusBtn   = document.querySelector('.status-btn.active');
  const activePriorityBtn = document.querySelector('.priority-btn.active');
  const tagsRaw = document.getElementById('panel-tags').value;

  task.title       = document.getElementById('panel-title').value.trim() || task.title;
  task.description = document.getElementById('panel-desc').value;
  task.status      = activeStatusBtn   ? activeStatusBtn.dataset.status     : task.status;
  task.priority    = activePriorityBtn ? activePriorityBtn.dataset.priority : task.priority;
  task.dueDate     = document.getElementById('panel-due').value;
  task.tags        = tagsRaw.split(',').map(function(t) { return t.trim(); }).filter(Boolean);

  saveTasks();
  closeEditPanel();
  renderAll();
}

function deleteFromPanel() {
  if (!editingTaskId) return;
  deleteTask(editingTaskId);
  closeEditPanel();
}

// ──────────────── 渲染：全部 ────────────────

function renderAll() {
  renderTaskList();
  renderBoardView();
  updateStatusBar();
}

// ──────────────── 渲染：列表视图 ────────────────

function renderTaskList() {
  const list = document.getElementById('task-list');

  if (tasks.length === 0) {
    list.innerHTML = '<li class="empty-tip">还没有任务，添加第一个吧！</li>';
    return;
  }

  list.innerHTML = tasks.map(function(task) {
    const isDone   = task.status === 'done';
    const tagHtml  = (task.tags || []).length > 0
      ? `<div class="task-tags">${task.tags.map(function(t) { return `<span class="task-tag">${escapeHtml(t)}</span>`; }).join('')}</div>`
      : '';

    return `
      <li class="task-card priority-${task.priority} ${isDone ? 'is-done' : ''}"
          onclick="openEditPanel('${task.id}')">
        <input type="checkbox" class="task-checkbox" ${isDone ? 'checked' : ''}
               onclick="event.stopPropagation(); cycleStatus('${task.id}')" />
        <div class="task-main">
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="status-badge ${task.status}">${statusLabel(task.status)}</span>
            ${task.dueDate ? `<span class="task-due-date">📅 ${task.dueDate}</span>` : ''}
            ${tagHtml}
          </div>
        </div>
        <button class="btn-delete-task" onclick="event.stopPropagation(); deleteTask('${task.id}')"
                title="删除">🗑</button>
      </li>
    `;
  }).join('');
}

// ──────────────── 渲染：看板视图 ────────────────

function renderBoardView() {
  const statusGroups = { todo: [], in_progress: [], done: [] };
  tasks.forEach(function(task) {
    if (statusGroups[task.status]) statusGroups[task.status].push(task);
  });

  renderBoardColumn('todo',        statusGroups.todo);
  renderBoardColumn('inprogress',  statusGroups.in_progress);
  renderBoardColumn('done',        statusGroups.done);

  document.getElementById('col-count-todo').textContent        = statusGroups.todo.length;
  document.getElementById('col-count-inprogress').textContent  = statusGroups.in_progress.length;
  document.getElementById('col-count-done').textContent        = statusGroups.done.length;
}

function renderBoardColumn(colKey, colTasks) {
  const list = document.getElementById('board-list-' + colKey);
  if (!list) return;

  if (colTasks.length === 0) {
    list.innerHTML = '<li class="empty-tip" style="padding:16px;font-size:0.82rem">（空）</li>';
    return;
  }

  list.innerHTML = colTasks.map(function(task) {
    const isDone  = task.status === 'done';
    return `
      <li class="board-card ${isDone ? 'is-done' : ''}" onclick="openEditPanel('${task.id}')">
        <div class="board-card-title">${escapeHtml(task.title)}</div>
        <div class="board-card-meta">
          <span style="width:8px;height:8px;border-radius:50%;background:var(--priority-${task.priority});display:inline-block;flex-shrink:0"></span>
          ${task.dueDate ? `<span class="task-due-date">📅 ${task.dueDate}</span>` : ''}
        </div>
      </li>
    `;
  }).join('');
}

// ──────────────── 状态栏 ────────────────

function updateStatusBar() {
  document.getElementById('stat-todo').textContent       = '待办：'   + tasks.filter(function(t) { return t.status === 'todo'; }).length;
  document.getElementById('stat-inprogress').textContent = '进行中：' + tasks.filter(function(t) { return t.status === 'in_progress'; }).length;
  document.getElementById('stat-done').textContent       = '已完成：' + tasks.filter(function(t) { return t.status === 'done'; }).length;
}

// ──────────────── localStorage ────────────────

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    tasks = stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.warn('任务加载失败：', e.message);
    tasks = [];
  }
  tasks.forEach(function(t) { if (!t.tags) t.tags = []; });
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ──────────────── 工具函数 ────────────────

function statusLabel(status) {
  const labels = { todo: '待办', in_progress: '进行中', done: '已完成' };
  return labels[status] || status;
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
