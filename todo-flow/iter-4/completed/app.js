/* =============================================
   TodoFlow iter-4 — ARIA + Accessibility + Focus Management
   + Alt+↑↓ reorder, Alt+←→ column shift
   ============================================= */

const STORAGE_KEY = 'todoflow-tasks';

// --------------- State ---------------
let tasks          = [];
let currentView    = 'list';
let searchQuery    = '';
let priorityFilter = 'all';
let statusFilter   = 'all';
let editingId      = null;
let selectedIndex  = -1;
let dragSrcId      = null;

// Track what had focus before panel opened (for restoration)
let prePanelFocus  = null;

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

// --------------- Screen reader announcer ---------------
function announceToScreenReader(msg) {
  const el = document.getElementById('sr-announce');
  // Clear then set forces re-announcement even if same text
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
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
  const taskTitle = (tasks.find(t => t.id === id) || {}).title || '';
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      selectedIndex = -1;
      renderAll();
      announceToScreenReader(`任务"${taskTitle}"已删除`);
      // Return focus to add input after delete
      document.getElementById('task-title-input').focus();
    }, 220);
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    selectedIndex = -1;
    renderAll();
    announceToScreenReader(`任务"${taskTitle}"已删除`);
    document.getElementById('task-title-input').focus();
  }
}

function toggleTaskDone(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  t.status = t.status === 'done' ? 'todo' : 'done';
  saveTasks();
  renderAll();
  announceToScreenReader(
    t.status === 'done' ? `任务"${t.title}"已标记为完成` : `任务"${t.title}"已重新标记为待办`
  );
}

function cycleStatus(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
  t.status = cycle[t.status] || 'todo';
  saveTasks();
  renderAll();
}

// --------------- Alt+↑↓ keyboard reorder (list view) ---------------
function reorderSelectedTask(direction) {
  const filtered = getFilteredTasks();
  filtered.sort((a, b) => a.order - b.order);
  if (selectedIndex < 0 || selectedIndex >= filtered.length) return;

  const task = filtered[selectedIndex];
  const newIndex = selectedIndex + direction;
  if (newIndex < 0 || newIndex >= filtered.length) return;

  const neighbour = filtered[newIndex];

  // Swap order values
  const tempOrder = task.order;
  task.order      = neighbour.order;
  neighbour.order = tempOrder;

  selectedIndex   = newIndex;
  saveTasks();
  renderAll();
  announceToScreenReader(
    `任务"${task.title}"已移动到第 ${newIndex + 1} 位`
  );
  scrollToSelected();
}

// --------------- Alt+←→ keyboard column shift (board view) ---------------
function shiftSelectedTaskColumn(direction) {
  const filtered = getFilteredTasks();
  if (selectedIndex < 0 || selectedIndex >= filtered.length) return;

  const task   = filtered[selectedIndex];
  const cols   = ['todo', 'in_progress', 'done'];
  const colIdx = cols.indexOf(task.status);
  const newCol = cols[colIdx + direction];
  if (!newCol) return;

  task.status = newCol;
  saveTasks();
  renderAll();
  const colNames = { todo: '待办', in_progress: '进行中', done: '已完成' };
  announceToScreenReader(`任务"${task.title}"移动到${colNames[newCol]}列`);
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

  const [moved] = tasks.splice(srcIndex, 1);
  tasks.splice(tgtIndex, 0, moved);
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

function bindBoardColumnDrag() {
  document.querySelectorAll('.board-col').forEach(col => {
    const status = col.dataset.status;
    col.addEventListener('dragover',  handleDragOverColumn);
    col.addEventListener('dragleave', handleDragLeaveColumn);
    col.addEventListener('drop',      e => handleDropOnColumn(e, status));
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
  const due     = new Date(dueDate);
  const now     = new Date();
  const overdue = due < now && due.toDateString() !== now.toDateString();
  const label   = due.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  return `<span class="task-due-badge ${overdue ? 'overdue' : ''}" aria-label="截止日期 ${label}${overdue ? '，已逾期' : ''}">📅 ${label}</span>`;
}

function getPriorityLabel(p) {
  return p === 'high' ? '高优先级' : p === 'medium' ? '中优先级' : '低优先级';
}

function renderTaskList() {
  const list     = document.getElementById('task-list');
  const filtered = getFilteredTasks();
  filtered.sort((a, b) => a.order - b.order);

  if (filtered.length === 0) {
    list.innerHTML = '<li role="listitem" style="text-align:center;color:var(--text-mute);padding:32px">暂无任务</li>';
    return;
  }

  list.innerHTML = filtered.map((t, idx) => {
    const isDone     = t.status === 'done';
    const isSelected = idx === selectedIndex;
    const priorityLabel = getPriorityLabel(t.priority);
    const statusLabel   = t.status === 'todo' ? '待办' : t.status === 'in_progress' ? '进行中' : '已完成';
    return `
      <li class="task-card ${isSelected ? 'selected' : ''}"
          role="listitem"
          data-id="${t.id}"
          draggable="true"
          aria-label="${escapeHtml(t.title)}，${statusLabel}，${priorityLabel}${isDone ? '，已完成' : ''}"
          aria-selected="${isSelected}"
          ondragstart="handleDragStart(event, ${t.id})"
          ondragover="handleDragOverCard(event)"
          ondrop="handleDropOnCard(event, ${t.id})"
          ondragend="handleDragEnd(event)"
          onclick="handleCardClick(event, ${t.id})">
        <span class="drag-handle" title="拖拽排序" aria-hidden="true">⠿</span>
        <span class="priority-dot ${escapeHtml(t.priority)}" aria-hidden="true"></span>
        <input type="checkbox" class="task-check"
               id="check-${t.id}"
               ${isDone ? 'checked' : ''}
               aria-label="标记任务"${escapeHtml(t.title)}"为完成"
               onclick="event.stopPropagation(); toggleTaskDone(${t.id})" />
        <div class="task-info">
          <div class="task-title-text ${isDone ? 'done' : ''}">${escapeHtml(t.title)}</div>
          <div class="task-meta" aria-hidden="true">
            <span>${escapeHtml(t.priority === 'high' ? '🔴 高' : t.priority === 'medium' ? '🟡 中' : '🟢 低')}</span>
            ${formatDueBadge(t.dueDate)}
          </div>
        </div>
        ${isSelected ? '<span class="kb-reorder-hint" aria-hidden="true">Alt+↑↓ 移动</span>' : ''}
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
    const countEl  = document.getElementById(countIds[status]);
    countEl.textContent = colTasks.length;
    countEl.setAttribute('aria-label', `共 ${colTasks.length} 个任务`);

    const ul = document.getElementById(listIds[status]);
    ul.innerHTML = colTasks.map((t, idx) => {
      const isSelected = currentView === 'board' && // match by task id in filtered
        getFilteredTasks().indexOf(t) === selectedIndex;
      return `
        <li class="board-card ${isSelected ? 'selected' : ''}"
            role="listitem"
            data-id="${t.id}"
            draggable="true"
            aria-label="${escapeHtml(t.title)}，${getPriorityLabel(t.priority)}"
            ondragstart="handleDragStart(event, ${t.id})"
            ondragend="handleDragEnd(event)"
            onclick="openEditPanel(${t.id})">
          <div class="task-title-text">${escapeHtml(t.title)}</div>
          <div class="task-meta" aria-hidden="true">
            <span class="priority-dot ${escapeHtml(t.priority)}" style="display:inline-block"></span>
            ${formatDueBadge(t.dueDate)}
          </div>
        </li>`;
    }).join('') || '<li role="listitem" style="text-align:center;color:var(--text-mute);padding:16px;font-size:.8rem">空</li>';
  });
}

function updateStatusBar() {
  const todoCount  = tasks.filter(t => t.status === 'todo').length;
  const inpCount   = tasks.filter(t => t.status === 'in_progress').length;
  const doneCount  = tasks.filter(t => t.status === 'done').length;
  document.getElementById('stat-todo').textContent       = `待办：${todoCount}`;
  document.getElementById('stat-inprogress').textContent = `进行中：${inpCount}`;
  document.getElementById('stat-done').textContent       = `已完成：${doneCount}`;
}

function renderAll() {
  renderTaskList();
  renderBoardView();
  updateStatusBar();
  // Sync view-btn aria-pressed
  document.getElementById('btn-list-view').setAttribute('aria-pressed',  currentView === 'list'  ? 'true' : 'false');
  document.getElementById('btn-board-view').setAttribute('aria-pressed', currentView === 'board' ? 'true' : 'false');
}

// --------------- View switching ---------------
function setView(view) {
  currentView = view;
  document.getElementById('list-view').style.display  = view === 'list'  ? '' : 'none';
  document.getElementById('board-view').style.display = view === 'board' ? '' : 'none';
  document.getElementById('btn-list-view').classList.toggle('active',  view === 'list');
  document.getElementById('btn-board-view').classList.toggle('active', view === 'board');
  document.getElementById('btn-list-view').setAttribute('aria-pressed',  view === 'list'  ? 'true' : 'false');
  document.getElementById('btn-board-view').setAttribute('aria-pressed', view === 'board' ? 'true' : 'false');
}

// --------------- Edit panel ---------------
function openEditPanel(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;

  // Save focus for restoration
  prePanelFocus = document.activeElement;

  document.getElementById('panel-title').value = t.title;
  document.getElementById('panel-desc').value  = t.description || '';
  document.getElementById('panel-due').value   = t.dueDate || '';
  document.getElementById('panel-tags').value  = (t.tags || []).join(', ');

  document.querySelectorAll('.status-btn').forEach(b => {
    const active = b.dataset.status === t.status;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  document.querySelectorAll('.priority-btn').forEach(b => {
    const active = b.dataset.priority === t.priority;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  document.getElementById('edit-panel-overlay').style.display = '';
  document.getElementById('edit-panel').style.display = '';

  // Focus the title input in the panel
  requestAnimationFrame(() => {
    document.getElementById('panel-title').focus();
  });
}

function closeEditPanel() {
  editingId = null;
  document.getElementById('edit-panel-overlay').style.display = 'none';
  document.getElementById('edit-panel').style.display         = 'none';

  // Return focus to where user was
  if (prePanelFocus && prePanelFocus.focus) {
    requestAnimationFrame(() => prePanelFocus.focus());
  }
  prePanelFocus = null;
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
  announceToScreenReader(`任务"${t.title}"已保存`);
}

function handleCardClick(e, id) {
  if (e.target.matches('input[type="checkbox"], .drag-handle')) return;
  openEditPanel(id);
}

// --------------- Filters ---------------
function setPriorityFilter(val) {
  priorityFilter = val;
  document.querySelectorAll('[data-filter-type="priority"]').forEach(b => {
    const active = b.dataset.filterValue === val;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  selectedIndex = -1;
  renderAll();
}

function setStatusFilter(val) {
  statusFilter = val;
  document.querySelectorAll('[data-filter-type="status"]').forEach(b => {
    const active = b.dataset.filterValue === val;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  selectedIndex = -1;
  renderAll();
}

// --------------- Keyboard shortcuts ---------------
function bindKeyboard() {
  document.addEventListener('keydown', e => {
    const tag     = e.target.tagName;
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    // Panel open — trap: only Esc exits, Tab stays inside
    if (editingId !== null) {
      if (e.key === 'Escape') { closeEditPanel(); e.preventDefault(); }
      return;
    }

    // Shortcuts overlay open — only Esc
    const shortcutsOverlay = document.getElementById('shortcuts-overlay');
    if (shortcutsOverlay.style.display !== 'none') {
      if (e.key === 'Escape') { toggleShortcutsHelp(false); e.preventDefault(); }
      return;
    }

    // Esc — clear selection
    if (e.key === 'Escape') {
      selectedIndex = -1;
      renderAll();
      return;
    }

    // Alt+Arrow shortcuts — work even in list (not inside text inputs)
    if (e.altKey) {
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (currentView === 'list') reorderSelectedTask(-1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (currentView === 'list') reorderSelectedTask(1);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (currentView === 'board') shiftSelectedTaskColumn(-1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (currentView === 'board') shiftSelectedTaskColumn(1);
          break;
      }
      return;
    }

    // Letter/symbol shortcuts — skip when typing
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
        announceToScreenReader(`已选中：${filtered[selectedIndex].title}`);
        break;
      }

      case 'ArrowUp': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (filtered.length === 0) break;
        selectedIndex = Math.max(selectedIndex - 1, 0);
        renderAll();
        scrollToSelected();
        announceToScreenReader(`已选中：${filtered[selectedIndex].title}`);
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
          announceToScreenReader(
            t.status === 'done' ? `任务"${t.title}"已完成` : `任务"${t.title}"已重新标为待办`
          );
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
  const show    = force !== undefined ? force : overlay.style.display === 'none';
  overlay.style.display = show ? '' : 'none';
  if (show) {
    requestAnimationFrame(() => {
      document.getElementById('shortcuts-close').focus();
    });
  }
}

// --------------- Init ---------------
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();

  // Add task form — focus management after add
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
      announceToScreenReader(`已添加任务：${task.title}`);
      // Keep focus in the input for rapid entry
      input.focus();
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
  document.getElementById('panel-close').addEventListener('click',        closeEditPanel);
  document.getElementById('edit-panel-overlay').addEventListener('click', closeEditPanel);
  document.getElementById('btn-panel-save').addEventListener('click',     savePanelChanges);
  document.getElementById('btn-panel-delete').addEventListener('click',   () => {
    if (editingId !== null) {
      const id = editingId;
      closeEditPanel();
      deleteTask(id);
    }
  });

  // Status / priority toggle buttons
  document.getElementById('status-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.status-btn');
    if (!btn) return;
    document.querySelectorAll('.status-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  });
  document.getElementById('priority-buttons').addEventListener('click', e => {
    const btn = e.target.closest('.priority-btn');
    if (!btn) return;
    document.querySelectorAll('.priority-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  });

  // Shortcuts
  document.getElementById('btn-shortcuts').addEventListener('click', () => toggleShortcutsHelp(true));
  document.getElementById('shortcuts-close').addEventListener('click', () => toggleShortcutsHelp(false));
  document.getElementById('shortcuts-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) toggleShortcutsHelp(false);
  });

  bindKeyboard();
  bindBoardColumnDrag();
  renderAll();

  // Focus the add input on startup
  document.getElementById('task-title-input').focus();
});
