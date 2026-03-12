/* =============================================
   modules/shortcuts.js
   Keyboard shortcuts binding
   ============================================= */

import { swapTaskOrder, updateTask } from './taskStore.js';
import { getFilteredTasks } from './filters.js';
import { announceToScreenReader } from './announce.js';

export function bindKeyboard({
  getSelectedIndex,
  setSelectedIndex,
  getEditingId,
  closeEditPanel,
  openEditPanel,
  onRender,
  scrollToSelected,
  toggleShortcutsHelp,
  getCurrentView,
}) {
  document.addEventListener('keydown', e => {
    const tag     = e.target.tagName;
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (getEditingId() !== null) {
      if (e.key === 'Escape') { closeEditPanel(); e.preventDefault(); }
      return;
    }

    const shortcutsOverlay = document.getElementById('shortcuts-overlay');
    if (shortcutsOverlay.style.display !== 'none') {
      if (e.key === 'Escape') { toggleShortcutsHelp(false); e.preventDefault(); }
      return;
    }

    if (e.key === 'Escape') {
      setSelectedIndex(-1);
      onRender();
      return;
    }

    // Alt+Arrow — handle before inInput check
    if (e.altKey) {
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (getCurrentView() === 'list') _reorderSelected(-1, getSelectedIndex, setSelectedIndex, onRender, scrollToSelected);
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (getCurrentView() === 'list') _reorderSelected(1, getSelectedIndex, setSelectedIndex, onRender, scrollToSelected);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (getCurrentView() === 'board') _shiftColumn(-1, getSelectedIndex, onRender);
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (getCurrentView() === 'board') _shiftColumn(1, getSelectedIndex, onRender);
          break;
      }
      return;
    }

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
        if (!filtered.length) break;
        const next = Math.min(getSelectedIndex() + 1, filtered.length - 1);
        setSelectedIndex(next);
        onRender();
        scrollToSelected();
        announceToScreenReader(`已选中：${filtered[next].title}`);
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        if (!filtered.length) break;
        const prev = Math.max(getSelectedIndex() - 1, 0);
        setSelectedIndex(prev);
        onRender();
        scrollToSelected();
        announceToScreenReader(`已选中：${filtered[prev].title}`);
        break;
      }
      case 'Enter': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        const idx = getSelectedIndex();
        if (idx >= 0 && idx < filtered.length) openEditPanel(filtered[idx].id);
        break;
      }
      case 'd':
      case 'D': {
        e.preventDefault();
        const filtered = getFilteredTasks();
        const idx = getSelectedIndex();
        if (idx >= 0 && idx < filtered.length) {
          const t = filtered[idx];
          t.status = t.status === 'done' ? 'todo' : 'done';
          import('./taskStore.js').then(m => { m.saveTasks(); onRender(); });
          announceToScreenReader(t.status === 'done' ? `任务"${t.title}"已完成` : `任务"${t.title}"已重新标为待办`);
        }
        break;
      }
    }
  });
}

function _reorderSelected(direction, getIdx, setIdx, onRender, scrollToSelected) {
  const filtered = getFilteredTasks();
  filtered.sort((a, b) => a.order - b.order);
  const idx    = getIdx();
  const newIdx = idx + direction;
  if (idx < 0 || newIdx < 0 || newIdx >= filtered.length) return;
  swapTaskOrder(idx, newIdx, filtered);
  setIdx(newIdx);
  onRender();
  scrollToSelected();
  announceToScreenReader(`任务"${filtered[idx].title}"已移动到第 ${newIdx + 1} 位`);
}

function _shiftColumn(direction, getIdx, onRender) {
  const filtered = getFilteredTasks();
  const idx      = getIdx();
  if (idx < 0 || idx >= filtered.length) return;
  const task   = filtered[idx];
  const cols   = ['todo', 'in_progress', 'done'];
  const newCol = cols[cols.indexOf(task.status) + direction];
  if (!newCol) return;
  updateTask(task.id, { status: newCol });
  onRender();
  const names = { todo: '待办', in_progress: '进行中', done: '已完成' };
  announceToScreenReader(`任务"${task.title}"移动到${names[newCol]}列`);
}
