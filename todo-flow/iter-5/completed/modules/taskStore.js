/* =============================================
   modules/taskStore.js
   All data operations: CRUD + localStorage
   ============================================= */

const STORAGE_KEY = 'todoflow-tasks';

export let tasks = [];

export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks.length = 0;
    const loaded = raw ? JSON.parse(raw) : [];
    loaded.forEach(t => {
      if (!t.description) t.description = '';
      if (!t.status)      t.status = 'todo';
      if (!t.priority)    t.priority = 'medium';
      if (!t.tags)        t.tags = [];
      if (!t.dueDate)     t.dueDate = '';
      if (t.order == null) t.order = 0;
      tasks.push(t);
    });
  } catch {
    tasks.length = 0;
  }
}

export function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function addTask(title, priority, dueDate) {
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

export function deleteTaskById(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx !== -1) tasks.splice(idx, 1);
  saveTasks();
}

export function toggleTaskDone(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return null;
  t.status = t.status === 'done' ? 'todo' : 'done';
  saveTasks();
  return t;
}

export function updateTask(id, changes) {
  const t = tasks.find(t => t.id === id);
  if (!t) return null;
  Object.assign(t, changes);
  saveTasks();
  return t;
}

export function reorderTasks(srcId, tgtId) {
  const srcIndex = tasks.findIndex(t => t.id === srcId);
  const tgtIndex = tasks.findIndex(t => t.id === tgtId);
  if (srcIndex === -1 || tgtIndex === -1 || srcId === tgtId) return false;
  const [moved] = tasks.splice(srcIndex, 1);
  tasks.splice(tgtIndex, 0, moved);
  tasks.forEach((t, i) => { t.order = i; });
  saveTasks();
  return true;
}

export function swapTaskOrder(idxA, idxB, filteredTasks) {
  const taskA = filteredTasks[idxA];
  const taskB = filteredTasks[idxB];
  if (!taskA || !taskB) return false;
  const tmp = taskA.order;
  taskA.order = taskB.order;
  taskB.order = tmp;
  saveTasks();
  return true;
}
