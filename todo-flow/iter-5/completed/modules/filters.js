/* =============================================
   modules/filters.js
   Filter state, getFilteredTasks, filter bar UI
   ============================================= */

import { tasks } from './taskStore.js';

export let priorityFilter = 'all';
export let statusFilter   = 'all';
export let searchQuery    = '';

export function setSearchQuery(q) {
  searchQuery = q;
}

export function getFilteredTasks() {
  return tasks.filter(t => {
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchStatus   = statusFilter   === 'all' || t.status   === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch   = !q || t.title.toLowerCase().includes(q) ||
                          (t.description || '').toLowerCase().includes(q);
    return matchPriority && matchStatus && matchSearch;
  });
}

export function setPriorityFilter(val, onRender) {
  priorityFilter = val;
  document.querySelectorAll('[data-filter-type="priority"]').forEach(b => {
    const active = b.dataset.filterValue === val;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  onRender();
}

export function setStatusFilter(val, onRender) {
  statusFilter = val;
  document.querySelectorAll('[data-filter-type="status"]').forEach(b => {
    const active = b.dataset.filterValue === val;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  onRender();
}

export function bindFilterBar(onRender, resetIndex) {
  document.getElementById('filter-bar').addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    resetIndex();
    const type = btn.dataset.filterType;
    const val  = btn.dataset.filterValue;
    if (type === 'priority') setPriorityFilter(val, onRender);
    if (type === 'status')   setStatusFilter(val, onRender);
  });

  document.getElementById('search-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    resetIndex();
    onRender();
  });
}
