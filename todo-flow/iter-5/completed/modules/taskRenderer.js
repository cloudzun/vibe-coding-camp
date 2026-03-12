/* =============================================
   modules/taskRenderer.js
   renderTaskList, renderBoardView, updateStatusBar
   ============================================= */

import { tasks } from './taskStore.js';
import { getFilteredTasks } from './filters.js';

// Exported so dragDrop.js can bind inline event handlers
export { handleDragStart, handleDragEnd, handleDragOverCard, handleDropOnCard }
  from './dragDrop.js';

// --------------- Helpers ---------------
export function escapeHtml(str) {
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
  return `<span class="task-due-badge ${overdue ? 'overdue' : ''}"
               aria-label="截止日期 ${label}${overdue ? '，已逾期' : ''}">📅 ${label}</span>`;
}

function getPriorityLabel(p) {
  return p === 'high' ? '高优先级' : p === 'medium' ? '中优先级' : '低优先级';
}

// --------------- List render ---------------
export function renderTaskList(selectedIndex, onCardClick, onToggleDone) {
  const list     = document.getElementById('task-list');
  const filtered = getFilteredTasks();
  filtered.sort((a, b) => a.order - b.order);

  if (filtered.length === 0) {
    list.innerHTML = '<li role="listitem" style="text-align:center;color:var(--text-mute);padding:32px">暂无任务</li>';
    return filtered;
  }

  list.innerHTML = filtered.map((t, idx) => {
    const isDone     = t.status === 'done';
    const isSelected = idx === selectedIndex;
    const prioLabel  = getPriorityLabel(t.priority);
    const statLabel  = t.status === 'todo' ? '待办' : t.status === 'in_progress' ? '进行中' : '已完成';
    return `
      <li class="task-card ${isSelected ? 'selected' : ''}"
          role="listitem"
          data-id="${t.id}"
          draggable="true"
          aria-label="${escapeHtml(t.title)}，${statLabel}，${prioLabel}"
          aria-selected="${isSelected}"
          ondragstart="window.__tf.handleDragStart(event, ${t.id})"
          ondragover="window.__tf.handleDragOverCard(event)"
          ondrop="window.__tf.handleDropOnCard(event, ${t.id})"
          ondragend="window.__tf.handleDragEnd(event)"
          onclick="window.__tf.handleCardClick(event, ${t.id})">
        <span class="drag-handle" aria-hidden="true">⠿</span>
        <span class="priority-dot ${escapeHtml(t.priority)}" aria-hidden="true"></span>
        <input type="checkbox" class="task-check"
               ${isDone ? 'checked' : ''}
               aria-label="标记"${escapeHtml(t.title)}"为完成"
               onclick="event.stopPropagation(); window.__tf.toggleTaskDone(${t.id})" />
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

  return filtered;
}

// --------------- Board render ---------------
export function renderBoardView() {
  const statuses = ['todo', 'in_progress', 'done'];
  const listIds  = { todo: 'board-list-todo', in_progress: 'board-list-inprogress', done: 'board-list-done' };
  const countIds = { todo: 'col-count-todo',  in_progress: 'col-count-inprogress',  done: 'col-count-done' };
  const filtered = getFilteredTasks();

  statuses.forEach(status => {
    const colTasks = filtered.filter(t => t.status === status);
    const countEl  = document.getElementById(countIds[status]);
    countEl.textContent = colTasks.length;
    countEl.setAttribute('aria-label', `共 ${colTasks.length} 个任务`);

    document.getElementById(listIds[status]).innerHTML = colTasks.map(t => `
      <li class="board-card"
          role="listitem"
          data-id="${t.id}"
          draggable="true"
          aria-label="${escapeHtml(t.title)}，${getPriorityLabel(t.priority)}"
          ondragstart="window.__tf.handleDragStart(event, ${t.id})"
          ondragend="window.__tf.handleDragEnd(event)"
          onclick="window.__tf.openEditPanel(${t.id})">
        <div class="task-title-text">${escapeHtml(t.title)}</div>
        <div class="task-meta" aria-hidden="true">
          <span class="priority-dot ${escapeHtml(t.priority)}" style="display:inline-block"></span>
          ${formatDueBadge(t.dueDate)}
        </div>
      </li>`
    ).join('') || '<li role="listitem" style="text-align:center;color:var(--text-mute);padding:16px;font-size:.8rem">空</li>';
  });
}

// --------------- Status bar ---------------
export function updateStatusBar() {
  document.getElementById('stat-todo').textContent       = `待办：${tasks.filter(t => t.status === 'todo').length}`;
  document.getElementById('stat-inprogress').textContent = `进行中：${tasks.filter(t => t.status === 'in_progress').length}`;
  document.getElementById('stat-done').textContent       = `已完成：${tasks.filter(t => t.status === 'done').length}`;
}
