/**
 * TodoFlow iter-5 — ES6 Module Entry Point
 * Imports from modules/, registers window.__tf bridge, bootstraps app.
 */

import { loadTasks, saveTasks, addTask, deleteTaskById,
         toggleTaskDone, updateTask, tasks }    from './modules/taskStore.js';
import { bindFilterBar, getFilteredTasks,
         setPriorityFilter, setStatusFilter }   from './modules/filters.js';
import { renderTaskList, renderBoardView,
         updateStatusBar, escapeHtml }          from './modules/taskRenderer.js';
import { handleDragStart, handleDragEnd,
         handleDragOverCard, handleDropOnCard,
         bindBoardColumnDrag }                  from './modules/dragDrop.js';
import { bindKeyboard }                         from './modules/shortcuts.js';
import { announceToScreenReader }               from './modules/announce.js';

// ─── App State ───────────────────────────────────────────────────────────────
let currentView    = 'list';
let editingId      = null;
let selectedIndex  = -1;
let prePanelFocus  = null;

// ─── window.__tf bridge ──────────────────────────────────────────────────────
// taskRenderer.js builds innerHTML with inline handlers like
//   ondragstart="window.__tf.handleDragStart(event, 1)"
// ES modules are scoped, so inline handlers can't reach module-level
// functions directly — the window.__tf bridge solves this.
window.__tf = {
  handleDragStart,
  handleDragEnd,
  handleDragOverCard,
  handleDropOnCard,
  handleCardClick,
  toggleTaskDoneById,
  openEditPanel,
};

// ─── Render ──────────────────────────────────────────────────────────────────
function renderAll() {
  const view = currentView;
  document.getElementById('list-view').hidden  = view !== 'list';
  document.getElementById('board-view').hidden = view !== 'board';

  if (view === 'list') {
    const filtered = renderTaskList(selectedIndex);
    // clamp selectedIndex to valid range
    if (filtered.length === 0) {
      selectedIndex = -1;
    } else {
      selectedIndex = Math.max(-1, Math.min(selectedIndex, filtered.length - 1));
    }
  } else {
    renderBoardView();
  }
  updateStatusBar();
}

// ─── View switching ──────────────────────────────────────────────────────────
function setView(view) {
  currentView = view;
  document.getElementById('btn-list-view').setAttribute('aria-pressed', String(view === 'list'));
  document.getElementById('btn-board-view').setAttribute('aria-pressed', String(view === 'board'));
  renderAll();
}

// ─── Inline-handler helpers exposed via window.__tf ──────────────────────────
function handleCardClick(e, id) {
  // Clicks on checkbox / drag handle are handled by their own handlers
  if (e.target.matches('input[type="checkbox"], .drag-handle')) return;
  openEditPanel(id);
}

function toggleTaskDoneById(id) {
  const t = toggleTaskDone(id);
  if (!t) return;
  const label = t.status === 'done' ? `"${t.title}" 已标记为完成` : `"${t.title}" 已重新打开`;
  announceToScreenReader(label);
  renderAll();
}

// ─── Edit panel ──────────────────────────────────────────────────────────────
function openEditPanel(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;
  prePanelFocus = document.activeElement;

  document.getElementById('panel-title-heading').textContent = '编辑任务';
  document.getElementById('panel-task-id').value          = t.id;
  document.getElementById('edit-title').value              = t.title;
  document.getElementById('edit-description').value        = t.description || '';
  document.getElementById('edit-due').value                = t.dueDate     || '';
  document.getElementById('edit-tags').value               = (t.tags || []).join(', ');

  // Sync status buttons
  ['todo', 'in_progress', 'done'].forEach(s => {
    const btn = document.querySelector(`.status-btn[data-status="${s}"]`);
    if (btn) btn.setAttribute('aria-pressed', String(t.status === s));
  });
  // Sync priority buttons
  ['high', 'medium', 'low'].forEach(p => {
    const btn = document.querySelector(`.priority-btn[data-priority="${p}"]`);
    if (btn) btn.setAttribute('aria-pressed', String(t.priority === p));
  });

  document.getElementById('edit-panel').classList.add('open');
  requestAnimationFrame(() => {
    document.getElementById('edit-title').focus();
  });
}

function closeEditPanel() {
  editingId = null;
  document.getElementById('edit-panel').classList.remove('open');
  if (prePanelFocus) {
    prePanelFocus.focus();
    prePanelFocus = null;
  }
}

function savePanelChanges() {
  if (!editingId) return;
  const title = document.getElementById('edit-title').value.trim();
  if (!title) {
    document.getElementById('edit-title').focus();
    return;
  }
  const statusBtn   = document.querySelector('.status-btn[aria-pressed="true"]');
  const priorityBtn = document.querySelector('.priority-btn[aria-pressed="true"]');
  const tagsRaw     = document.getElementById('edit-tags').value;

  updateTask(editingId, {
    title,
    description: document.getElementById('edit-description').value.trim(),
    dueDate:     document.getElementById('edit-due').value || '',
    tags:        tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [],
    status:      statusBtn   ? statusBtn.dataset.status   : 'todo',
    priority:    priorityBtn ? priorityBtn.dataset.priority : 'medium',
  });
  announceToScreenReader(`任务"${title}"已保存`);
  closeEditPanel();
  renderAll();
}

function deleteTaskFromPanel() {
  if (!editingId) return;
  const t = tasks.find(t => t.id === editingId);
  if (!t) return;
  closeEditPanel();
  // slide-out animation then delete
  const card = document.querySelector(`.task-card[data-id="${editingId}"]`);
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      deleteTaskById(editingId);
      renderAll();
      announceToScreenReader(`任务"${t.title}"已删除`);
      document.getElementById('task-title-input')?.focus();
    }, 220);
  } else {
    deleteTaskById(editingId);
    renderAll();
    announceToScreenReader(`任务"${t.title}"已删除`);
    document.getElementById('task-title-input')?.focus();
  }
}

// ─── Shortcuts overlay ───────────────────────────────────────────────────────
function toggleShortcutsHelp(force) {
  const overlay = document.getElementById('shortcuts-overlay');
  const isOpen  = overlay.classList.contains('open');
  const nextOpen = typeof force === 'boolean' ? force : !isOpen;
  overlay.classList.toggle('open', nextOpen);
  document.getElementById('btn-shortcuts').setAttribute('aria-pressed', String(nextOpen));
  if (nextOpen) {
    requestAnimationFrame(() => document.getElementById('shortcuts-close')?.focus());
  }
}

// ─── Scroll selected into view ───────────────────────────────────────────────
function scrollToSelected() {
  const el = document.querySelector('.task-card.selected');
  if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ─── Add task form ───────────────────────────────────────────────────────────
function handleAddTask(e) {
  e.preventDefault();
  const input = document.getElementById('task-title-input');
  const title = input.value.trim();
  if (!title) return;
  addTask(title);
  input.value = '';
  selectedIndex = -1;
  renderAll();
  announceToScreenReader(`任务"${title}"已添加`);
}

// ─── Onboarding ──────────────────────────────────────────────────────────────
function checkAndShowOnboarding() {
  if (localStorage.getItem('todoflow-onboarded')) return;
  const overlay = document.getElementById('onboarding-overlay');
  if (!overlay) return;
  overlay.hidden = false;

  let step = 1;
  const totalSteps = 3;

  function showStep(n) {
    for (let i = 1; i <= totalSteps; i++) {
      const stepEl = document.getElementById(`onboarding-step${i}`);
      const dot    = document.getElementById(`dot${i}`);
      if (stepEl) stepEl.hidden = (i !== n);
      if (dot)    dot.classList.toggle('active', i === n);
    }
    step = n;
  }

  function finishOnboarding() {
    localStorage.setItem('todoflow-onboarded', '1');
    overlay.hidden = true;
    document.getElementById('task-title-input')?.focus();
  }

  document.getElementById('onboarding-next1')?.addEventListener('click', () => showStep(2));
  document.getElementById('onboarding-next2')?.addEventListener('click', () => showStep(3));
  document.getElementById('onboarding-done')?.addEventListener('click', finishOnboarding);

  showStep(1);
  // Focus the first button for keyboard accessibility
  requestAnimationFrame(() => document.getElementById('onboarding-next1')?.focus());
}

// ─── Wire up static UI ───────────────────────────────────────────────────────
function bindStaticUI() {
  // Add-task form
  document.getElementById('add-task-form').addEventListener('submit', handleAddTask);

  // View toggle
  document.getElementById('btn-list-view').addEventListener('click',  () => setView('list'));
  document.getElementById('btn-board-view').addEventListener('click', () => setView('board'));

  // Shortcuts overlay
  document.getElementById('btn-shortcuts').addEventListener('click', () => toggleShortcutsHelp());
  document.getElementById('shortcuts-close')?.addEventListener('click', () => toggleShortcutsHelp(false));

  // Edit panel — close / save / delete
  document.getElementById('btn-close-panel').addEventListener('click',  closeEditPanel);
  document.getElementById('btn-save-task').addEventListener('click',    savePanelChanges);
  document.getElementById('btn-delete-task').addEventListener('click',  deleteTaskFromPanel);

  // Edit panel — status & priority toggles
  document.querySelectorAll('.status-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.status-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    });
  });
  document.querySelectorAll('.priority-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.priority-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    });
  });

  // Close panel with Escape bubbled from within the panel
  document.getElementById('edit-panel').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeEditPanel();
  });

  // Close shortcuts overlay on Escape
  document.getElementById('shortcuts-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) toggleShortcutsHelp(false);
  });
}

// ─── Bootstrap ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();

  bindStaticUI();
  bindFilterBar(renderAll, () => { selectedIndex = -1; });
  bindBoardColumnDrag(renderAll);
  bindKeyboard({
    getSelectedIndex:  ()  => selectedIndex,
    setSelectedIndex:  (v) => { selectedIndex = v; },
    getEditingId:      ()  => editingId,
    closeEditPanel,
    openEditPanel: () => {
      const filtered = getFilteredTasks().sort((a, b) => a.order - b.order);
      if (selectedIndex >= 0 && filtered[selectedIndex]) {
        openEditPanel(filtered[selectedIndex].id);
      }
    },
    onRender:          renderAll,
    scrollToSelected,
    toggleShortcutsHelp,
    getCurrentView:    () => currentView,
  });

  renderAll();
  checkAndShowOnboarding();

  document.getElementById('task-title-input')?.focus();
});
