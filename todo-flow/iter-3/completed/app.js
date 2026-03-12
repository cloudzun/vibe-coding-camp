/* =============================================
   TodoFlow iter-3 — Drag & Drop + Shortcuts + Filters
   ============================================= */

const STORAGE_KEY = 'todoflow-tasks';

// --------------- State ---------------
let tasks          = [];
let currentView    = 'list';
let searchQuery    = '';
let priorityFilter = 'all';
let statusFilter   = 'all';
let editingId      = null;
let selectedIndex  = -1;   // keyboard navigation index in filtered list
let dragSrcId      = null;  // id of dragged task

// --------------- Persistence ---------------
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
    tasks.forEach(t => {
      if (!t.description) t.description = '';
      if (!t.status)      t.status = 'todo';
      if (!t.priority)    t.priority = 'medium';
      if (!t.tags)        t.tags = [];
      if (!t.dueDate)     t.dueDate = '';
      if (t.order == null) t.order = 0;
    });
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// --------------- Filtering ---------------
function getFilteredTasks() {
  return tasks.filter(t => {
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchStatus   = statusFilter   === 'all' || t.status   === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch   = !q || t.title.toLowerCase().includes(q) ||
                          (t.description || '').toLowerCase().includes(q);
    return matchPriority && matchStatus && matchSearch;
  });
}

// --------------- CRUD ---------------
function addTask(title, priority, dueDate) {
  if (!title.trim()) return null;
  const maxOrder = tasks.length ? Math.max(...tasks.map(t => t.order)) : -1;
  const task = {
    id:          Date.now(),
    title:       title.trim(),
    description: '',
    status:      'todo',
    priority:    priority || 'medium',
    tags:        [],
    dueDate:     dueDate || '',
    createdAt:   new Date().toISOString(),
    order:       maxOrder + 1,
  };
  tasks.push(task);
  saveTasks();
  return task;
}

function deleteTask(id) {
  const card = document.querySelector(`.task-card[data-id="${id}"]`);
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderAll();
    }, 220);
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderAll();
  }
}

function toggleTaskDone(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  t.status = t.status === 'done' ? 'todo' : 'done';
  saveTasks();
  renderAll();
}

function cycleStatus(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
  t.status = cycle[t.status] || 'todo';
  saveTasks();
  renderAll();
}

// --------------- Drag & Drop (list reorder) ---------------
function handleDragStart(e, id) {
  dragSrcId = id;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(id));
  const card = e.currentTarget;
  requestAnimationFrame(() => card.classList.add('dragging'));
}

function handleDragEnd(e) {
  dragSrcId = null;
  document.querySelectorAll('.dragging, .drag-over').forEach(el => {
    el.classList.remove('dragging', 'drag-over');
  });
}

function handleDragOverCard(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const card = e.currentTarget;
  // Only highlight if not the dragged card
  if (dragSrcId !== parseInt(card.dataset.id)) {
    document.querySelectorAll('.task-card.drag-over').forEach(c => c.classList.remove('drag-over'));
    card.classList.add('drag-over');
  }
}

function handleDropOnCard(e, targetId) {
  e.preventDefault();
  if (dragSrcId == null || dragSrcId === targetId) return;

  const srcIndex = tasks.findIndex(t => t.id === dragSrcId);
  const tgtIndex = tasks.findIndex(t => t.id === targetId);
  if (srcIndex === -1 || tgtIndex === -1) return;

  // Reorder by splicing
  const [moved] = tasks.splice(srcIndex, 1);
  tasks.splice(tgtIndex, 0, moved);

  // Recompute order values
  tasks.forEach((t, i) => { t.order = i; });
  saveTasks();
  renderAll();
}

// --------------- Drag & Drop (board columns) ---------------
function handleDragOverColumn(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const col = e.currentTarget;
  document.querySelectorAll('.board-col.drag-over').forEach(c => c.classList.remove('drag-over'));
  col.classList.add('drag-over');
}

function handleDragLeaveColumn(e) {
  e.currentTarget.classList.remove('drag-over');
}

function handleDropOnColumn(e, newStatus) {
  e.preventDefault();
  const col = e.currentTarget;
  col.classList.remove('drag-over');
  if (dragSrcId == null) return;
  const t = tasks.find(t => t.id === dragSrcId);
  if (!t) return;
  t.status = newStatus;
  saveTasks();
  renderAll();
}

// Insert drag handlers on board columns
function bindBoardColumnDrag() {
  document.querySelectorAll('.board-col').forEach(col => {
    const status = col.dataset.status;
    col.addEventListener('dragover',   handleDragOverColumn);
    col.addEventListener('dragleave',  handleDragLeaveColumn);
    col.addEventListener('drop',       e => handleDropOnColumn(e, status));
  });
}

// --------------- Render ---------------
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDueBadge(dueDate) {
  if (!dueDate) return '';
  const due  = new Date(dueDate);
  const now  = new Date();
  const overdue = due < now && due.toDateString() !== now.toDateString();
  const label = due.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  return `<span class="task-due-badge ${overdue ? 'overdue' : ''}">📅 ${label}</span>`;
}

function renderTaskList() {
  const list = document.getElementById('task-list');
  const filtered = getFilteredTasks();
  // Sort by order
  filtered.sort((a, b) => a.order - b.order);

  if (filtered.length === 0) {
    list.innerHTML = '<li style="text-align:center;color:var(--text-mute);padding:32px">暂无任务</li>';
    return;
  }

  list.innerHTML = filtered.map((t, idx) => {
    const isDone     = t.status === 'done';
    const isSelected = idx === selectedIndex;
    return `
      <li class="task-card ${isSelected ? 'selected' : ''}"
          data-id="${t.id}"
          draggable="true"
          ondragstart="handleDragStart(event, ${t.id})"
          ondragover="handleDragOverCard(event)"
          ondrop="handleDropOnCard(event, ${t.id})"
          ondragend="handleDragEnd(event)"
          onclick="handleCardClick(event, ${t.id})">
        <span class="drag-handle" title="拖拽排序">⠿</span>
        <span class="priority-dot ${escapeHtml(t.priority)}"></span>
        <input type="checkbox" class="task-check" ${isDone ? 'checked' : ''}
               onclick="event.stopPropagation(); toggleTaskDone(${t.id})" />
        <div class="task-info">
          <div class="task-title-text ${isDone ? 'done' : ''}" >${escapeHtml(t.title)}</div>
          <div class="task-meta">
            <span>${escapeHtml(t.priority === 'high' ? '🔴 高' : t.priority === 'medium' ? '🟡 中' : '🟢 低')}</span>
            ${formatDueBadge(t.dueDate)}
          </div>
        </div>
      </li>`;
  }).join('');
}

function renderBoardView() {
  const statuses = ['todo', 'in_progress', 'done'];
  const listIds  = { todo: 'board-list-todo', in_progress: 'board-list-inprogress', done: 'board-list-done' };
  const countIds = { todo: 'col-count-todo',  in_progress: 'col-count-inprogress',  done: 'col-count-done' };

  const filtered = getFilteredTasks();

  statuses.forEach(status => {
    const colTasks = filtered.filter(t => t.status === status);
    document.getElementById(countIds[status]).textContent = colTasks.length;

    const ul = document.getElementById(listIds[status]);
    ul.innerHTML = colTasks.map(t => `
      <li class="board-card"
          data-id="${t.id}"
          draggable="true"
          ondragstart="handleDragStart(event, ${t.id})"
          ondragend="handleDragEnd(event)"
          onclick="openEditPanel(${t.id})">
        <div class="task-title-text">${escapeHtml(t.title)}</div>
        <div class="task-meta">
          <span class="priority-dot ${escapeHtml(t.priority)}" style="display:inline-block"></span>
          ${formatDueBadge(t.dueDate)}
        </div>
      </li>`
    ).join('') || '<li style="text-align:center;color:var(--text-mute);padding:16px;font-size:.8rem">空</li>';
  });
}

function updateStatusBar() {
  document.getElementById('stat-todo').textContent       = `待办：${tasks.filter(t => t.status === 'todo').length}`;
  document.getElementById('stat-inprogress').textContent = `进行中：${tasks.filter(t => t.status === 'in_progress').length}`;
  document.getElementById('stat-done').textContent       = `已完成：${tasks.filter(t => t.status === 'done').length}`;
}

function renderAll() {
  renderTaskList();
  renderBoardView();
  updateStatusBar();
}

// --------------- View switching ---------------
function setView(view) {
  currentView = view;
  document.getElementById('list-view').style.display  = view === 'list'  ? '' : 'none';
  document.getElementById('board-view').style.display = view === 'board' ? '' : 'none';
  document.getElementById('btn-list-view').classList.toggle('active',  view === 'list');
  document.getElementById('btn-board-view').classList.toggle('active', view === 'board');
}

// --------------- Edit panel ---------------
function openEditPanel(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;

  document.getElementById('panel-title').value = t.title;
  document.getElementById('panel-desc').value  = t.description || '';
  document.getElementById('panel-due').value   = t.dueDate || '';
  document.getElementById('panel-tags').value  = (t.tags || []).join(', ');

  document.querySelectorAll('.status-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.status === t.status);
  });
  document.querySelectorAll('.priority-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.priority === t.priority);
  });

  document.getElementById('edit-panel-overlay').style.display = '';
  document.getElementById('edit-panel').style.display = '';
  document.getElementById('panel-title').focus();
}

function closeEditPanel() {
  editingId = null;
  document.getElementById('edit-panel-overlay').style.display = 'none';
  document.getElementById('edit-panel').style.display         = 'none';
}

function savePanelChanges() {
  const t = tasks.find(t => t.id === editingId);
  if (!t) return;

  t.title       = document.getElementById('panel-title').value.trim() || t.title;
  t.description = document.getElementById('panel-desc').value;
  t.dueDate     = document.getElementById('panel-due').value;
  const rawTags = document.getElementById('panel-tags').value;
  t.tags        = rawTags.split(',').map(s => s.trim()).filter(Boolean);

  const activeStatus   = document.querySelector('.status-btn.active');
  const activePriority = document.querySelector('.priority-btn.active');
  if (activeStatus)   t.status   = activeStatus.dataset.status;
  if (activePriority) t.priority = activePriority.dataset.priority;

  saveTasks();
  closeEditPanel();
  renderAll();
}

function handleCardClick(e, id) {
  // Don't open panel when clicking checkbox or drag handle
  if (e.target.matches('input[type="checkbox"], .drag-handle')) return;
  openEditPanel(id);
}

// --------------- Filters ---------------
function setPriorityFilter(val) {
  priorityFilter = val;
  document.querySelectorAll('[data-filter-type="priority"]').forEach(b => {
    b.classList.toggle('active', b.dataset.filterValue === val);
  });
  selectedIndex = -1;
  renderAll();
}

function setStatusFilter(val) {
  statusFilter = val;
  document.querySelectorAll('[data-filter-type="status"]').forEach(b => {
    b.classList.toggle('active', b.dataset.filterValue === val);
  });
  selectedIndex = -1;
  renderAll();
}

// --------------- Keyboard shortcuts ---------------
function bindKeyboard() {
  document.addEventListener('keydown', e => {
    const tag = e.target.tagName;
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    // Panel open — only Esc works globally
    if (editingId !== null) {
      if (e.key === 'Escape') { closeEditPanel(); e.preventDefault(); }
      return;
    }

    // Shortcuts overlay
    if (e.key === 'Escape') {
      const overlay = document.getElementById('shortcuts-overlay');
      if (overlay.style.display !== 'none') {
        toggleShortcutsHelp(false);
        e.preventDefault();
        return;
      }
      selectedIndex = -1;
      renderAll();
      return;
    }

    // These shortcuts must NOT fire when typing in an input
    if (inInput) return;

    switch (e.key) {
      case 'n':
      case 'N':
        e.preventDefault();
        document.getElementById('task-title-input').focus();
        break;

      case '/':
        e.preventDefault();
        document.getElementById('search-input').focus();
        break;

      case '?':
        e.preventDefault();
        toggleShortcutsHelp();
        break;

      case 'ArrowDown': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (filtered.length === 0) break;
        selectedIndex = Math.min(selectedIndex + 1, filtered.length - 1);
        renderAll();
        scrollToSelected();
        break;
      }

      case 'ArrowUp': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (filtered.length === 0) break;
        selectedIndex = Math.max(selectedIndex - 1, 0);
        renderAll();
        scrollToSelected();
        break;
      }

      case 'Enter': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (selectedIndex >= 0 && selectedIndex < filtered.length) {
          openEditPanel(filtered[selectedIndex].id);
        }
        break;
      }

      case 'd':
      case 'D': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (selectedIndex >= 0 && selectedIndex < filtered.length) {
          const t = filtered[selectedIndex];
          t.status = t.status === 'done' ? 'todo' : 'done';
          saveTasks();
          renderAll();
        }
        break;
      }
    }
  });
}

function scrollToSelected() {
  requestAnimationFrame(() => {
    const selectedCard = document.querySelector('.task-card.selected');
    if (selectedCard) selectedCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

// --------------- Shortcuts help ---------------
function toggleShortcutsHelp(force) {
  const overlay = document.getElementById('shortcuts-overlay');
  const show = force !== undefined ? force : overlay.style.display === 'none';
  overlay.style.display = show ? '' : 'none';
}

// --------------- Init ---------------
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();

  // Add task form
  document.getElementById('add-task-form').addEventListener('submit', e => {
    e.preventDefault();
    const input    = document.getElementById('task-title-input');
    const priority = document.getElementById('priority-select').value;
    const dueDate  = document.getElementById('due-date-input').value;
    const task     = addTask(input.value, priority, dueDate);
    if (task) {
      input.value = '';
      document.getElementById('due-date-input').value = '';
      renderAll();
    }
  });

  // View buttons
  document.getElementById('btn-list-view').addEventListener('click',  () => setView('list'));
  document.getElementById('btn-board-view').addEventListener('click', () => setView('board'));

  // Search
  document.getElementById('search-input').addEventListener('input', e => {
    searchQuery   = e.target.value;
    selectedIndex = -1;
    renderAll();
  });

  // Filter buttons
  document.getElementById('filter-bar').addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    const type = btn.dataset.filterType;
    const val  = btn.dataset.filterValue;
    if (type === 'priority') setPriorityFilter(val);
    if (type === 'status')   setStatusFilter(val);
  });

  // Edit panel controls
  document.getElementById('panel-close').addEventListener('click',      closeEditPanel);
  document.getElementById('edit-panel-overlay').addEventListener('click', closeEditPanel);
  document.getElementById('btn-panel-save').addEventListener('click',   savePanelChanges);
  document.getElementById('btn-panel-delete').addEventListener('click', () => {
    if (editingId !== null) { closeEditPanel(); deleteTask(editingId); }
  });

  // Status / priority button toggles in panel
  document.getElementById('status-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.status-btn');
    if (!btn) return;
    document.querySelectorAll('.status-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
  document.getElementById('priority-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.priority-btn');
    if (!btn) return;
    document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });

  // Shortcuts button & close
  document.getElementById('btn-shortcuts').addEventListener('click', () => toggleShortcutsHelp(true));
  document.getElementById('shortcuts-close').addEventListener('click', () => toggleShortcutsHelp(false));
  document.getElementById('shortcuts-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) toggleShortcutsHelp(false);
  });

  // Esc in edit panel
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && editingId !== null) closeEditPanel();
  });

  bindKeyboard();
  bindBoardColumnDrag();
  renderAll();
});
