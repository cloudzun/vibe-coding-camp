/* =============================================
   modules/dragDrop.js
   All drag event handlers for list + board
   ============================================= */

import { reorderTasks, tasks } from './taskStore.js';

// Shared drag state
export let dragSrcId = null;

export function handleDragStart(e, id) {
  dragSrcId = id;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(id));
  const card = e.currentTarget;
  requestAnimationFrame(() => card.classList.add('dragging'));
}

export function handleDragEnd(e) {
  dragSrcId = null;
  document.querySelectorAll('.dragging, .drag-over').forEach(el => {
    el.classList.remove('dragging', 'drag-over');
  });
}

export function handleDragOverCard(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const card = e.currentTarget;
  if (dragSrcId !== parseInt(card.dataset.id)) {
    document.querySelectorAll('.task-card.drag-over').forEach(c => c.classList.remove('drag-over'));
    card.classList.add('drag-over');
  }
}

export function handleDropOnCard(e, targetId) {
  e.preventDefault();
  if (dragSrcId == null) return;
  reorderTasks(dragSrcId, targetId);
}

// --------------- Board column drag ---------------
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

function handleDropOnColumn(e, newStatus, onRender) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (dragSrcId == null) return;
  const t = tasks.find(t => t.id === dragSrcId);
  if (!t) return;
  t.status = newStatus;
  // saveTasks is already handled by taskStore pattern — but task was mutated directly
  // so we import saveTasks
  import('./taskStore.js').then(m => { m.saveTasks(); onRender(); });
}

export function bindBoardColumnDrag(onRender) {
  document.querySelectorAll('.board-col').forEach(col => {
    const status = col.dataset.status;
    col.addEventListener('dragover',  handleDragOverColumn);
    col.addEventListener('dragleave', handleDragLeaveColumn);
    col.addEventListener('drop',      e => handleDropOnColumn(e, status, onRender));
  });
}
